# Handoff to Grok Bot

Everything here needs keys, coins, accounts, networks or people, so engineering does not run it.
Each item says who, what, the exact commands, and which env var the web app reads.

## 0. Conventions

- Network: Gno.land Onyx testnet, chain id `onyx-1`, RPC `https://rpc.onyx.testnets.gno.land:443`.
- Namespace: Onyx has no named namespaces, so packages go under the deployer's address:
  `gno.land/p/<DEPLOYER_ADDR>/hat`, `gno.land/r/<DEPLOYER_ADDR>/urim`, `gno.land/r/<DEPLOYER_ADDR>/rolecall`.
  The repo uses the gnodev test address `g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5` for local work.
  `scripts/set-namespace.sh <DEPLOYER_ADDR> <APP_ORIGIN> <v0|v1>` writes a rewritten copy to a gitignored folder.

## Checklist

- [ ] Deployer key created and funded (testnet faucet)
- [ ] Relay key created and funded (testnet faucet)
- [ ] Vercel env set
- [ ] v0 deployed (target Tue 8 Dec), tx hashes and date recorded
- [ ] Final deployed (target Sat 12 Dec), tx hashes and date recorded
- [ ] Vercel env pointed at final paths
- [ ] gnoweb URLs recorded in README

## 1. Keys and coins (Grok Bot)

Two throwaway **testnet-only** keys. Never reuse them anywhere else; never paste mnemonics into chat or git.

```sh
gnokey add urim-deployer          # deploys the packages; its address becomes the namespace
gnokey add urim-relay             # pays gas for phones; its mnemonic becomes the RELAY_KEY Vercel secret
gnokey list                       # note both g1 addresses
```

Fund both at https://faucet.gno.land (network: Onyx). Measured on gnodev v1.8.0 (same code as Onyx):

| What | Gas used | Storage deposit |
|---|---|---|
| addpkg `p/hat` | 28.8M | 2.86 GNOT (28,575 bytes) |
| addpkg `r/urim` | 39.6M | 4.08 GNOT (40,761 bytes) |
| addpkg `r/rolecall` | 11.4M | 1.43 GNOT (14,273 bytes) |
| one 6-person draw (44 relayed calls) | 10M to 56M per call | about 3.8 GNOT locked (37,801 bytes) |

So the deployer needs about **10 GNOT** per full set of packages, and the relay about **5 GNOT per draw**
plus gas (target 100 GNOT for the demo week). Check balances:

```sh
gnokey query bank/balances/<ADDR> -remote https://rpc.onyx.testnets.gno.land:443
```

## 2. v0 deploy, to get into the approval queue early (target Tue 8 Dec)

From a clean checkout of `main`. Replace `<DEPLOYER_ADDR>` with the deployer's g1 address and `<APP_ORIGIN>`
with the Vercel production URL (scheme and host only, e.g. `https://urim.vercel.app`). Packages are immutable,
so every deploy carries a version suffix: **v0** now, **v1** for the final.

```sh
export ADDR=<DEPLOYER_ADDR>
export ORIGIN=<APP_ORIGIN>
export RPC=https://rpc.onyx.testnets.gno.land:443
scripts/set-namespace.sh "$ADDR" "$ORIGIN" v0 deploy-v0    # writes ./deploy-v0 (gitignored); the repo is untouched

gnokey maketx addpkg -pkgpath "gno.land/p/$ADDR/hat/v0" -pkgdir deploy-v0/p/hat \
  -gas-fee 100000ugnot -gas-wanted 100000000 -max-deposit 6000000ugnot \
  -chainid onyx-1 -remote "$RPC" urim-deployer

gnokey maketx addpkg -pkgpath "gno.land/r/$ADDR/urim/v0" -pkgdir deploy-v0/r/urim \
  -gas-fee 100000ugnot -gas-wanted 100000000 -max-deposit 6000000ugnot \
  -chainid onyx-1 -remote "$RPC" urim-deployer
```

`p/hat` must be enabled before `r/urim` (it imports it). If Onyx queues packages for approval, check status at
`https://gpas.latest.testnets.gno.land` by exact package path, and wait for `p/hat` before sending `r/urim`.
These exact commands (with `-chainid dev`) were rehearsed against gnodev v1.8.0; see `docs/LOG.md`.

| Package | Path | Tx hash | Height | Date |
|---|---|---|---|---|
| p/hat (v0) | `gno.land/p/<DEPLOYER_ADDR>/hat/v0` | `<TX_HASH>` | `<HEIGHT>` | `<DATE>` |
| r/urim (v0) | `gno.land/r/<DEPLOYER_ADDR>/urim/v0` | `<TX_HASH>` | `<HEIGHT>` | `<DATE>` |

Smoke test once enabled (read-only, no key needed):

```sh
gnokey query vm/qeval --data "gno.land/r/$ADDR/urim/v0.Stats()" -remote "$RPC"
# expect: ("{\"completed\":0,\"people\":0,\"voided\":0,\"draws\":0}" string)
# gnoweb: https://onyx.testnets.gno.land/r/<DEPLOYER_ADDR>/urim/v0
```

## 3. Vercel (Grok Bot)

See `docs/VERCEL.md` for the full table. In short: one project, Root Directory `web`, env vars `ONYX_RPC`,
`CHAIN_ID`, `URIM_REALM_PATH`, `HAT_PKG_PATH`, `ROLECALL_REALM_PATH`, `GNOWEB_URL`, `APP_ORIGIN`, and the secret
`RELAY_KEY` (mnemonic of `urim-relay`). Preview against gnodev first, then point at Onyx once v0 is live.

