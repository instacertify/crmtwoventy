# Twenty for Instacertify

This directory runs the official Twenty image. The compose file is the `twenty/v2.70.0` file from [twentyhq/twenty](https://github.com/twentyhq/twenty) `packages/twenty-docker/docker-compose.yml`, copied unchanged. The image is `twentycrm/twenty:v2.70.0`. Instacertify workflows are added as a Twenty app, not by editing this file or the image.

## Development

```bash
cp .env.example .env
# fill PG_DATABASE_PASSWORD and ENCRYPTION_KEY
docker compose up -d
```

Open http://localhost:3000. The development workspace is named Instacertify. Sign in as `admin@instacertify.test` / `Instacertify-Admin-1`. Upload the logo under Settings → General.

`docker-compose.override.yml` lengthens the server health check so the first database migration can finish, and sets `LOGIC_FUNCTION_TYPE=LOCAL` so Instacertify app functions run on this machine. It does not change the Twenty image.

On a host whose legacy iptables `FORWARD` policy is `DROP`, containers cannot reach Postgres. Run `sudo iptables-legacy -P FORWARD ACCEPT` before `docker compose up`.

`.env` is not committed. Staging and production use their own compose project, database volume, and `.env`. Do not point them at this development database.

Upgrade by replacing `docker-compose.yml` with the file from a newer Twenty tag, setting `TAG` to that version, and running `docker compose up -d`. Twenty applies its own database migrations on startup.
