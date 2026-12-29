# Deploying Lutik Online MMO on AWS

This stack provisions a production-ready, scalable, cost-conscious AWS environment for **Lutik** so you can test real online multiplayer directly from **GitHub Pages** (`https://jsontm.github.io/Lutik/`) long before shipping to the App Store:

- **AWS ECS Fargate** (`0.5 vCPU / 1 GB RAM`, single-task `0/100` rolling cutover so stateful world saves never race) running the authoritative 20Hz `@lutik/server` at **1× production XP rates**
- **Private Amazon RDS PostgreSQL (`db.t4g.micro`)** storing accounts & 5 character slots per account (isolated in private subnets, encrypted at rest, `DeletionProtection: true`, snapshot on delete, pinned AWS RDS global TLS CA)
- **ALB + Amazon CloudFront** providing an **instant free HTTPS + `wss://` TLS endpoint** (`https://dxxxxx.cloudfront.net`) with real viewer IP extraction (`TRUST_PROXY=2` + `CloudFront-Viewer-Address`)
- **GitHub Actions OIDC Deploy Role** scoped strictly to `jsontm/Lutik` — **zero static AWS keys needed**
- **No NAT Gateway** — keeps launch monthly cost low (roughly \$25–\$35/mo total for ECS + ALB + RDS, and CloudFront is covered by the AWS Free Tier)

---

## Step 1 — Launch the AWS Stack in Your AWS Account

