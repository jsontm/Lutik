# Deploying Lutik Online MMO on AWS

This stack provisions a production-ready, scalable, cost-conscious AWS environment for **Lutik** so you can test real online multiplayer directly from **GitHub Pages** (`https://jsontm.github.io/Lutik/`) long before shipping to the App Store:

- **AWS ECS Fargate** (`0.5 vCPU / 1 GB RAM`, scales horizontally anytime) running the authoritative 20Hz `@lutik/server`
- **Private Amazon RDS PostgreSQL (`db.t4g.micro`)** storing accounts & 5 character slots per account (isolated in private subnets, encrypted at rest)
- **ALB + Amazon CloudFront** providing an **instant free HTTPS + `wss://` TLS endpoint** (`https://dxxxxx.cloudfront.net`) with zero custom domain purchase required
- **GitHub Actions OIDC Deploy Role** scoped strictly to `jsontm/Lutik` — **zero static AWS keys needed**
- **No NAT Gateway** — keeps alpha monthly cost low (roughly \$25–\$35/mo total for ECS + ALB + RDS, and CloudFront is covered by the AWS Free Tier)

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
    DbPassword="$DB_PASS"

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
3. Select **Upload a template file**, upload `lutik-stack.yaml`, name the stack `lutik-mmo`, enter a `JwtSecret` (24+ chars) and `DbPassword` (12+ chars), check **"I acknowledge that AWS CloudFormation might create IAM resources with custom names"**, and click **Submit**.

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
   - This builds the Docker image from `Dockerfile`, pushes it to ECR, and boots the live ECS Fargate container connected to RDS PostgreSQL.
2. Go to GitHub **Actions → Deploy Lutik Client to GitHub Pages → Run workflow** so GitHub Pages bakes in `VITE_SERVER_URL`.
3. Open `https://jsontm.github.io/Lutik/` on two devices (iPhone, iPad, or desktop), create accounts, pick heroes across your 5 character slots, and play live online multiplayer together!

---

## Step 4 — Enable One-Tap "Continue with Google" SSO

1. Open **[Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials)**.
2. Click **Create Credentials → OAuth client ID → Web application**.
3. Under **Authorized JavaScript origins**, add:
   - `https://jsontm.github.io`
   - `http://localhost:5173` *(for local development)*
4. Copy the generated Client ID (`xxxx.apps.googleusercontent.com`) into:
   - GitHub Repo Variable `VITE_GOOGLE_CLIENT_ID`
   - CloudFormation parameter `GoogleClientId` (via `aws cloudformation deploy ... GoogleClientId=...` or Stack Update in Console)
5. Re-run the GitHub Pages & ECS deploy workflows — the live **Continue with Google** button activates automatically!

---

## Scaling Up as Players Grow

- **More CPU/RAM per Realm**: Update `TaskCpu` (`1024`/`2048`) and `TaskMemory` (`2048`/`4096`) on the CloudFormation stack.
- **Multiple Shards / Realms (`US-East 1`, `US-East 2`, `EU-West 1`)**: Deploy additional ECS services pointing at the same RDS PostgreSQL database + add Redis for cross-shard session locking & global chat.
- **Custom Domain (`play.lutik.app`)**: Request a free ACM certificate in `us-east-1` and attach it as an Alternate Domain Name (CNAME) on the CloudFront distribution.
