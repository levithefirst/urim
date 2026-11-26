// The relay: turns a participant-signed Urim call into a MsgCall paid for by
// a throwaway testnet key. It can only reach our realm's functions, and only
// with a valid participant signature, which the realm checks again itself.
// It never sees a participant's secret key: phones send it signed calls only.
import { GnoWallet, MsgCall } from "@gnolang/gno-js-client";
import { TransactionEndpoint } from "@gnolang/tm2-js-client";
import { provider } from "./chain";
import { serverConfig } from "./config";
import { Call, ready, verifyCall } from "./protocol";

export const PHASES = ["Join", "Locked", "Seal1", "Mix1", "Check", "Seal2", "Mix2", "Revealed", "Voided"];
const MAX_ARGS_BYTES = 64 * 1024;

export class RelayError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Shape and signature checks, before anything touches the chain.
export async function checkCall(body: unknown): Promise<Call> {
  await ready();
  const c = body as Call;
  if (!c || typeof c !== "object" || typeof c.fn !== "string" || !Array.isArray(c.args)) throw new RelayError(400, "not a call");
  if (c.fn !== "Expire" && !PHASES.includes(c.phase)) throw new RelayError(400, "unknown phase");
  if (JSON.stringify(c.args).length > MAX_ARGS_BYTES) throw new RelayError(413, "call too large");
  const why = verifyCall(c);
  if (why) throw new RelayError(400, why);
  return { fn: c.fn, args: c.args.map(String), phase: c.phase };
}

// ---------- rate limits (per instance, sliding window) ----------
const hits = new Map<string, number[]>();
export function rateLimit(key: string, max: number, windowMs: number, now = Date.now()) {
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) throw new RelayError(429, "slow down");
  list.push(now);
  hits.set(key, list);
  if (hits.size > 10_000) hits.clear();
}

// The same signed call twice is a replay; the realm would reject it too.
const seen = new Map<string, number>();
export function rejectReplay(c: Call, now = Date.now()) {
  const sig = c.args[c.args.length - 1];
  if (c.fn === "Expire") return;
  if (seen.has(sig)) throw new RelayError(409, "replayed or stale nonce (seen by relay)");
  seen.set(sig, now);
  if (seen.size > 50_000) seen.clear();
}

// ---------- signing and broadcasting ----------
interface Account {
  wallet: GnoWallet;
  address: string;
  accountNumber?: string;
  sequence?: bigint;
  lock: Promise<unknown>;
}
let accounts: Promise<Account[]> | null = null;

function loadAccounts(): Promise<Account[]> {
  const cfg = serverConfig();
  if (!cfg.relayKey) throw new RelayError(503, "relay key is not configured (RELAY_KEY)");
  accounts ??= (async () => {
    const p = await provider();
    const out: Account[] = [];
    for (let i = 0; i < cfg.relayAccounts; i++) {
      const wallet = await GnoWallet.fromMnemonic(cfg.relayKey, { accountIndex: i });
      wallet.connect(p);
      out.push({ wallet, address: await wallet.getAddress(), lock: Promise.resolve() });
    }
    return out;
  })();
  return accounts;
}

export async function relayAddresses(): Promise<string[]> {
  return (await loadAccounts()).map((a) => a.address);
}

let rr = 0;
async function withAccount<T>(fn: (a: Account) => Promise<T>): Promise<T> {
  const list = await loadAccounts();
  const a = list[rr++ % list.length];
  const run = a.lock.then(() => fn(a));
  a.lock = run.catch(() => undefined);
  return run;
}

function isSequenceError(e: unknown) {
  return /sequence|unauthorized|signature verification failed/i.test(String((e as Error)?.message ?? e));
}

export interface Broadcast {
  hash: string;
  height?: string;
  gasUsed?: string;
  result?: string; // the function's return value as Gno prints it, e.g. "(3 int64)"
}

// broadcast sends the call and waits for the block. Returns the tx hash, or
// throws the realm's own error message (e.g. "urim: replayed or stale nonce").
export async function broadcast(c: Call): Promise<Broadcast> {
  const cfg = serverConfig();
  return withAccount(async (a) => {
    const p = await provider();
    for (let attempt = 0; attempt < 5; attempt++) {
      if (a.accountNumber === undefined || a.sequence === undefined) {
        a.accountNumber = String(await p.getAccountNumber(a.address));
        a.sequence = BigInt(await p.getAccountSequence(a.address));
      }
      const tx = {
        messages: [
          {
            type_url: "/vm.m_call",
            value: MsgCall.encode({ caller: a.address, send: "", max_deposit: "", pkg_path: cfg.realm, func: c.fn, args: c.args }).finish(),
          },
        ],
        fee: feeFor(c),
        memo: "",
        signatures: [],
      };
      const { decodeTxMessages } = await import("@gnolang/gno-js-client");
      const signed = await a.wallet.signTransaction(tx as never, decodeTxMessages, {
        accountNumber: a.accountNumber,
        sequence: String(a.sequence),
      });
      try {
        const res = (await a.wallet.sendTransaction(signed, TransactionEndpoint.BROADCAST_TX_COMMIT)) as {
          hash: string;
          height?: string;
          deliver_tx?: { GasUsed?: string; ResponseBase?: { Data?: string } };
        };
        a.sequence = a.sequence + 1n;
        const data = res.deliver_tx?.ResponseBase?.Data;
        return {
          hash: res.hash,
          height: res.height,
          gasUsed: res.deliver_tx?.GasUsed,
          result: data ? Buffer.from(data, "base64").toString("utf8").trim() : undefined,
        };
      } catch (e) {
        if (isSequenceError(e) && attempt < 4) {
          a.accountNumber = a.sequence = undefined;
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
          continue;
        }
        // A tx that reached DeliverTx used up its sequence even if the realm panicked.
        if (!isSequenceError(e)) a.sequence = undefined;
        throw new RelayError(422, cleanError(e));
      }
    }
    throw new RelayError(503, "relay busy, try again");
  });
}

// Gas grows with the size of the call (Mix carries the whole hat). Measured
// on gnodev v1.8: 10-17M for small calls, about 14M more per KB of args.
// Simulation is not used because the JS client cannot encode a simulate tx
// for v1.8 nodes. The fee pays gasWanted at the configured price.
export function feeFor(c: Call): { gas_wanted: bigint; gas_fee: string } {
  const cfg = serverConfig();
  const kb = BigInt(Math.ceil(JSON.stringify(c.args).length / 1024));
  let gas = 25_000_000n + 25_000_000n * kb;
  if (gas > cfg.gasWanted) gas = cfg.gasWanted;
  const fee = (gas * cfg.gasPrice + 999n) / 1000n;
  return { gas_wanted: gas, gas_fee: `${fee}ugnot` };
}

export function cleanError(e: unknown): string {
  const msg = String((e as { log?: string })?.log || (e as Error)?.message || e);
  const m = msg.match(/(urim|hat): [^\n"\\]+/);
  return m ? m[0] : msg.slice(0, 200);
}
