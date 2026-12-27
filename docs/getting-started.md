# Getting started with Zion-Dashboard

## Prerequisites

- Node.js and npm for local development, Docker for the image, and Make.
- A running Zion-Server.

## Build

```bash
make build   # Docker image
```

## Run

```bash
make install   # npm dependencies
make dev       # Next.js development server
```

The server address is taken from `ZION_SERVER_URL`; by default port 8080 on the same host.

## Test

```bash
make test   # Vitest unit tests
make lint
```

The contract tests have their own Makefile in `contract-tests/`.

## Troubleshooting

- Without a connected board (Zion-Client), the contract tests that need one are skipped.
