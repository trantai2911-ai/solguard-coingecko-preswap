import { PRESET_TOKENS, runPreSwapAudit } from './src/risk-engine.mjs';

const mintInput = document.getElementById('mintInput');
const scanBtn = document.getElementById('scanBtn');
const presetContainer = document.getElementById('presetButtons');
const cgTier = document.getElementById('cgTier');
const cgKey = document.getElementById('cgKey');
const copyInput = document.getElementById('copyInput');
const statusBar = document.getElementById('statusBar');
const resultsSection = document.getElementById('resultsSection');

let latestReport = null;

// Restore saved CoinGecko preferences locally
try {
  const savedKey = localStorage.getItem('solguard_cg_key');
  const savedTier = localStorage.getItem('solguard_cg_tier');
  if (savedKey) cgKey.value = savedKey;
  if (savedTier) cgTier.value = savedTier;
} catch {}

for (const preset of PRESET_TOKENS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'chip';
  btn.textContent = `${preset.symbol} · ${preset.name}`;
  btn.addEventListener('click', () => {
    mintInput.value = preset.mint;
    executeScan();
  });
  presetContainer.appendChild(btn);
}

function showStatus(msg, isError = false) {
  statusBar.textContent = msg;
  statusBar.className = `status-bar${isError ? ' error' : ''}`;
}

function fmtUsd(val) {
  if (!val || !Number.isFinite(val)) return 'N/A';
  if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
  if (val >= 1e3) return `$${(val / 1e3).toFixed(1)}K`;
  return val < 0.01 ? `$${val.toFixed(6)}` : `$${val.toFixed(2)}`;
}

function renderReport(report) {
  latestReport = report;
  resultsSection.classList.remove('hidden');

  document.getElementById('scoreValue').textContent = String(report.score);
  const ring = document.getElementById('scoreRing');
  ring.style.borderColor =
    report.verdict === 'PASS' ? '#14f195' : report.verdict === 'CAUTION' ? '#f59e0b' : '#ef4444';

  const badge = document.getElementById('verdictBadge');
  badge.textContent = report.verdict;
  badge.className = `verdict-badge verdict-${report.verdict.split(' ')[0]}`;

  document.getElementById('tokenTitle').textContent = report.market
    ? `${report.market.name} (${report.market.symbol})`
    : `${report.mint.slice(0, 6)}...${report.mint.slice(-4)}`;
  document.getElementById('tokenMeta').textContent = `Mint: ${report.mint}`;

  const jup = document.getElementById('jupiterLink');
  if (report.jupiterUrl) {
    jup.href = report.jupiterUrl;
    jup.classList.remove('hidden');
  } else {
    jup.classList.add('hidden');
  }

  document.getElementById('marketSource').textContent = report.marketSource || 'N/A';
  const metricsEl = document.getElementById('marketMetrics');
  const m = report.market;
  metricsEl.innerHTML = m
    ? `
      <div class="metric-box"><span class="k">Price</span><span class="v">${fmtUsd(m.priceUsd)}</span></div>
      <div class="metric-box"><span class="k">Pool Reserve</span><span class="v">${fmtUsd(m.reserveUsd)}</span></div>
      <div class="metric-box"><span class="k">FDV</span><span class="v">${fmtUsd(m.fdvUsd)}</span></div>
      <div class="metric-box"><span class="k">24h Volume</span><span class="v">${fmtUsd(m.volume24hUsd)}</span></div>
      <div class="metric-box"><span class="k">24h Change</span><span class="v">${m.priceChange24h.toFixed(2)}%</span></div>
      <div class="metric-box"><span class="k">24h Buys / Sells</span><span class="v">${m.buys24h} / ${m.sells24h}</span></div>
    `
    : '<p class="muted">No CoinGecko market telemetry returned for this address.</p>';

  const authEl = document.getElementById('authorityGrid');
  if (report.onchain?.ok) {
    const oc = report.onchain;
    authEl.innerHTML = `
      <div class="auth-pill">
        <span>Mint Authority</span>
        <span class="${oc.mintAuthority ? 'pill-risk' : 'pill-safe'}">${oc.mintAuthority ? 'ACTIVE' : 'REVOKED'}</span>
      </div>
      <div class="auth-pill">
        <span>Freeze Authority</span>
        <span class="${oc.freezeAuthority ? 'pill-risk' : 'pill-safe'}">${oc.freezeAuthority ? 'ACTIVE' : 'REVOKED'}</span>
      </div>
      <div class="auth-pill">
        <span>Token Program</span>
        <span>${oc.isToken2022 ? 'Token-2022' : 'SPL Token'}</span>
      </div>
    `;
  } else {
    authEl.innerHTML = `<div class="auth-pill"><span>Solana RPC</span><span class="pill-risk">${report.onchain?.error || 'Unavailable'}</span></div>`;
  }

  const riskList = document.getElementById('riskList');
  document.getElementById('riskCount').textContent = String(report.risks.length);
  riskList.innerHTML = report.risks.length
    ? report.risks
        .map(
          (r) =>
            `<li class="signal-item signal-${r.severity}"><strong>[${r.layer}] ${r.title}</strong><small>${r.detail}</small></li>`
        )
        .join('')
    : '<li class="signal-item signal-pass"><strong>No active risk flags triggered.</strong></li>';

  const passList = document.getElementById('passList');
  document.getElementById('passCount').textContent = String(report.passes.length);
  passList.innerHTML = report.passes.length
    ? report.passes.map((p) => `<li class="signal-item signal-pass"><strong>OK</strong><small>${p}</small></li>`).join('')
    : '<li class="signal-item"><small>No verified pass checks returned.</small></li>';
}

async function executeScan() {
  const mint = mintInput.value.trim();
  if (!mint) {
    showStatus('Enter a valid Solana token mint address or pick a preset.', true);
    return;
  }
  try {
    localStorage.setItem('solguard_cg_key', cgKey.value.trim());
    localStorage.setItem('solguard_cg_tier', cgTier.value);
  } catch {}

  scanBtn.disabled = true;
  showStatus('Querying CoinGecko on-chain feeds + Solana mainnet SPL Mint authorities...');
  try {
    const report = await runPreSwapAudit(mint, {
      apiKey: cgKey.value.trim(),
      keyTier: cgTier.value,
      copyText: copyInput.value,
    });
    statusBar.classList.add('hidden');
    renderReport(report);
  } catch (err) {
    showStatus(`Audit failed: ${err.message}`, true);
  } finally {
    scanBtn.disabled = false;
  }
}

scanBtn.addEventListener('click', executeScan);
document.getElementById('copyJsonBtn').addEventListener('click', async () => {
  if (!latestReport) return;
  await navigator.clipboard.writeText(JSON.stringify(latestReport, null, 2));
  showStatus('Copied audit JSON to clipboard.');
});

// Pre-populate JUP mint for one-click onboarding without extra typing
mintInput.value = PRESET_TOKENS[0].mint;
