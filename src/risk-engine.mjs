/**
 * SolGuard Pre-Swap — Dual-Layer Solana Token Risk Engine
 * Combines CoinGecko On-Chain Market/Liquidity Data + Direct Solana Mainnet RPC
 * SPL Mint/Freeze Authority inspection + 12-Rule Web3 Legal & Compliance Scanner.
 *
 * Works identically in modern browsers (ES Modules) and Node.js 18+.
 * Educational pre-swap diagnostic tool only — not financial, investment, or legal advice.
 */

export const SOLANA_RPC_DEFAULT = 'https://api.mainnet-beta.solana.com';

export const PRESET_TOKENS = [
  { symbol: 'JUP', name: 'Jupiter', mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN' },
  { symbol: 'BONK', name: 'Bonk', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263' },
  { symbol: 'WIF', name: 'dogwifhat', mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm' },
  { symbol: 'POPCAT', name: 'Popcat', mint: '7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr' },
  { symbol: 'PYTH', name: 'Pyth Network', mint: 'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3' },
  { symbol: 'RAY', name: 'Raydium', mint: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R' },
];

export const WEB3_LEGAL_RULES = [
  {
    id: 'howey-profit-promise',
    title: 'Howey / Securities Red Flag: Guaranteed Yield or Price Promises',
    severity: 'high',
    penalty: 16,
    pattern: /(guaranteed\s+(apy|apr|returns?|yield|profit)|passive\s+income|100x|10x\s+potential|price\s+will\s+(skyrocket|go\s+up)|risk[- ]free\s+yield|buy\s+now\s+before\s+moon)/i,
    remediation: 'Remove ROI/price promises and frame token strictly around live technical utility with zero profit expectation.',
  },
  {
    id: 'unlicensed-investment-language',
    title: 'Financial / Equity Framing on Token Sale',
    severity: 'high',
    penalty: 15,
    pattern: /(invest\s+in\s+(our|this)\s+token|shareholders?\s+of\s+the\s+protocol|dividend\s+payouts?\s+to\s+holders|acts?\s+as\s+your\s+financial\s+advis|guaranteed\s+exchange\s+listing)/i,
    remediation: 'Replace equity/dividend framing with explicit non-investment utility risk disclosures.',
  },
  {
    id: 'undisclosed-kol-shilling',
    title: 'FTC / ASA / MiCA Violation: Undisclosed Paid Shilling',
    severity: 'high',
    penalty: 12,
    pattern: /(do\s+not\s+disclose\s+sponsorship|skip\s+#?ad\s+tags?|organic\s+only\s+despite\s+payment|shill\s+as\s+unpaid\s+fan)/i,
    remediation: 'Require clear #Ad / Sponsored disclosures and prohibit ROI claims in influencer briefs.',
  },
  {
    id: 'custodial-fiduciary-trap',
    title: 'Implied Custody or Broker-Dealer Exposure',
    severity: 'high',
    penalty: 12,
    pattern: /(we\s+(custody|safeguard|manage)\s+your\s+private\s+keys|guaranteed\s+transaction\s+execution|we\s+execute\s+trades\s+on\s+your\s+behalf|insured\s+against\s+smart[- ]contract\s+hacks)/i,
    remediation: 'Confirm frontend is purely non-custodial software where users self-sign transactions.',
  },
  {
    id: 'zero-vesting-cliff',
    title: 'Day-1 Unlocked Advisor / Insider Dump Risk',
    severity: 'medium',
    penalty: 9,
    pattern: /(100%\s+unlocked\s+at\s+(tge|day\s+1)|no\s+vesting\s+cliff|vests?\s+immediately\s+upon\s+signing\s+advisor)/i,
    remediation: 'Enforce multi-year vesting schedules and a 6–12 month cliff on insider/advisor allocations.',
  },
  {
    id: 'gdpr-blockchain-conflict',
    title: 'Impossible On-Chain Erasure Promise (GDPR Clash)',
    severity: 'medium',
    penalty: 9,
    pattern: /(we\s+can\s+delete\s+all\s+blockchain\s+transactions\s+upon\s+request|guarantee\s+full\s+erasure\s+of\s+on[- ]chain\s+wallet\s+history)/i,
    remediation: 'Distinguish deletable off-chain telemetry from immutable on-chain public ledger records.',
  },
  {
    id: 'audit-guarantee-claim',
    title: 'Misleading "100% Hack-Proof / Audited Safe" Warranty',
    severity: 'medium',
    penalty: 8,
    pattern: /(100%\s+hack[- ]?proof|audit\s+guarantees?\s+zero\s+bugs|mathematically\s+impossible\s+to\s+exploit)/i,
    remediation: 'Treat audits strictly as point-in-time snapshots with zero warranty.',
  },
  {
    id: 'unlimited-dapp-liability',
    title: 'Uncapped Frontend Liability for Gas / MEV / Bridges',
    severity: 'high',
    penalty: 11,
    pattern: /(operator\s+accepts?\s+unlimited\s+liability|reimburse\s+all\s+mev(\s+and\s+slippage)?|liable\s+for\s+any\s+and\s+all\s+lost\s+crypto\s+assets)/i,
    remediation: 'Include explicit MEV/slippage risk disclosures and a strict liability cap.',
  },
  {
    id: 'sanctions-bypass-language',
    title: 'OFAC / Sanctions Gap or VPN Circumvention Tolerance',
    severity: 'high',
    penalty: 12,
    pattern: /(sanctioned\s+jurisdictions?\s+welcome|no\s+ofac\s+or\s+geo[- ]?blocking|use\s+a\s+vpn\s+to\s+access\s+restricted)/i,
    remediation: 'Enforce OFAC/EU/UN sanctions screening and anti-VPN Terms of Service clauses.',
  },
  {
    id: 'nft-ip-ambiguity',
    title: 'Conflicting NFT / Ecosystem Brand Commercial IP Grant',
    severity: 'medium',
    penalty: 6,
    pattern: /(nft\s+transfers?\s+all\s+brand\s+trademarks\s+permanently|original\s+seller\s+keeps\s+commercial\s+rights\s+after\s+selling\s+nft)/i,
    remediation: 'Separate token ownership from registered trademarks with explicit license boundaries.',
  },
  {
    id: 'anon-bounty-payout-risk',
    title: 'Sanctions-Unsafe Anonymous Payout Promise',
    severity: 'low',
    penalty: 5,
    pattern: /(no\s+kyc\s+or\s+sanctions\s+checks?\s+ever\s+for\s+million[- ]dollar\s+bounties|anonymous\s+payouts?\s+to\s+any\s+country)/i,
    remediation: 'Gate high-value bounties behind sanctions compliance & safe-harbor terms.',
  },
  {
    id: 'copyleft-grant-trap',
    title: 'Unverified Copyleft License or Missing Grant Milestone Gate',
    severity: 'low',
    penalty: 5,
    pattern: /(upfront\s+100%\s+grant\s+before\s+code\s+delivery|grant\s+includes\s+agpl\s+proprietary\s+code\s+without\s+review)/i,
    remediation: 'Tie treasury disbursements to PR review and clear MIT/Apache 2.0 licensing.',
  },
];

export function isValidSolanaMint(address) {
  return typeof address === 'string' && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address.trim());
}

export function scanComplianceText(rawText) {
  const text = String(rawText || '').trim();
  if (!text) {
    return { scanned: false, findings: [], penalty: 0 };
  }
  const findings = [];
  let penalty = 0;
  for (const rule of WEB3_LEGAL_RULES) {
    const match = text.match(rule.pattern);
    if (match) {
      findings.push({
        id: rule.id,
        title: rule.title,
        severity: rule.severity,
        penalty: rule.penalty,
        excerpt: match[0],
        remediation: rule.remediation,
      });
      penalty += rule.penalty;
    }
  }
  return { scanned: true, findings, penalty };
}

/**
 * Fetch token & top pool market telemetry from CoinGecko Pro/Analyst, CoinGecko Demo,
 * or public CoinGecko GeckoTerminal fallback (so browser visitors can test live immediately).
 */
export async function fetchCoinGeckoSolanaToken(mint, options = {}) {
  const cleanMint = mint.trim();
  const { apiKey = '', keyTier = 'demo', fetchImpl = globalThis.fetch } = options;

  const attempts = [];
  if (apiKey && keyTier === 'pro') {
    attempts.push({
      source: 'CoinGecko Pro / Analyst API',
      url: `https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/${cleanMint}?include=top_pools`,
      headers: { accept: 'application/json', 'x-cg-pro-api-key': apiKey.trim() },
    });
  } else if (apiKey && keyTier === 'demo') {
    attempts.push({
      source: 'CoinGecko Demo API',
      url: `https://api.coingecko.com/api/v3/onchain/networks/solana/tokens/${cleanMint}?include=top_pools`,
      headers: { accept: 'application/json', 'x-cg-demo-api-key': apiKey.trim() },
    });
  }

  // Always include CoinGecko's public GeckoTerminal onchain Solana endpoint as fallback/default
  attempts.push({
    source: 'CoinGecko Onchain (GeckoTerminal Solana)',
    url: `https://api.geckoterminal.com/api/v2/networks/solana/tokens/${cleanMint}?include=top_pools`,
    headers: { accept: 'application/json' },
  });

  let lastError = 'No market endpoint succeeded';
  for (const attempt of attempts) {
    try {
      const resp = await fetchImpl(attempt.url, { headers: attempt.headers });
      if (!resp.ok) {
        lastError = `${attempt.source} returned HTTP ${resp.status}`;
        continue;
      }
      const payload = await resp.json();
      if (payload?.data?.attributes) {
        return { ok: true, source: attempt.source, payload };
      }
      lastError = `${attempt.source} returned empty token payload`;
    } catch (err) {
      lastError = `${attempt.source} error: ${err.message}`;
    }
  }
  return { ok: false, error: lastError, payload: null };
}

/**
 * Inspect SPL Mint account directly via Solana Mainnet JSON-RPC (`getAccountInfo` jsonParsed)
 * to check whether Mint Authority and Freeze Authority are revoked (`null`) or still active.
 */
export async function fetchSolanaMintAuthorities(mint, options = {}) {
  const cleanMint = mint.trim();
  const { rpcUrl = SOLANA_RPC_DEFAULT, fetchImpl = globalThis.fetch } = options;
  try {
    const resp = await fetchImpl(rpcUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getAccountInfo',
        params: [cleanMint, { encoding: 'jsonParsed' }],
      }),
    });
    if (!resp.ok) {
      return { ok: false, error: `Solana RPC HTTP ${resp.status}` };
    }
    const json = await resp.json();
    if (json?.error) {
      return { ok: false, error: json.error.message || 'Solana RPC error' };
    }
    const value = json?.result?.value;
    if (!value) {
      return { ok: false, error: 'Mint account not found on Solana mainnet' };
    }
    const parsedInfo = value?.data?.parsed?.info || {};
    const ownerProgram = value?.owner || 'unknown';
    return {
      ok: true,
      ownerProgram,
      isToken2022: ownerProgram === 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb',
      mintAuthority: parsedInfo.mintAuthority ?? null,
      freezeAuthority: parsedInfo.freezeAuthority ?? null,
      decimals: parsedInfo.decimals ?? null,
      supply: parsedInfo.supply ?? null,
    };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export function normalizeCoinGeckoPayload(payload) {
  const attrs = payload?.data?.attributes || {};
  const included = Array.isArray(payload?.included) ? payload.included : [];
  const pools = included.filter((item) => item?.type === 'pool');

  const topPoolAttrs = pools[0]?.attributes || {};
  const reserveUsd = Number(attrs.total_reserve_in_usd || topPoolAttrs.reserve_in_usd || 0);
  const fdvUsd = Number(attrs.fdv_usd || topPoolAttrs.fdv_usd || 0);
  const marketCapUsd = Number(attrs.market_cap_usd || topPoolAttrs.market_cap_usd || 0);
  const priceUsd = Number(attrs.price_usd || topPoolAttrs.base_token_price_usd || 0);
  const volume24hUsd = Number(attrs.volume_usd?.h24 || topPoolAttrs.volume_usd?.h24 || 0);
  const priceChange24h = Number(topPoolAttrs.price_change_percentage?.h24 || 0);
  const buys24h = Number(topPoolAttrs.transactions?.h24?.buys || 0);
  const sells24h = Number(topPoolAttrs.transactions?.h24?.sells || 0);
  const poolCreatedAt = topPoolAttrs.pool_created_at || null;

  return {
    name: attrs.name || 'Unknown Solana Token',
    symbol: attrs.symbol || 'UNKNOWN',
    address: attrs.address || '',
    imageUrl: attrs.image_url || '',
    priceUsd,
    fdvUsd,
    marketCapUsd,
    reserveUsd,
    volume24hUsd,
    priceChange24h,
    buys24h,
    sells24h,
    poolName: topPoolAttrs.name || 'N/A',
    poolAddress: topPoolAttrs.address || '',
    poolCreatedAt,
    poolCount: pools.length,
  };
}

/**
 * Pure risk scoring combiner (testable without network calls).
 */
export function evaluatePreSwapRisk({ market = null, onchain = null, copyText = '' }) {
  let score = 100;
  const risks = [];
  const passes = [];

  // 1. On-Chain Authority Checks (Solana RPC)
  if (onchain?.ok) {
    if (onchain.mintAuthority) {
      score -= 22;
      risks.push({
        layer: 'On-Chain Authority',
        severity: 'high',
        title: 'Mint Authority Active (Unlimited Supply Inflation Risk)',
        detail: `Authority ${onchain.mintAuthority} can still mint new tokens at any time.`,
      });
    } else {
      passes.push('Mint Authority revoked (fixed supply on Solana mainnet).');
    }

    if (onchain.freezeAuthority) {
      score -= 24;
      risks.push({
        layer: 'On-Chain Authority',
        severity: 'high',
        title: 'Freeze Authority Active (Honeypot / Wallet Lock Risk)',
        detail: `Authority ${onchain.freezeAuthority} can freeze token accounts and block swaps.`,
      });
    } else {
      passes.push('Freeze Authority revoked (issuer cannot freeze holder token accounts).');
    }
  } else {
    score -= 8;
    risks.push({
      layer: 'On-Chain Authority',
      severity: 'medium',
      title: 'Solana RPC Authority Verification Unavailable',
      detail: onchain?.error || 'Could not inspect mint/freeze authorities.',
    });
  }

  // 2. CoinGecko Long-Tail Market & Liquidity Checks
  if (market) {
    if (market.reserveUsd <= 0) {
      score -= 28;
      risks.push({
        layer: 'CoinGecko Liquidity',
        severity: 'high',
        title: 'Zero Verifiable Pool Reserve Liquidity',
        detail: 'No active DEX reserve detected on CoinGecko on-chain feeds.',
      });
    } else if (market.reserveUsd < 25_000) {
      score -= 22;
      risks.push({
        layer: 'CoinGecko Liquidity',
        severity: 'high',
        title: `Thin Long-Tail Pool Liquidity ($${Math.round(market.reserveUsd).toLocaleString('en-US')})`,
        detail: 'Pools under $25k reserve face severe slippage and rug-pull drain exposure.',
      });
    } else if (market.reserveUsd < 100_000) {
      score -= 10;
      risks.push({
        layer: 'CoinGecko Liquidity',
        severity: 'medium',
        title: `Moderate Pool Liquidity ($${Math.round(market.reserveUsd).toLocaleString('en-US')})`,
        detail: 'Keep order size small to avoid price impact.',
      });
    } else {
      passes.push(`Healthy DEX pool reserve ($${Math.round(market.reserveUsd).toLocaleString('en-US')}).`);
    }

    if (market.fdvUsd > 0 && market.reserveUsd > 0) {
      const liqToFdv = market.reserveUsd / market.fdvUsd;
      const isDeepEstablished = market.reserveUsd >= 1_000_000 && market.poolCount >= 3;
      if (liqToFdv < 0.005 && !isDeepEstablished) {
        score -= 12;
        risks.push({
          layer: 'CoinGecko Valuation',
          severity: 'high',
          title: `Extreme FDV-to-Liquidity Mismatch (${(liqToFdv * 100).toFixed(2)}%)`,
          detail: 'Tiny liquidity backing a massive FDV signals heavy unlock/dump overhang.',
        });
      } else if (liqToFdv < 0.005 && isDeepEstablished) {
        score -= 4;
        risks.push({
          layer: 'CoinGecko Valuation',
          severity: 'medium',
          title: `Concentrated Multi-Pool Liquidity (${(liqToFdv * 100).toFixed(2)}% in Top Pool)`,
          detail: `Top DEX pool holds $${Math.round(market.reserveUsd).toLocaleString('en-US')} across ${market.poolCount}+ indexed pools; large orders should route via Jupiter aggregator.`,
        });
      }
    }

    if (market.poolCreatedAt) {
      const ageDays = (Date.now() - Date.parse(market.poolCreatedAt)) / 86_400_000;
      if (Number.isFinite(ageDays) && ageDays < 7) {
        score -= 12;
        risks.push({
          layer: 'CoinGecko Pool Age',
          severity: 'medium',
          title: `Brand-New Long-Tail Pool (${ageDays.toFixed(1)} days old)`,
          detail: 'Newly deployed pools under 7 days carry elevated rug and wash-trading probability.',
        });
      } else if (Number.isFinite(ageDays)) {
        passes.push(`Established top pool (${Math.floor(ageDays)} days old).`);
      }
    }

    if (Math.abs(market.priceChange24h) >= 45) {
      score -= 8;
      risks.push({
        layer: 'CoinGecko Volatility',
        severity: 'medium',
        title: `Extreme 24h Volatility (${market.priceChange24h > 0 ? '+' : ''}${market.priceChange24h.toFixed(1)}%)`,
        detail: 'Sharp 24h swings increase sandwich/MEV and post-pump reversal risk.',
      });
    }

    const totalTx = market.buys24h + market.sells24h;
    if (totalTx >= 25 && market.buys24h > 0 && market.sells24h === 0) {
      score -= 20;
      risks.push({
        layer: 'CoinGecko Orderflow',
        severity: 'high',
        title: 'Zero 24h Sell Transactions Detected (Possible Honeypot Flow)',
        detail: `${market.buys24h} buys vs 0 sells over 24h.`,
      });
    }
  } else {
    score -= 15;
    risks.push({
      layer: 'CoinGecko Liquidity',
      severity: 'high',
      title: 'Token Missing From CoinGecko Onchain Index',
      detail: 'No indexed pool or market telemetry returned for this mint address.',
    });
  }

  // 3. 12-Rule Web3 Legal & Compliance Scanner (optional copy / pitch check)
  const legal = scanComplianceText(copyText);
  if (legal.scanned) {
    score -= Math.min(35, legal.penalty);
    for (const f of legal.findings) {
      risks.push({
        layer: 'Legal / Regulatory',
        severity: f.severity,
        title: f.title,
        detail: `Matched "${f.excerpt}" — ${f.remediation}`,
      });
    }
    if (legal.findings.length === 0) {
      passes.push('Zero Howey / MiCA / OFAC / KOL legal red flags in scanned copy.');
    }
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  const hasHigh = risks.some((r) => r.severity === 'high');
  const verdict =
    finalScore >= 80 && !hasHigh ? 'PASS' : finalScore >= 55 ? 'CAUTION' : 'HIGH RISK';

  return {
    score: finalScore,
    verdict,
    risks,
    passes,
    jupiterUrl: market?.address ? `https://jup.ag/swap/SOL-${market.address}` : null,
  };
}

/**
 * Full live async pre-swap scan orchestrator.
 */
export async function runPreSwapAudit(mint, options = {}) {
  if (!isValidSolanaMint(mint)) {
    throw new Error('Invalid Solana SPL token mint address.');
  }
  const cleanMint = mint.trim();
  const [cgRes, rpcRes] = await Promise.all([
    fetchCoinGeckoSolanaToken(cleanMint, options),
    fetchSolanaMintAuthorities(cleanMint, options),
  ]);

  const market = cgRes.ok ? normalizeCoinGeckoPayload(cgRes.payload) : null;
  const evaluation = evaluatePreSwapRisk({
    market,
    onchain: rpcRes,
    copyText: options.copyText || '',
  });

  return {
    mint: cleanMint,
    auditedAt: new Date().toISOString(),
    marketSource: cgRes.ok ? cgRes.source : cgRes.error,
    market,
    onchain: rpcRes,
    ...evaluation,
  };
}
