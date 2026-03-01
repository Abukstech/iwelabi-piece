# Self-Host Deployment (Iwelabi AI)

This deploy path is for your custom Activepieces fork (including custom pieces like `icl-recon-engine`).

## 1) Build and push your custom image

From repo root:

```bash
IMAGE=ghcr.io/your-org/iwelabi-ai-activepieces:2026-03-01 ./deploy/self-host/scripts/build-and-push.sh
```

Notes:
- Login first: `docker login ghcr.io` (or your container registry).
- Use a version tag, not only `latest`.

## 2) Prepare server files

On your server:

```bash
mkdir -p /opt/iwelabi-ai
cd /opt/iwelabi-ai
```

Copy these files from repo:
- `deploy/self-host/docker-compose.prod.yml`
- `deploy/self-host/.env.prod.example` -> rename to `.env.prod`

Then edit `.env.prod`:
- set `AP_IMAGE` to your pushed image tag
- set `AP_FRONTEND_URL` to your real domain
- set strong values for `AP_ENCRYPTION_KEY`, `AP_JWT_SECRET`, `AP_API_KEY`, `AP_POSTGRES_PASSWORD`

Generate a 32-hex encryption key:

```bash
openssl rand -hex 16
```

## 3) Start services

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod pull
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

## 4) Configure Nginx on host

Use:
- `deploy/self-host/nginx/iwelabi-ai.conf`

Adjust:
- `server_name`
- SSL cert paths

Then reload nginx:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## 5) Smoke checks

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod ps
docker compose -f docker-compose.prod.yml --env-file .env.prod logs -f activepieces
curl -I https://automation.iwelabi.ai
```

## Upgrade process

1. Build and push a new image tag.
2. Update `AP_IMAGE` in `.env.prod`.
3. Run:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod pull
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

## Important

- This stack binds app container to `127.0.0.1:8080`, intended to be served through Nginx.
- Do not expose Postgres/Redis publicly.
- Keep `.env.prod` out of git.
