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

(Sections below are filled in as engineering steps land.)
