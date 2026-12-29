# Zero-Mac iOS TestFlight & App Store Deployment Guide

You do **not** need a Mac or Xcode installed locally to build, sign, and ship **Lutik** to TestFlight and the App Store.
The [`.github/workflows/deploy-ios.yml`](../../.github/workflows/deploy-ios.yml) workflow runs on GitHub's `macos-latest` runner using **Apple Cloud-Managed Distribution Signing** — meaning **no `.p12` certificates, no local Keychain exports, and no yearly certificate renewals**.

---

## Dry-Run Test (Available Even Before Apple Approves Your Account)

You can verify that the iOS Xcode project compiles cleanly right now:
1. Open your repo on GitHub → **Actions → Deploy Lutik iOS to TestFlight → Run workflow**.
2. Uncheck **`upload_to_testflight`** (`false`).
3. Click **Run workflow**.
4. GitHub's `macos-latest` runner will build `@lutik/shared` + `@lutik/client`, run `npx cap sync ios`, install CocoaPods, compile the Release `.xcarchive`, and verify `Info.plist` + `PrivacyInfo.xcprivacy` + the bundled game assets.

---

## One-Time Setup Once Apple Approves Your Developer Account

### Step 1 — Register Your App ID & Create the App in App Store Connect
1. Open **[Apple Developer → Identifiers](https://developer.apple.com/account/resources/identifiers/list)** → click **`+`** → **App IDs** → **App**:
   - **Description:** `Lutik`
   - **Bundle ID (Explicit):** `com.lutik.mmorpg` *(or pick your own, e.g. `com.<yourname>.lutik`)*
   - **Capabilities:** Check **Sign in with Apple** → **Continue → Register**.
2. Open **[App Store Connect → My Apps](https://appstoreconnect.apple.com/apps)** → click **`+` → New App**:
   - **Platforms:** iOS
   - **Name:** `Lutik` *(or `Lutik: Retro MMORPG` if `Lutik` is taken)*
   - **Bundle ID:** Select the App ID you just created
   - **SKU:** `lutik-ios-1`

### Step 2 — Create an App Store Connect API Key (Admin Role for Cloud Signing)
1. Open **[App Store Connect → Users and Access → Integrations → App Store Connect API](https://appstoreconnect.apple.com/access/integrations/api)**.
2. Click **`+` (Generate API Key)**:
   - **Name:** `GitHub Actions TestFlight`
   - **Access:** **`Admin`** *(required by Apple for Cloud-Managed Distribution Certificates)*
3. Copy:
   - **Issuer ID** (UUID shown at the top of the Integrations page)
   - **Key ID** (10-character ID next to your new key)
   - Click **Download API Key** (`AuthKey_XXXXXXXXXX.p8` — Apple only lets you download it once; save it safely!).
4. Find your 10-character **Team ID** at **[Apple Developer → Membership Details](https://developer.apple.com/account#MembershipDetailsCard)**.

### Step 3 — Add 4 Values in GitHub Repo Settings
Go to your GitHub repo → **Settings → Secrets and variables → Actions**:

**Variables tab** (non-secret):
| Name | Value |
|---|---|
| `APPLE_TEAM_ID` | Your 10-char Apple Team ID (e.g. `AB12CD34EF`) |
| `APPLE_BUNDLE_ID` | *(Optional)* Only needed if you chose a Bundle ID other than `com.lutik.mmorpg` |
| `VITE_SERVER_URL` | Already configured (`https://d2wxz1rokyqqz9.cloudfront.net`) |

**Secrets tab** (private — never paste in chat or commit to git):
| Name | Value |
|---|---|
| `APP_STORE_CONNECT_API_KEY_ID` | The 10-char Key ID |
| `APP_STORE_CONNECT_ISSUER_ID` | The Issuer ID UUID |
| `APP_STORE_CONNECT_API_KEY_P8` | Open `AuthKey_XXXX.p8` in Notepad/TextEdit and paste the entire contents directly (including `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----`) |

### Step 4 — Upload to TestFlight (1 Click!)
1. Go to GitHub **Actions → Deploy Lutik iOS to TestFlight → Run workflow**.
2. Leave `version: 1.0.0`, `build_number` blank (auto-uses GitHub run number), `upload_to_testflight: true`, and `enable_apple_signin_entitlement: true`.
3. Click **Run workflow**.
4. ~5–8 minutes later, the build appears in **App Store Connect → Lutik → TestFlight**. Install the **TestFlight** app on your iPhone, add yourself under **Internal Testing**, and play Lutik natively on iOS!

---

## Reminder for AWS Server (`AppleClientIds`)
Once your Bundle ID is finalized, update your AWS CloudFormation stack parameter `AppleClientIds` to match (e.g. `AppleClientIds=com.lutik.mmorpg`) so the server accepts Sign in with Apple identity tokens from your iOS app.
