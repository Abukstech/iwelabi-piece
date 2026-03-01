# Render Deployment (Iwelabi AI)

This repo now includes a Render Blueprint at `/Users/mac/activepieces/render.yaml`.

## 1) Push branch to GitHub

Push your current branch with your custom piece fixes.

## 2) Create Blueprint on Render

1. In Render, click **New +** -> **Blueprint**.
2. Select your GitHub repo and branch.
3. Render will detect `render.yaml` and provision:
   - Web service: `iwelabi-ai`
   - Postgres: `iwelabi-ai-db`
   - Key Value: `iwelabi-ai-kv`

## 3) Set required env vars before first deploy

For web service `iwelabi-ai`:
- `AP_FRONTEND_URL` = `https://YOUR_DOMAIN`
- `AP_ENCRYPTION_KEY` = 32-hex string (generate with `openssl rand -hex 16`)

## 4) Add your custom domain

1. Open service `iwelabi-ai` -> **Settings** -> **Custom Domains**.
2. Add your domain (for example `automation.iwelabi.ai`).
3. Add DNS records exactly as Render shows.
4. Wait for SSL to be issued and status to become active.

## 5) Verify

- Open your domain and sign in.
- Run your custom `icl-recon-engine` workflow.

## Notes

- `AP_EXECUTION_MODE=UNSANDBOXED` is set because privileged sandbox modes are not available in Render web containers.
- Persistent cache is attached at `/usr/src/app/cache`.
- If you scale later, add a private worker service and switch execution mode to queue-based architecture.
