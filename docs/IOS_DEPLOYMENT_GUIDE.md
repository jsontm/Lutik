# Lutik — iOS Testing, Sideloading & App Store Deployment Guide

Because **Lutik** is architected with **TypeScript + HTML5 Canvas + Capacitor (`@capacitor/ios`)** backed by a Node.js WebSocket multiplayer server, you have **four clear paths** from earliest iPhone prototype testing all the way to the public Apple App Store.

---

## Option 1: Fastest Zero-Install iPhone & iPad Testing Today (GitHub Pages / PWA)
You can play-test on an **iPad or iPhone immediately without Xcode, a running server, or an Apple Developer fee**:

1. **Via GitHub Pages (Static Instant Play)**:
   - Enable **Settings → Pages → Build and deployment → Source: GitHub Actions** on `jsontm/Lutik`.
   - Merging to `main` automatically deploys `packages/client/dist` via `.github/workflows/deploy-pages.yml`.
   - Open `https://jsontm.github.io/Lutik/` in Safari on your iPad or iPhone. Because GitHub Pages is static, Lutik automatically launches its built-in **Local Realm** (running the exact same `@lutik/shared` game engine in-browser with `localStorage` character saves).
   - Once you host `packages/server` on Fly.io / Railway / Render (`wss://...`), you can point the same GitHub Pages build at your live server under **Multiplayer Server**!
2. **Or via Local Wi-Fi Multiplayer Server**:
   ```bash
   npm run build
   npm start
   ```
   Open `http://<your-computer-lan-ip>:4000` on your iPad/iPhone Safari.
3. Tap **Share → Add to Home Screen** on iPad or iPhone to launch full-screen without Safari chrome.

---

## Option 2: Testing Ahead of Time as a Native "Untrusted" iOS App (Free Apple ID + Xcode)
Yes — **you CAN install and test a real native iOS `.app` on your physical iPhone ahead of time without paying for the \$99/year Apple Developer Program**, using Apple's free **Personal Team** signing in Xcode:

### Requirements
- A Mac with **Xcode** installed (free from the Mac App Store) and CocoaPods (`brew install cocoapods`).
- Your iPhone connected via USB (with **Settings → Privacy & Security → Developer Mode** enabled on iOS 16+).
- A regular free Apple ID signed into Xcode (**Xcode → Settings → Accounts**).

### Steps
1. Build the client and generate the native Xcode project:
   ```bash
   npm install
   npm run build -w @lutik/shared
   npm run build -w @lutik/client
   cd packages/client
   npx cap add ios
   npx cap sync ios
   npx cap open ios
   ```
2. In Xcode, select the **App** target → **Signing & Capabilities**:
   - Check **Automatically manage signing**.
   - Select your **Personal Team** (free Apple ID).
   - Change **Bundle Identifier** if needed (e.g., `com.yourname.lutik`).
3. Select your connected iPhone at the top bar and click **Run (▶)**.
4. **Trusting the "Untrusted Developer" certificate on your iPhone**:
   - The first time you tap the app, iOS will show *"Untrusted Developer"*.
   - Go to **iPhone Settings → General → VPN & Device Management** → tap your Apple ID under **Developer App** → tap **Trust**.
5. Point the Server Connection input in-app to your LAN/cloud WebSocket server (`ws://<LAN-IP>:4000/ws` or `wss://your-domain.com/ws`).

### Limitations of Free Personal Team Sideloading
- The certificate **expires every 7 days** (you just hit Run in Xcode again to re-sign).
- Limited to **3 active sideloaded apps** per device and your own USB-connected devices (cannot distribute to friends over the internet).
- **Note on Enterprise "Untrusted" Distribution**: Do *not* use third-party enterprise-cert signing services — Apple revokes them and bans accounts. Use **TestFlight** (Option 3) as soon as you want friends/testers on iOS!

---

## Option 3: Beta Testing with Friends via Apple TestFlight (\$99/yr Developer Account)
Once you enroll in the **Apple Developer Program (\$99/year)**:

1. Create an App record in **App Store Connect** matching `appId` (`com.lutik.mmorpg` or your chosen bundle ID).
2. In Xcode: **Product → Archive → Distribute App → App Store Connect**.
3. Open **App Store Connect → TestFlight**:
   - **Internal Testing** (up to 100 team members): instant, no Apple review needed.
   - **External Testing** (up to 10,000 testers via a public invite link!): requires a brief Beta App Review (usually 24–48 hours).
   - Builds last **90 days** without expiring every week.

---

## Option 4: Shipping to the Public Apple App Store
Before submitting your first production release of an MMORPG to the App Store, plan for these key Apple App Review guidelines:

1. **Hosted Production Game Server (`wss://`)**:
   - Deploy `packages/server` over TLS (`wss://`) on Fly.io, Railway, Render, or AWS/GCP (Apple enforces **App Transport Security / HTTPS+WSS** by default — remove `cleartext: true` from `capacitor.config.ts` for production).
   - Swap `FileCharacterStore` (`packages/server/src/persistence.ts`) to PostgreSQL or SQLite with backups and real accounts.
2. **Account Creation & Deletion (Guideline 5.1.1(v))**:
   - If you add accounts/login, Apple requires **Sign in with Apple** (if you offer any third-party login like Google/Discord) AND an **in-app "Delete Account" button**.
3. **Multiplayer / User-Generated Content Moderation (Guideline 1.2)**:
   - Because Lutik has **Global & Party Chat**, Apple requires:
     - Profanity/content filtering on server chat,
     - A mechanism to **report** abusive players,
     - A mechanism to **block/mute** players immediately.
4. **Minimum Functionality & Native Polish (Guideline 4.2)**:
   - Apple rejects apps that look like a plain website wrapper. Keep Lutik feeling like a true native iOS game: native haptics (`@capacitor/haptics` already wired), full-screen portrait/landscape canvas, offline-friendly assets bundled inside `dist/`, custom app icons (`1024×1024` PNG), and Launch Screen storyboard in Xcode.
5. **Monetization (if added later — Guideline 3.1.1)**:
   - Any digital goods (cosmetics, extra character slots, storage) sold inside the iOS app must use Apple **In-App Purchase (StoreKit)** rather than external checkout links.
6. **App Store Listing Assets**:
   - App Icon (`1024×1024`, no alpha), iPhone 6.9" & 6.5" screenshots, Privacy Policy URL, Age Rating questionnaire (Fantasy Violence + Player Chat), and a Demo Account for Apple's reviewer!
