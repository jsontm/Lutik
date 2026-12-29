export type LegalDocType = 'privacy' | 'terms' | 'support';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const DOC_CONTENT: Record<LegalDocType, { title: string; subtitle: string; bodyHtml: string }> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How Lutik collects, uses, and deletes your account and gameplay data.',
    bodyHtml: `
      <section>
        <h2>1. Information We Collect</h2>
        <p>When you create a Lutik account using Email, Sign in with Apple, or Google Sign-In, we store only the information needed to authenticate you and persist your progress:</p>
        <ul>
          <li><strong>Account identifiers:</strong> Your email address (including Apple Hide My Email relay addresses), display name, and sign-in provider ID.</li>
          <li><strong>Gameplay progress:</strong> Characters, levels, items, bank inventory, quests, guilds, friends/block lists, and trade/market records.</li>
          <li><strong>Community safety logs:</strong> Player reports you submit (including optional chat context) so our moderation team can investigate abuse.</li>
        </ul>
      </section>
      <section>
        <h2>2. How We Use Information</h2>
        <p>We use your data exclusively to run the Lutik online world, keep your characters saved across sessions and devices, enforce our Community Guidelines, and respond to support requests. We do not sell your personal information or share it with third-party data brokers.</p>
      </section>
      <section>
        <h2>3. Permanent Account Deletion</h2>
        <p>You can permanently delete your Lutik account at any time directly inside the app — either from <strong>Account Settings</strong> on the Character Select screen or from <strong>Settings &rarr; Delete Account Permanently</strong> while in-game.</p>
        <p>Permanent deletion immediately disconnects active sessions and erases your account record, all characters, shared bank items, guild memberships, market listings, and player mail.</p>
      </section>
      <section>
        <h2>4. Contact &amp; Data Requests</h2>
        <p>Questions about privacy or data removal? Reach us at <a href="mailto:support@lutik.game">support@lutik.game</a> or visit our <a href="/support">Support page</a>.</p>
      </section>
    `
  },
  terms: {
    title: 'Terms of Service & Community Guidelines',
    subtitle: 'Rules for fair play, respectful chat, and community safety across Lutik.',
    bodyHtml: `
      <section>
        <h2>1. Acceptance of Terms</h2>
        <p>By creating an account or playing Lutik, you agree to these Terms of Service and our zero-tolerance Community Guidelines. If you do not agree, do not create an account or use the service.</p>
      </section>
      <section>
        <h2>2. Community Guidelines &amp; Zero-Tolerance Policy</h2>
        <p>Lutik is a shared multiplayer world for players of all backgrounds. There is <strong>zero tolerance</strong> for objectionable content or abusive behavior, including:</p>
        <ul>
          <li>Hate speech, slurs, harassment, threats, stalking, or discriminatory attacks.</li>
          <li>Sexually explicit, violent, or otherwise offensive character names, guild names, guild tags, messages of the day, chat messages, whispers, or player mail.</li>
          <li>Chat flooding, scam links, impersonation, real-money trading, or deceptive trade practices.</li>
          <li>Cheating, automation/botting, or exploiting game bugs to gain an unfair advantage.</li>
        </ul>
      </section>
      <section>
        <h2>3. Moderation, Blocking &amp; Reporting</h2>
        <p>Every player can immediately <strong>Block</strong> any abusive player (hiding all chat, whispers, mail, and invites from them) and submit a <strong>Report</strong> directly from any chat line or player menu. Reported content is reviewed promptly and accounts that violate these rules may be muted, suspended, or permanently terminated.</p>
      </section>
      <section>
        <h2>4. Account Ownership &amp; Deletion</h2>
        <p>You are responsible for keeping your credentials secure. You may permanently delete your account and all associated characters at any time in-app via Account Settings or In-Game Settings.</p>
      </section>
    `
  },
  support: {
    title: 'Lutik Support & Safety Center',
    subtitle: 'Get help with your account, report abuse, or request assistance.',
    bodyHtml: `
      <section>
        <h2>Need Help?</h2>
        <p>If you encounter a technical issue, account problem, or safety concern, please contact our support team:</p>
        <ul>
          <li><strong>Email:</strong> <a href="mailto:support@lutik.game">support@lutik.game</a></li>
          <li><strong>Safety &amp; Abuse Reports:</strong> Use the in-game <strong>Report</strong> and <strong>Block</strong> buttons on any chat line or player menu for immediate protection, or email us with the character name and time of the incident.</li>
        </ul>
      </section>
      <section>
        <h2>Deleting Your Account</h2>
        <p>To permanently delete your account and all characters, sign in to Lutik and open <strong>Settings &rarr; Delete Account Permanently</strong> (available both in the Character Select Account Settings and inside the in-game Settings menu).</p>
      </section>
      <section>
        <h2>Related Policies</h2>
        <ul>
          <li><a href="/privacy">Privacy Policy</a></li>
          <li><a href="/terms">Terms of Service &amp; Community Guidelines</a></li>
        </ul>
      </section>
    `
  }
};

export function renderLegalPageHtml(docType: LegalDocType, serverName = 'Lutik'): string {
  const doc = DOC_CONTENT[docType];
  const safeServer = escapeHtml(serverName);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(doc.title)} — ${safeServer}</title>
  <style>
    :root { color-scheme: dark; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0d1220;
      color: #e6ecf8;
      line-height: 1.6;
    }
    .wrap {
      max-width: 760px;
      margin: 0 auto;
      padding: 36px 20px 64px;
    }
    header {
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      padding-bottom: 18px;
      margin-bottom: 26px;
    }
    .brand {
      font-size: 13px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #f6c453;
      font-weight: 700;
      margin-bottom: 6px;
    }
    h1 { margin: 0 0 8px; font-size: 28px; color: #fff; }
    .subtitle { margin: 0; color: #9fb0cc; font-size: 15px; }
    section {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 12px;
      padding: 18px 20px;
      margin-bottom: 16px;
    }
    h2 { margin: 0 0 10px; font-size: 18px; color: #f6c453; }
    p, li { color: #d6e0f0; font-size: 14.5px; }
    ul { padding-left: 20px; margin: 8px 0 0; }
    li { margin-bottom: 6px; }
    a { color: #67d4ff; text-decoration: none; }
    a:hover { text-decoration: underline; }
    nav {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      font-size: 14px;
    }
  </style>
</head>
<body>
  <main class="wrap">
    <header>
      <div class="brand">${safeServer}</div>
      <h1>${escapeHtml(doc.title)}</h1>
      <p class="subtitle">${escapeHtml(doc.subtitle)}</p>
    </header>
    ${doc.bodyHtml}
    <nav>
      <a href="/">Back to Lutik</a>
      <a href="/privacy">Privacy Policy</a>
      <a href="/terms">Terms &amp; Community Guidelines</a>
      <a href="/support">Support</a>
    </nav>
  </main>
</body>
</html>`;
}
