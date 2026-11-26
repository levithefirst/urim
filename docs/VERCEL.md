# Vercel setup (web app + relay)

One Vercel project, **Root Directory: `web`**, framework Next.js. The relay is the serverless function at
`web/app/api/relay/route.ts`; `web/vercel.json` gives it 60 s (it waits for the block).

## Environment variables

| Name | Secret? | gnodev preview | Onyx |
|---|---|---|---|
| `ONYX_RPC` | no | a reachable gnodev RPC URL | `https://rpc.onyx.testnets.gno.land:443` |
| `CHAIN_ID` | no | `dev` | `onyx-1` |
| `URIM_REALM_PATH` | no | `gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim` | `gno.land/r/<DEPLOYER_ADDR>/urim` |
| `HAT_PKG_PATH` | no | `gno.land/p/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/hat` | `gno.land/p/<DEPLOYER_ADDR>/hat` |
| `ROLECALL_REALM_PATH` | no | `gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/rolecall` | `gno.land/r/<DEPLOYER_ADDR>/rolecall` |
| `GNOWEB_URL` | no | the gnodev gnoweb URL | `https://onyx.testnets.gno.land` |
| `APP_ORIGIN` | no | the preview URL | the production URL |
| `RELAY_KEY` | **yes** | mnemonic of a key funded on that gnodev | mnemonic of the funded `urim-relay` testnet key |
| `RELAY_ACCOUNTS` | no | `1` | `4` (fund accounts 0..3 of the same mnemonic) |
| `RELAY_GAS_PRICE` | no | unset | unset (1 ugnot per 1000 gas, the floor) unless Onyx raises it |
| `RELAY_GAS_WANTED` | no | unset | unset (cap 500M per call) |

Switching from gnodev to Onyx is env only: no code change. After changing env, redeploy.

## Preview against gnodev first

A Vercel function cannot reach `localhost`, so a gnodev preview needs gnodev on a public URL, e.g. in
Codespaces: `GNODEV_LISTEN=0.0.0.0 make chain`, then make port 26657 (RPC) and 8888 (gnoweb) **public** in
the Ports tab and use those `https://<codespace>-26657.app.github.dev` URLs as `ONYX_RPC` and `GNOWEB_URL`.
The relay key for that preview is the one `make chain` printed and funded (it is in `web/.env.local`).
Never use a gnodev key on Onyx, or the other way round.
