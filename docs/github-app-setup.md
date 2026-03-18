# GitHub App Setup for Repq1

This guide explains how to create and configure a GitHub App for Repq1's integration.

## 1. Create the GitHub App

1. Go to [GitHub Developer Settings](https://github.com/settings/apps)
2. Click **New GitHub App**
3. Fill in:
   - **GitHub App name**: `Repq1` (or your preferred name)
   - **Homepage URL**: `http://localhost:3000` (or your app URL)
   - **Webhook URL**: `https://your-domain.com/github/webhooks` (for local dev, use ngrok: `https://xxx.ngrok.io/github/webhooks`)
   - **Webhook secret**: Generate a random string (e.g. `openssl rand -hex 32`) and save it
   - **Permissions** (see below)
   - **Subscribe to events** (see below)

## 2. Required Permissions

| Permission        | Access    |
| ----------------- | --------- |
| **Metadata**      | Read-only |
| **Contents**      | Read-only |
| **Issues**        | Read-only |
| **Pull requests** | Read-only |
| **Releases**      | Read-only |

## 3. Webhook Events to Subscribe

| Event                       | Actions Handled               |
| --------------------------- | ----------------------------- |
| `installation`              | created, updated, deleted     |
| `installation_repositories` | added, removed                |
| `repository`                | created, renamed, transferred |

## 4. Environment Variables

Add these to `apps/api/.env` and `apps/worker/.env`:

```env
# GitHub App
GITHUB_APP_ID=123456
GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
...
-----END RSA PRIVATE KEY-----"
GITHUB_WEBHOOK_SECRET=your_webhook_secret_from_step_1
GITHUB_APP_CLIENT_ID=your_oauth_client_id
GITHUB_APP_CLIENT_SECRET=your_oauth_client_secret
```

### Private Key Format

- Download the `.pem` file from the app's **Private keys** section
- Either paste the full key (with newlines) or use `\n` for newlines in `.env`
- Example: `GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nMIIE...\n-----END RSA PRIVATE KEY-----"`

## 5. Local Development with Webhooks

GitHub cannot send webhooks to `localhost`. Use one of:

### Option A: ngrok

```bash
ngrok http 3001
# Use the HTTPS URL: https://xxx.ngrok.io/github/webhooks
```

Update your GitHub App's webhook URL to the ngrok URL.

### Option B: GitHub CLI (for testing)

```bash
gh api /app/installations
```

## 6. Install the App

1. Go to your app's **Install App** page
2. Install on your account or organization
3. Select repositories (or all)
4. GitHub will send an `installation.created` webhook to your endpoint

## 7. Verify Setup

1. Start the API: `pnpm dev:api`
2. Start the worker: `pnpm dev:worker`
3. Install the app on a test repo
4. Check logs for webhook receipt and job processing

## 8. OAuth (Optional)

For user login and "Install App" flow:

- `GITHUB_APP_CLIENT_ID` and `GITHUB_APP_CLIENT_SECRET` are used for OAuth
- Configure the OAuth callback URL in the app settings