### Option A: Fastest (AWS CloudShell in your browser — 1 click + paste)
1. Open **[AWS CloudShell (us-east-1)](https://us-east-1.console.aws.amazon.com/cloudshell/home?region=us-east-1)** while signed into your AWS account.
2. Paste and run:

```bash
curl -fsSLO https://raw.githubusercontent.com/jsontm/Lutik/main/infra/aws/lutik-stack.yaml
JWT_SECRET=$(openssl rand -hex 24)
DB_PASS=$(openssl rand -base64 18 | tr -dc 'A-Za-z0-9' | head -c 20)

aws cloudformation deploy \
  --region us-east-1 \
  --stack-name lutik-mmo \
  --template-file lutik-stack.yaml \
  --capabilities CAPABILITY_NAMED_IAM \
  --parameter-overrides \
    GitHubRepo=jsontm/Lutik \
    JwtSecret="$JWT_SECRET" \
    DbPassword="$DB_PASS" \
    AppleClientIds="com.lutik.app" \
    DbDeletionProtection=true \
    XpMultiplier=1 \
    SkillXpMultiplier=1

aws cloudformation describe-stacks \
  --region us-east-1 \
  --stack-name lutik-mmo \
  --query 'Stacks[0].Outputs[*].[OutputKey,OutputValue]' \
  --output table
```

> **Note:** If your AWS account already has an IAM OIDC provider for `token.actions.githubusercontent.com`, add `CreateGitHubOidcProvider=false` to `--parameter-overrides`.

### Option B: AWS CloudFormation Console UI
1. Download [`infra/aws/lutik-stack.yaml`](https://raw.githubusercontent.com/jsontm/Lutik/main/infra/aws/lutik-stack.yaml).
2. Open **[AWS CloudFormation Create Stack](https://us-east-1.console.aws.amazon.com/cloudformation/home?region=us-east-1#/stacks/create/template)**.
3. Select **Upload a template file**, upload `lutik-stack.yaml`, name the stack `lutik-mmo`, enter `JwtSecret` (24+ chars), `DbPassword` (12+ chars), and `AppleClientIds` (your iOS bundle ID), keep `DbDeletionProtection=true`, check **"I acknowledge that AWS CloudFormation might create IAM resources with custom names"**, and click **Submit**.

---

## Step 2 — Connect GitHub Actions & GitHub Pages (Zero Static Keys)

In your GitHub repo **Settings → Secrets and variables → Actions → Variables**, add the outputs printed by Step 1:

| Variable Name | Value from CloudFormation Outputs |
|---|---|
| `AWS_DEPLOY_ROLE_ARN` | `AwsDeployRoleArn` |
| `AWS_REGION` | `us-east-1` |
| `AWS_ECR_REPOSITORY` | `EcrRepositoryName` (`lutik-mmo-server`) |
| `AWS_ECS_CLUSTER` | `EcsClusterName` (`lutik-mmo-cluster`) |
| `AWS_ECS_SERVICE` | `EcsServiceName` (`lutik-mmo-service`) |
| `VITE_SERVER_URL` | `ServerPublicUrl` (`https://dxxxxxxxx.cloudfront.net`) |
| `VITE_GOOGLE_CLIENT_ID` | *(Optional, see Step 4 below)* |

---

## Step 3 — Deploy the Live Game Server & Play via GitHub Pages

1. Go to GitHub **Actions → Deploy Lutik Server to AWS ECS → Run workflow** (`desired_count: 1`).
   - Builds the Docker image (with pinned AWS RDS TLS CA bundle), pushes to ECR, and deploys a single stateful ECS task (`minimumHealthyPercent=0, maximumPercent=100`) connected to RDS PostgreSQL.
2. Go to GitHub **Actions → Deploy Lutik Client to GitHub Pages → Run workflow** so GitHub Pages bakes in `VITE_SERVER_URL`.
3. Verify `https://<your-cloudfront-domain>/api/health` returns `{"ok":true,"storageBackend":"postgres","xpMultiplier":1,"skillXpMultiplier":1,...}` and `/privacy`, `/terms`, `/support` render cleanly.

---

## Step 4 — Build & Upload to TestFlight / App Store Connect (macOS + Xcode)

1. Bake the production CloudFront URL into the Capacitor iOS bundle (hiding the dev custom-server box automatically):
   ```bash
   VITE_SERVER_URL="https://<your-cloudfront-domain>" npm run build -w @lutik/shared
   VITE_SERVER_URL="https://<your-cloudfront-domain>" npm run build -w @lutik/client
   npx cap sync ios --cwd packages/client
   ```
2. Open `packages/client/ios/App/App.xcworkspace` in Xcode:
   - Set your Apple Developer **Team** and matching **Bundle Identifier** (must match `AppleClientIds` on the server).
   - Enable the **Sign in with Apple** capability under **Signing & Capabilities**.
   - Confirm `PrivacyInfo.xcprivacy`, opaque `1024×1024` `AppIcon`, and dark `LaunchScreen.storyboard` are included in the target.
   - Select **Any iOS Device (arm64)** → **Product → Archive** → **Distribute App → TestFlight & App Store**.

---

## Step 5 — Provision the App Review Demo Account

Apple App Review requires a working demo account (with credentials entered in App Store Connect → **App Review Information → Sign-in required**). Lutik never hardcodes backdoor credentials; instead, provision an idempotent reviewer account with 3 pre-built characters:
- **Slot 0 — `StarfallScout`** (Lv.1 Beginner Knight on Starfall Isle — test fresh onboarding & tutorial voyage)
- **Slot 1 — `ValenGuard`** (Lv.12 Vanguard Knight in Valenhold Haven — steel gear, tools, potions & gold ready for combat, skilling, quests, chat moderation, and Fractured Belfry PQ)
- **Slot 2 — `ArcaneLumina`** (Lv.11 Arcane Wizard in Valenhold Haven — test 5-slot switching & Shared Bank)

Run against your database (or set temporarily as ECS environment variables during review and remove afterward):
```bash
DATABASE_URL="postgres://..." \
LUTIK_REVIEW_DEMO_EMAIL="reviewer@lutik.app" \
LUTIK_REVIEW_DEMO_PASSWORD="<strong-review-password>" \
npm run seed:review -w @lutik/server
```
Add `--reset` to restore the reviewer account to its pristine 3-character state before a resubmission.

---

## Step 6 — Optional: Enable One-Tap "Continue with Google" SSO

1. Open **[Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials)**.
2. Click **Create Credentials → OAuth client ID → Web application**.
3. Under **Authorized JavaScript origins**, add `https://jsontm.github.io` and `http://localhost:5173`.
4. Copy the Client ID into GitHub Repo Variable `VITE_GOOGLE_CLIENT_ID` and CloudFormation parameter `GoogleClientId`.

---

## Scaling Up as Players Grow

- **More CPU/RAM per Realm**: Update `TaskCpu` (`1024`/`2048`) and `TaskMemory` (`2048`/`4096`) on the CloudFormation stack.
- **Multiple Shards / Realms (`US-East 1`, `US-East 2`, `EU-West 1`)**: Deploy additional ECS services pointing at the same RDS PostgreSQL database + add Redis for cross-shard session locking & global chat.
- **Custom Domain (`play.lutik.app`)**: Request a free ACM certificate in `us-east-1` and attach it as an Alternate Domain Name (CNAME) on the CloudFront distribution.
