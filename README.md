# SolGuard Pre-Swap — CoinGecko + Solana On-Chain & Legal Token Risk Check

> Brand-new open-source project built from scratch on **December 2, 2026** for the **CoinGecko API × Superteam "Long Tail" Solana Hackathon** (`Consumer Apps` track).

**Live Web App:** https://trantai2911-ai.github.io/solguard-coingecko-preswap/

## What It Solves
Before swapping a long-tail Solana token on Jupiter or Raydium, traders and builders face three separate blind spots:
1. **Market & Liquidity Fragility:** Thin pool reserves, massive FDV-to-liquidity overhang, newborn pools (`< 7 days`), or one-way buy/0-sell orderflow.
2. **SPL Token Authority Backdoors:** Active Solana `mintAuthority` (unlimited inflation) or `freezeAuthority` (holder account lock / honeypot).
3. **Regulatory & Promotional Red Flags:** Howey yield promises (`guaranteed APY`), undisclosed KOL promotions, implied custody, or OFAC/VPN circumvention language.

**SolGuard Pre-Swap** fuses all three checks into a single **0–100 (`PASS / CAUTION / HIGH RISK`)** pre-swap safety report right in the browser (plus a zero-dependency Node CLI).

## CoinGecko API & Solana Mainnet Architecture
- **CoinGecko On-Chain Endpoints:**
  - Pro / Analyst tier: `GET https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/{mint}?include=top_pools` (`x-cg-pro-api-key`)
  - Demo tier: `GET https://api.coingecko.com/api/v3/onchain/networks/solana/tokens/{mint}?include=top_pools` (`x-cg-demo-api-key`)
  - Automatic zero-key fallback: CoinGecko GeckoTerminal Solana API (`https://api.geckoterminal.com/api/v2/networks/solana/tokens/{mint}?include=top_pools`) so anyone can test immediately.
- **Solana Mainnet JSON-RPC (`api.mainnet-beta.solana.com`):**
  - `getAccountInfo` (`encoding: "jsonParsed"`) directly inspects `mintAuthority`, `freezeAuthority`, SPL Token vs Token-2022 program owner, decimals, and supply.
- **12-Rule Web3 Compliance Engine (`src/risk-engine.mjs`):**
  - Checks Howey profit claims, equity framing, MiCA/FTC KOL rules, custody exposure, Day-1 unlock risk, OFAC/VPN terms, and liability caps locally with zero server uploads.

## Quick Test (Local Web UI or CLI)

```bash
git clone https://github.com/trantai2911-ai/solguard-coingecko-preswap.git
cd solguard-coingecko-preswap

# Run unit tests
npm test

# Scan JUP live from CLI
node cli/solguard-check.mjs JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN
```

*Powered by CoinGecko API & Solana Mainnet JSON-RPC. Educational pre-swap diagnostic tool only — not financial, investment, or legal advice.*
