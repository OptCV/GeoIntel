# GeoIntel database

GeoIntel uses PostgreSQL with PostGIS to store geographic features and answer spatial questions. Its first planned map query will find Miami-Dade census tracts that intersect the visible map area. This guide starts the local database and verifies the spatial extension before any datasets are imported.

## First-time setup

Start Docker Desktop in Linux container mode. Open PowerShell in the GeoIntel repository root, alongside `compose.yaml` and `.env.example`. The database image includes the `psql` client used below.

If this is your first run, create a local configuration file:

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Open `.env` in your editor and set `POSTGRES_PASSWORD` to a nonempty password for local development. Keep `.env` out of Git.

## Start the database

```powershell
docker compose config --quiet
docker compose up -d --wait db
docker compose ps db
```

The first command validates the configuration. The second starts the database in the background and waits for its health check. In the status output, look for service `db`, status `healthy`, and port mapping `127.0.0.1:55432->5432/tcp`. A database client running on your computer connects to `127.0.0.1` on port `55432`.

## Verify PostGIS

Run this from the same directory:

```powershell
docker compose exec db psql -U postgres -d geointel -c "SELECT current_database(), PostGIS_Full_Version();"
```

The command runs `psql` inside the database container. A passing result has one row: `current_database` is `geointel`, and `postgis_full_version` contains a PostGIS version and build details.

### Evidence from the verified GeoIntel setup

| Check | Observed result | What it proves |
|---|---|---|
| Compose service | `geointel-db-1` used `postgis/postgis:18-3.7`, reported `healthy`, and published `127.0.0.1:55432->5432/tcp`. | PostgreSQL passed the configured readiness check. |
| SQL query | One row returned `geointel` and `POSTGIS="3.7.0 1fdbb1c" [EXTENSION]`. | The connection reached the intended database, and that database executed a PostGIS function. |

Patch versions and build identifiers can vary. Use the database name and successful function call as the repeatable checks. If startup fails, inspect `docker compose logs --tail 50 db`.

## Stop and resume

```powershell
docker compose stop db
```

To resume, run `docker compose up -d --wait db` again. The named volume `geointel_data` stores the PostgreSQL files at `/var/lib/postgresql` in the container and preserves the database when Compose recreates the service using that volume.
