# Zion-Dashboard

Web front end for Zion-Server.

Operators use it in a browser to choose validation modules, start and stop runs, and read results and logs. It is a Next.js application in `webui/`, written in TypeScript with React, TanStack Query, Recharts and Tailwind CSS.

## Features

- Four run modes: one-shot, monitoring, event and long-run
- Module catalogue with the tests and settings of each module
- Run history with filters, run details and a live run page
- Logs with filters and a live tail
- Login, and a server address that is read at start, not fixed at build time
- Charts for each measurement
- Layout that also works on a phone
- Chat about a run with a local Ollama model
- Settings for theme, density, charts, notifications and log retention
- Module list shown even when the server is offline

## Status

- `make test` runs Vitest unit tests. They cover login, charts, the phone layout, run settings and more.
- Login was checked in a browser against a local Zion-Server, according to the [overview](docs/overview.md). No other manual check is recorded.
- Updates are not handled here. Zion-OTA-Agent does them.
- The Reporting page is a placeholder.

## Quick start

You need Git, Make, Node.js 22 with npm, and a running Zion-Server for live data. Builds need internet access for packages and fonts.

```sh
git clone https://github.com/soccentric-zion/Zion-Dashboard.git
cd Zion-Dashboard
make install
make dev
```

Open http://localhost:3000. `make run` does the same as `make dev`.

To use Docker instead, which needs no Node.js:

```sh
make setup
make build
make docker-run
```

The container is at http://localhost:3010. Use `make docker-run PORT=3020` for another port, and `make docker-stop` to stop it.

## Configuration

`ZION_SERVER_URL` is the address of Zion-Server as the browser sees it. It is read when the dashboard starts. Without it, the dashboard uses port 8080 on the host that served the page.

```sh
ZION_SERVER_URL=http://192.168.1.20:8080 make dev
make docker-run ZION_SERVER_URL=http://192.168.1.20:8080
```

The server must allow the address of the dashboard. Set `ZION_CORS_ORIGINS` on Zion-Server. Its default is `http://localhost:3010`, which suits the container. For `make dev`, set it to `http://localhost:3000`.

Sign in with an account of Zion-Server. The login token and your display preferences are kept in the browser.

The AI page calls Ollama at `http://localhost:11434` from the browser, with the models `nemotron3:33b` and `nomic-embed-text`. These are fixed in the code. The rest of the dashboard works without Ollama.

## Pages

| Route | Contents |
| --- | --- |
| `/login` | Sign in |
| `/dashboard` | Overview |
| `/modules`, `/modules/[moduleId]` | Module list, and the tests and results of one module |
| `/runs`, `/runs/[runId]` | Run history and details |
| `/runs/[runId]/live` | Live results of a run |
| `/logs` | Logs |
| `/ai-llm` | Chat about a run |
| `/reporting` | Placeholder |
| `/settings`, `/settings/general` | Preferences and retention |

Keyboard: Space starts or stops a run, 1 to 4 choose the mode, Ctrl+K searches modules, `[` and `]` fold the sidebar, and `?` shows help.

## Commands

| Command | What it does |
| --- | --- |
| `make setup` | Check Docker and install buildx for your user |
| `make install` | Install npm packages |
| `make dev` | Start the development server on port 3000 |
| `make build` | Build the `zion-dashboard` image |
| `make docker-run`, `make docker-stop` | Start or remove the container |
| `make docker-logs`, `make docker-shell` | Follow its log, or open a shell in it |
| `make test`, `make lint` | Run Vitest or ESLint (needs `make install`) |
| `make docker-test`, `make docker-lint` | The same in a Node.js 22 container |
| `make ci` | Run the pipeline stages from `.basecamp.yml` |
| `make clean`, `make docker-clean` | Remove build output, or the image |
| `make help` | List all targets |

## Testing

```sh
make install
make test
make lint
cd webui && npm run type-check
```

`contract-tests/` checks the REST API of a running Zion-Server. It needs `uv` and your administrator password in `ZION_ADMIN_PASSWORD`:

```sh
make -C contract-tests test
```

Tests that need a board are skipped when no Zion-Client is connected.

The built-in module list comes from the Zion-HAL and Zion-Client repositories, checked out beside this one. To update it, run `npm run board-snapshot` in `webui/`.

## Repository layout

| Path | Contents |
| --- | --- |
| `webui/app/` | Pages |
| `webui/components/` | Interface components |
| `webui/lib/` | API client, module catalogue and helpers |
| `webui/state/` | Shared state |
| `webui/test/` | Vitest tests |
| `contract-tests/` | Python tests of the server API |
| `docker/` | Dockerfile and container targets |
| `docs/` | Overview, getting started and diagram |

## How it fits

![How Zion-Dashboard fits in](docs/diagrams/system.drawio.svg)

It uses the REST API and server-sent events of Zion-Server.

## Documentation

- [Getting started](docs/getting-started.md)
- [Overview](docs/overview.md)
- [Changelog](CHANGELOG.md)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems as described in [SECURITY.md](SECURITY.md), not in a public issue.

## License

Dual licensed: AGPL-3.0-only ([LICENSE](LICENSE)) or a [proprietary license](LICENSE-PROPRIETARY.md). Third-party code keeps its own license.