| Deployment | URL | Points at | Date |
|---|---|---|---|
| Preview (gnodev) | `<PREVIEW_URL>` | gnodev | `<DATE>` |
| Production (Onyx) | `<APP_URL>` | `onyx-1` | `<DATE>` |

If `RELAY_ACCOUNTS=4`, the four relay addresses (HD accounts 0..3 of `RELAY_KEY`) each need funds. Print them
with `cd web && RELAY_KEY=... RELAY_ACCOUNTS=4 npx tsx scripts/dev-key.mts` on a machine where the mnemonic
is already present, and fund each from the faucet.

## 4. Final deploy (target Sat 12 Dec)

Same as v0 with **v1**, all three packages, in this order:

```sh
export ADDR=<DEPLOYER_ADDR> ORIGIN=<APP_ORIGIN> RPC=https://rpc.onyx.testnets.gno.land:443
git pull && scripts/set-namespace.sh "$ADDR" "$ORIGIN" v1 deploy-v1

gnokey maketx addpkg -pkgpath "gno.land/p/$ADDR/hat/v1" -pkgdir deploy-v1/p/hat \
  -gas-fee 100000ugnot -gas-wanted 100000000 -max-deposit 6000000ugnot -chainid onyx-1 -remote "$RPC" urim-deployer
# wait until p/hat/v1 is enabled, then:
gnokey maketx addpkg -pkgpath "gno.land/r/$ADDR/urim/v1" -pkgdir deploy-v1/r/urim \
  -gas-fee 100000ugnot -gas-wanted 100000000 -max-deposit 6000000ugnot -chainid onyx-1 -remote "$RPC" urim-deployer
gnokey maketx addpkg -pkgpath "gno.land/r/$ADDR/rolecall/v1" -pkgdir deploy-v1/r/rolecall \
  -gas-fee 100000ugnot -gas-wanted 100000000 -max-deposit 3000000ugnot -chainid onyx-1 -remote "$RPC" urim-deployer

gnokey query vm/qeval --data "gno.land/r/$ADDR/urim/v1.Stats()" -remote "$RPC"
```

| Package | Path | Tx hash | Height | Date |
|---|---|---|---|---|
| p/hat (final) | `gno.land/p/<DEPLOYER_ADDR>/hat/v1` | `<TX_HASH>` | `<HEIGHT>` | `<DATE>` |
| r/urim (final) | `gno.land/r/<DEPLOYER_ADDR>/urim/v1` | `<TX_HASH>` | `<HEIGHT>` | `<DATE>` |
| r/rolecall (final) | `gno.land/r/<DEPLOYER_ADDR>/rolecall/v1` | `<TX_HASH>` | `<HEIGHT>` | `<DATE>` |

### Point the web app at it

In Vercel (Production), set and redeploy:

```
ONYX_RPC=https://rpc.onyx.testnets.gno.land:443
CHAIN_ID=onyx-1
URIM_REALM_PATH=gno.land/r/<DEPLOYER_ADDR>/urim/v1
HAT_PKG_PATH=gno.land/p/<DEPLOYER_ADDR>/hat/v1
ROLECALL_REALM_PATH=gno.land/r/<DEPLOYER_ADDR>/rolecall/v1
GNOWEB_URL=https://onyx.testnets.gno.land
APP_ORIGIN=<APP_ORIGIN>
RELAY_KEY=<secret: urim-relay mnemonic>
RELAY_ACCOUNTS=4
```

A full check without the UI, from any machine that has those env vars (e.g. a Codespace with the secrets):
`make draw6` runs a 6-person draw through the same relay code and verifies it from chain state.

### Record the gnoweb URLs (and copy them into the README placeholders)

| Page | URL |
|---|---|
| Realm home (open draws + counter) | `https://onyx.testnets.gno.land/r/<DEPLOYER_ADDR>/urim/v1` |
| One draw | `https://onyx.testnets.gno.land/r/<DEPLOYER_ADDR>/urim/v1:<ID>` |
| Package source | `https://onyx.testnets.gno.land/p/<DEPLOYER_ADDR>/hat/v1` |
| Rolecall | `https://onyx.testnets.gno.land/r/<DEPLOYER_ADDR>/rolecall/v1` |
| Web app | `<APP_URL>` |

## 5. Fallback if Onyx approval is still pending on Wed 16 Dec

Run everything on gnodev in a Codespace and record from there. Nothing here touches Onyx.

```sh
make chain        # terminal 1: gnodev with p/hat, r/urim, r/rolecall + a funded throwaway relay key
make web          # terminal 2: the app on :3000 (reads web/.env.local)
make draw6        # optional: a scripted 6-person draw in the terminal, with tx hashes
cd e2e && npx playwright test --trace off --headed   # 6 phones on screen; or open :3000 on a real phone via the forwarded port
```

Screen recording path for the demo: the Playwright run above, or `e2e/recordings/` if you run
`E2E_VIDEO=1 npx playwright test tests/draw.spec.ts` (videos per phone, gitignored). Say on screen that it is
a local gnodev chain, not Onyx.

## 6. Other placeholders for Grok Bot

- Logo: done. Assets live in `web/public/brand/` (and favicon / apple-touch / PWA icons where Next.js expects
  them under `web/public/` and `web/app/`). The header `Mark`, `icon.svg`, metadata icons, manifest and OG
  cards are already wired. Do not change repository visibility; it stays private until submit day.
- Demo video URL, live links, tx hashes and usage numbers: the `<...>` placeholders in `README.md`.
- Usage numbers come from the public counter:
  `gnokey query vm/qeval --data "gno.land/r/$ADDR/urim/v1.Stats()" -remote "$RPC"`.
