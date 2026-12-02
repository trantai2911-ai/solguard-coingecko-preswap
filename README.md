# SolGuard Pre-Swap — CoinGecko + Solana On-Chain & Legal Token Risk Check

> **Built for the CoinGecko API × Superteam "Long Tail" Solana Hackathon** (`Consumer Apps` track).

**Live Web App:** https://trantai2911-ai.github.io/solguard-coingecko-preswap/  
**Attribution:** *Powered by [CoinGecko API](https://www.coingecko.com/en/api) & Solana Mainnet JSON-RPC.*

---

## What Was Built From 1 Dec Onwards
This entire repository (`solguard-coingecko-preswap`, initial commit **December 2, 2026**) was built from scratch for the **Long Tail** hackathon:
- **`src/risk-engine.mjs`:** Unified dual-layer risk scorer (`evaluatePreSwapRisk`, `runPreSwapAudit`) merging live CoinGecko On-Chain token/pool telemetry, direct Solana Mainnet SPL Mint/Freeze authority inspection, and 12 local Web3 compliance checks.
- **`index.html` / `app.js` / `styles.css`:** Zero-build consumer pre-swap web app with 1-click live presets (`JUP`, `BONK`, `WIF`, `POPCAT`, `PYTH`, `RAY`), Mint/Freeze authority badges, and safe Jupiter swap links.
- **`cli/solguard-check.mjs` & `test/test-solguard.mjs`:** Node 18+ CLI & automated unit tests (`4/4 PASS`).

## How CoinGecko API Is Used
- **CoinGecko Pro / Analyst API:** `GET https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/{mint}?include=top_pools` (`x-cg-pro-api-key`)
- **CoinGecko Demo API:** `GET https://api.coingecko.com/api/v3/onchain/networks/solana/tokens/{mint}?include=top_pools` (`x-cg-demo-api-key`)
- **Public Zero-Key Fallback:** CoinGecko GeckoTerminal Solana API (`https://api.geckoterminal.com/api/v2/networks/solana/tokens/{mint}?include=top_pools`) so judges and retail traders can test any Solana token immediately.
- **Signals Evaluated:** Pool reserve liquidity USD, FDV-to-Liquidity ratio, top pool creation age, 24h volatility, and 24h buy/sell transaction imbalance (honeypot detection).

## How Solana Is Used
- Queries **Solana Mainnet JSON-RPC** (`getAccountInfo` with `encoding: "jsonParsed"`) on any pasted SPL or Token-2022 mint address to verify **`mintAuthority === null`** and **`freezeAuthority === null`**, plus generates direct pre-swap routes to **Jupiter** (`https://jup.ag/swap/SOL-{mint}`).

## Quick Run & Security Note
- **Never commit CoinGecko API keys.** Browser users enter optional keys locally (`localStorage`), and CLI users copy `.env.example` to `.env`:

```bash
git clone https://github.com/trantai2911-ai/solguard-coingecko-preswap.git
cd solguard-coingecko-preswap

# Run automated unit tests (4/4 PASS)
npm test

# Run live pre-swap audit on JUP
node cli/solguard-check.mjs JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN
```

*Educational pre-swap diagnostic tool only — not financial, investment, or legal advice.*
