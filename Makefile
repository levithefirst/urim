# Urim entrypoints. Works in Codespaces (see .devcontainer) and CI.
GNO ?= gno
GNODEV ?= gnodev
GNOKEY ?= gnokey

.PHONY: test test-gno lint-gno dev chain web e2e vectors draw6 fmt

## Run every Gno unit test and filetest.
test: test-gno

test-gno:
	cd gno && $(GNO) test ./...

lint-gno:
	cd gno && $(GNO) lint ./...

fmt:
	cd gno && $(GNO) fmt -w ./...

## Local chain with p/hat, r/urim and r/rolecall loaded (gnoweb on :8888, RPC on :26657).
chain:
	scripts/gnodev.sh

## Local chain + web app together (open :3000).
dev:
	scripts/dev.sh

web:
	cd web && npm run dev

## Playwright: 6 browser contexts = 6 friends. Needs `make dev` running, or set E2E_START=1.
e2e:
	cd e2e && npx playwright test --trace off

## Scripted 6-person draw against a running gnodev, from the command line.
draw6:
	cd web && npx tsx ../scripts/draw6.ts

## Regenerate the signed test vectors the filetests replay.
vectors:
	cd web && npx tsx ../scripts/gen-vectors.ts
