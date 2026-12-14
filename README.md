# Obriy

*Обрій — "horizon" in Ukrainian.*

A browser-based ground control station (GCS) for unmanned aerial vehicles: live telemetry on a map,
mission planning, vehicle commands, flight recording and replay, live video — designed to run fully offline.

> Status: early development — see [ROADMAP.md](ROADMAP.md).

## Architecture

- `frontend/` — React + TypeScript (Vite): live map (MapLibre GL JS) with a telemetry HUD, UI from shadcn/ui components
  on Tailwind CSS (ADR 0002). API types are generated from the API's OpenAPI spec.
- `services/api/` — FastAPI modular monolith on Postgres (async SQLAlchemy). Currently health endpoints
  and a telemetry WebSocket fed by a simulated drone; more domain modules arrive with later milestones.
- `packages/contracts/` — shared message schemas (Pydantic), a uv workspace member used by the API; injected
  into its OpenAPI spec, so the frontend gets their TS types.
- `infra/` — placeholder for infrastructure config (SITL, MediaMTX).
- `compose.yaml` — local dev stack: Postgres, API, web.
- `docs/adr/` — architecture decision records. `docs/milestones/` — per-milestone design docs.

Planned components (vehicle gateway, video) are described in [ROADMAP.md](ROADMAP.md).

## Quick start

Requires Docker with Compose v2.

```sh
just dev    # docker compose up --build --watch
```

Open http://localhost:5173: a simulated drone circles its home position. The API is on http://localhost:8000
(`/docs` for OpenAPI).
Defaults need no configuration; to override database credentials or the fake drone's home position
(`FAKE_HOME_LAT` / `FAKE_HOME_LON`, the centre of its circle), copy `.env.example` to `.env`.

The map has a plain background by default and makes no external requests. To show OpenStreetMap-based tiles, set
`VITE_BASEMAP_URL` to a raster tile URL template, e.g. `https://tile.openstreetmap.org/{z}/{x}/{y}.png`: in `.env` for
`just dev`, or in the shell for `just web-dev`.

### Try it

1. Open a second tab: both show the drone at the same position, because all clients share one telemetry stream.
2. `docker compose stop api`: both tabs switch to **Link: lost** and grey out the last known values.
3. `docker compose start api`: both tabs reconnect on their own within about 10 seconds.

## Development

Running checks on the host needs [uv](https://docs.astral.sh/uv/), [pnpm](https://pnpm.io/) and
[just](https://just.systems/). Exact versions are pinned in the repo: uv via `required-version` in
`pyproject.toml`, pnpm and Node via `devEngines` in `frontend/package.json`.

VS Code: install the recommended TypeScript 7 extension (`.vscode/extensions.json`); the built-in TypeScript is
6.x and reports errors the project's TypeScript 7 doesn't.

| Command | What it does |
|---|---|
| `just dev` | Full stack in Docker with hot reload (`docker compose up --build --watch`) |
| `just api-check` | ruff lint + format check, mypy (strict), pytest |
| `just api-fmt` | ruff autofix + format |
| `just api-run` | API on the host with reload; needs `DATABASE_URL` |
| `just web-check` | oxlint, Prettier check, tsc, Vitest |
| `just web-fmt` | oxlint autofix + Prettier |
| `just web-dev` | Vite dev server on the host |
| `just gen-types` | Export the OpenAPI spec and regenerate frontend types; commit both |

CI (GitHub Actions) runs `api-check`, `web-check` and a generated-types drift check on pull requests,
each filtered to the paths it depends on.
