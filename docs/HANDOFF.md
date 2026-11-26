# Handoff to Grok Bot

Everything here needs keys, coins, accounts, networks or people, so engineering does not run it.
Each item says who, what, the exact commands, and which env var the web app reads.

## 0. Conventions

- Network: Gno.land Onyx testnet, chain id `onyx-1`, RPC `https://rpc.onyx.testnets.gno.land:443`.
- Namespace: Onyx has no named namespaces, so packages go under the deployer's address:
  `gno.land/p/<DEPLOYER_ADDR>/hat`, `gno.land/r/<DEPLOYER_ADDR>/urim`, `gno.land/r/<DEPLOYER_ADDR>/rolecall`.
  The repo uses the gnodev test address `g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5` for local work.
  `scripts/set-namespace.sh <DEPLOYER_ADDR>` rewrites it (run it in a throwaway checkout, do not commit).

## Checklist

- [ ] Deployer key created and funded (testnet faucet)
- [ ] Relay key created and funded (testnet faucet)
- [ ] Vercel env set
- [ ] v0 deployed, tx hashes and date recorded
- [ ] Final deployed, tx hashes and date recorded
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
with the Vercel production URL (scheme and host only, e.g. `https://urim.vercel.app`).

```sh
export ADDR=<DEPLOYER_ADDR>
export ORIGIN=<APP_ORIGIN>
export RPC=https://rpc.onyx.testnets.gno.land:443
scripts/set-namespace.sh "$ADDR" "$ORIGIN" deploy     # writes ./deploy (gitignored); the repo is untouched

gnokey maketx addpkg -pkgpath "gno.land/p/$ADDR/hat" -pkgdir deploy/p/hat \
  -gas-fee 100000ugnot -gas-wanted 100000000 -max-deposit 5000000ugnot \
  -chainid onyx-1 -remote "$RPC" urim-deployer

gnokey maketx addpkg -pkgpath "gno.land/r/$ADDR/urim" -pkgdir deploy/r/urim \
  -gas-fee 100000ugnot -gas-wanted 100000000 -max-deposit 6000000ugnot \
  -chainid onyx-1 -remote "$RPC" urim-deployer
```

`p/hat` must be enabled before `r/urim` (it imports it). If Onyx queues packages for approval, check status at
`https://gpas.latest.testnets.gno.land` by exact package path, and wait for `p/hat` before sending `r/urim`.
Record below: tx hash (`TX HASH:` line), height, date.

| Package | Path | Tx hash | Height | Date |
|---|---|---|---|---|
| p/hat (v0) | `gno.land/p/<DEPLOYER_ADDR>/hat` | `<TX_HASH>` | `<HEIGHT>` | `<DATE>` |
| r/urim (v0) | `gno.land/r/<DEPLOYER_ADDR>/urim` | `<TX_HASH>` | `<HEIGHT>` | `<DATE>` |

Smoke test once enabled (read-only, no key needed):

```sh
gnokey query vm/qeval --data "gno.land/r/$ADDR/urim.Stats()" -remote "$RPC"
# gnoweb: https://onyx.testnets.gno.land/r/<DEPLOYER_ADDR>/urim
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
