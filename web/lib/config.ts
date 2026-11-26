// Every network setting comes from env, so the same build points at gnodev or
// Onyx with no code change. Server-side only; the browser gets PublicConfig.
export interface PublicConfig {
  chainId: string;
  realm: string;
  gnoweb: string;
  origin: string;
}

const DEV_NS = "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";

export function serverConfig() {
  const env = process.env;
  return {
    rpc: env.ONYX_RPC || "http://127.0.0.1:26657",
    chainId: env.CHAIN_ID || "dev",
    realm: env.URIM_REALM_PATH || `gno.land/r/${DEV_NS}/urim`,
    hat: env.HAT_PKG_PATH || `gno.land/p/${DEV_NS}/hat`,
    rolecall: env.ROLECALL_REALM_PATH || `gno.land/r/${DEV_NS}/rolecall`,
    gnoweb: env.GNOWEB_URL || "http://127.0.0.1:8888",
    origin: env.APP_ORIGIN || "http://localhost:3000",
    relayKey: env.RELAY_KEY || "",
    relayAccounts: Math.max(1, Math.min(16, Number(env.RELAY_ACCOUNTS) || 1)),
    // ugnot per 1000 gas; the chain floor is 1.
    gasPrice: BigInt(env.RELAY_GAS_PRICE || "1"),
    // upper bound on gas for any one call
    gasWanted: BigInt(env.RELAY_GAS_WANTED || "500000000"),
  };
}

export function publicConfig(): PublicConfig {
  const c = serverConfig();
  return { chainId: c.chainId, realm: c.realm, gnoweb: c.gnoweb, origin: c.origin };
}
