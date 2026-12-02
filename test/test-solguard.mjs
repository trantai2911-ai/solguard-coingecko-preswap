import assert from 'node:assert/strict';
import {
  evaluatePreSwapRisk,
  isValidSolanaMint,
  normalizeCoinGeckoPayload,
  runPreSwapAudit,
} from '../src/risk-engine.mjs';

// 1. Solana mint validation
assert.equal(isValidSolanaMint('JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN'), true);
assert.equal(isValidSolanaMint('0x1234'), false);

// 2. Clean revoked-authority + deep CoinGecko liquidity => PASS (>= 80)
const safePayload = {
  data: {
    attributes: {
      name: 'Jupiter',
      symbol: 'JUP',
      address: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
      price_usd: '1.12',
      fdv_usd: '1120000000',
      total_reserve_in_usd: '18500000',
      volume_usd: { h24: '24000000' },
    },
  },
  included: [
    {
      type: 'pool',
      attributes: {
        address: 'pool1',
        name: 'JUP / SOL',
        pool_created_at: '2024-01-31T00:00:00Z',
        price_change_percentage: { h24: '4.2' },
        transactions: { h24: { buys: 4200, sells: 3950 } },
      },
    },
  ],
};
const safeMarket = normalizeCoinGeckoPayload(safePayload);
const safeResult = evaluatePreSwapRisk({
  market: safeMarket,
  onchain: { ok: true, mintAuthority: null, freezeAuthority: null },
  copyText: 'Utility governance interface. Non-custodial. Not investment advice.',
});
assert.equal(safeResult.verdict, 'PASS');
assert.equal(safeResult.score, 100);
assert.equal(safeResult.risks.length, 0);

// 3. Risky long-tail token: active Freeze + Mint + thin $8k pool + Howey pitch => HIGH RISK
const riskyPayload = {
  data: {
    attributes: {
      name: 'MoonYield',
      symbol: 'MYLD',
      address: 'Moon111111111111111111111111111111111111111',
      price_usd: '0.004',
      fdv_usd: '40000000',
      total_reserve_in_usd: '8500',
      volume_usd: { h24: '12000' },
    },
  },
  included: [
    {
      type: 'pool',
      attributes: {
        address: 'poolRisk',
        name: 'MYLD / SOL',
        pool_created_at: new Date().toISOString(),
        price_change_percentage: { h24: '140.5' },
        transactions: { h24: { buys: 45, sells: 0 } },
      },
    },
  ],
};
const riskyResult = evaluatePreSwapRisk({
  market: normalizeCoinGeckoPayload(riskyPayload),
  onchain: { ok: true, mintAuthority: 'Auth11111', freezeAuthority: 'Freeze11111' },
  copyText: 'Guaranteed APY 300%! 10x potential! Use a VPN to access restricted features!',
});
assert.equal(riskyResult.verdict, 'HIGH RISK');
assert.ok(riskyResult.score < 30);
assert.ok(riskyResult.risks.some((r) => /Freeze Authority/i.test(r.title)));
assert.ok(riskyResult.risks.some((r) => /Howey/i.test(r.title)));
assert.ok(riskyResult.risks.some((r) => /Zero 24h Sell/i.test(r.title)));

// 4. Mocked end-to-end async runPreSwapAudit (pro tier key header verified)
let capturedHeaders = null;
const mockFetch = async (url, init) => {
  if (url.includes('pro-api.coingecko.com')) {
    capturedHeaders = init.headers;
    return { ok: true, json: async () => safePayload };
  }
  return {
    ok: true,
    json: async () => ({
      result: {
        value: {
          owner: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          data: { parsed: { info: { mintAuthority: null, freezeAuthority: null, decimals: 6 } } },
        },
      },
    }),
  };
};
const e2eReport = await runPreSwapAudit('JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', {
  apiKey: 'CG-TEST-PRO',
  keyTier: 'pro',
  fetchImpl: mockFetch,
});
assert.equal(capturedHeaders['x-cg-pro-api-key'], 'CG-TEST-PRO');
assert.equal(e2eReport.verdict, 'PASS');
assert.equal(e2eReport.market.symbol, 'JUP');

console.log('ALL 4 SOLGUARD PRE-SWAP TESTS PASS');
