#!/usr/bin/env node
/**
 * SolGuard Pre-Swap CLI — Verify Solana token CoinGecko liquidity,
 * Solana mainnet Mint/Freeze authorities, and 12 Web3 legal red flags.
 */

import { runPreSwapAudit } from '../src/risk-engine.mjs';

const args = process.argv.slice(2);
if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  console.log(
    `SolGuard Pre-Swap CLI\n\n` +
      `Usage:\n  node cli/solguard-check.mjs <SOLANA_MINT> [--json]\n\n` +
      `Env:\n  COINGECKO_API_KEY   Optional CoinGecko Analyst/Pro or Demo key\n  COINGECKO_TIER      'pro' or 'demo' (default: demo)\n`
  );
  process.exit(0);
}

const mint = args.find((a) => !a.startsWith('-'));
const jsonMode = args.includes('--json');

runPreSwapAudit(mint, {
  apiKey: process.env.COINGECKO_API_KEY || '',
  keyTier: process.env.COINGECKO_TIER || 'demo',
})
  .then((report) => {
    if (jsonMode) {
      console.log(JSON.stringify(report, null, 2));
      return;
    }
    console.log(`\n=== SolGuard Pre-Swap Audit: ${report.market?.symbol || report.mint} ===`);
    console.log(`Score: ${report.score}/100 | Verdict: ${report.verdict}`);
    console.log(`Source: ${report.marketSource}`);
    if (report.market) {
      console.log(`Pool Reserve: $${Math.round(report.market.reserveUsd).toLocaleString('en-US')} | FDV: $${Math.round(report.market.fdvUsd).toLocaleString('en-US')}`);
    }
    if (report.onchain?.ok) {
      console.log(`Mint Authority: ${report.onchain.mintAuthority || 'REVOKED'} | Freeze Authority: ${report.onchain.freezeAuthority || 'REVOKED'}`);
    }
    for (const r of report.risks) {
      console.log(`  [${r.severity.toUpperCase()}][${r.layer}] ${r.title}: ${r.detail}`);
    }
    for (const p of report.passes) {
      console.log(`  [PASS] ${p}`);
    }
  })
  .catch((err) => {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  });
