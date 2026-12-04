import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, type WebSocket } from 'ws';
import { GameWorld, type ClientMessage, type ServerMessage } from '@lutik/shared';
import { FileCharacterStore } from './persistence.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT ?? 4000);
const SAVE_DIR = process.env.LUTIK_SAVE_DIR ?? join(__dirname, '..', 'data', 'saves');
const CLIENT_DIST_DIR = join(__dirname, '..', '..', 'client', 'dist');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json'
};

export function createLutikServer(options?: { port?: number; saveDir?: string }) {
  const store = new FileCharacterStore(options?.saveDir ?? SAVE_DIR);
  const world = new GameWorld(store);
  world.start(100);

  const server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
    const urlPath = (req.url ?? '/').split('?')[0];

    res.setHeader('Access-Control-Allow-Origin', '*');
    if (urlPath === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, ...world.getStats() }));
      return;
    }

    // Serve built client static assets when available
    try {
      const safeRel = normalize(urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));
      if (safeRel.startsWith('..')) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      let filePath = join(CLIENT_DIST_DIR, safeRel);
      try {
        const st = await stat(filePath);
        if (st.isDirectory()) {
          filePath = join(filePath, 'index.html');
        }
      } catch {
        filePath = join(CLIENT_DIST_DIR, 'index.html');
      }
      const data = await readFile(filePath);
      const mime = MIME_TYPES[extname(filePath)] ?? 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': mime });
      res.end(data);
    } catch {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          name: 'Lutik MMORPG Server',
          wsPath: '/ws',
          health: '/api/health',
          note: 'Build @lutik/client or run Vite dev server to serve the UI.'
        })
      );
    }
  });

  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    let boundPlayerId: string | null = null;

    const send = (msg: ServerMessage) => {
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(msg));
      }
    };

    ws.on('message', async (raw) => {
      let msg: ClientMessage;
      try {
        msg = JSON.parse(raw.toString()) as ClientMessage;
      } catch {
        send({ type: 'error', message: 'Invalid JSON payload' });
        return;
      }

      if (msg.type === 'auth') {
        if (boundPlayerId) {
          await world.removePlayer(boundPlayerId);
        }
        const player = await world.addPlayer(msg.name, msg.classId, send);
        boundPlayerId = player.id;
        return;
      }

      if (!boundPlayerId) {
        send({ type: 'error', message: 'Authenticate first.' });
        return;
      }

      world.handleMessage(boundPlayerId, msg);
    });

    ws.on('close', () => {
      if (boundPlayerId) {
        const pid = boundPlayerId;
        boundPlayerId = null;
        void world.removePlayer(pid);
      }
    });
  });

  const port = options?.port ?? PORT;
  return { server, wss, world, port };
}

// Only auto-start when executed directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { server, port } = createLutikServer();
  server.listen(port, '0.0.0.0', () => {
    console.log(`[Lutik Server] Listening on http://0.0.0.0:${port} (WS: /ws)`);
  });
}
