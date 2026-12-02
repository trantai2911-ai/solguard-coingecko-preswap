#!/usr/bin/env python3
"""
Generate a crisp <= 2-minute 1920x1080 narrated demo video (`demo/solguard-demo-16x9.mp4`)
for the CoinGecko API x Superteam Long Tail Solana Hackathon submission.
Uses headless Chrome HTML->PNG + edge-tts + bundled ffmpeg-static (100% faceless, zero PIL).
"""

import asyncio
import html
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
DEMO_DIR = ROOT / "demo"
BUNDLED_FFMPEG = Path(r"D:\Projects\taihuteu-tiktok-studio\node_modules\ffmpeg-static\ffmpeg.exe")
CHROME_BIN = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

SLIDES = [
    {
        "title": "SolGuard Pre-Swap",
        "subtitle": "Solana On-Chain + CoinGecko API + Web3 Legal Risk Check",
        "bullets": [
            "Built for CoinGecko API × Superteam Long Tail Hackathon (Consumer Apps)",
            "Combines 3 real-time safety layers before every Solana swap:",
            "1. CoinGecko On-Chain Pool Liquidity, FDV & 24h Orderflow",
            "2. Direct Solana Mainnet RPC SPL Mint & Freeze Authority Verification",
            "3. 12-Rule Local Howey, MiCA & OFAC Compliance Scanner",
            "100% client-side, non-custodial, zero wallet prompts.",
        ],
        "badge": "LIVE APP · github.io/solguard-coingecko-preswap",
        "accent": "#14f195",
    },
    {
        "title": "Why Long-Tail Solana Swaps Need Dual Checks",
        "subtitle": "Price charts alone hide fatal on-chain and legal traps",
        "bullets": [
            "Trap 1 — Active Mint or Freeze Authority on SPL Mint accounts",
            "Trap 2 — Thin DEX pool liquidity ($8K) vs inflated FDV ($40M+)",
            "Trap 3 — One-way honeypot flows (45 buys vs 0 sells in 24h)",
            "Trap 4 — Regulatory red flags: Guaranteed APY, stealth KOL promos, no OFAC",
            "SolGuard surfaces all 4 signals in under 2 seconds in one 0–100 Verdict.",
        ],
        "badge": "PROBLEM & ARCHITECTURE",
        "accent": "#9945ff",
    },
    {
        "title": "CoinGecko Onchain + Solana RPC Engine",
        "subtitle": "Zero-dependency ES Module running in Browser & Node 18+ CLI",
        "bullets": [
            "CoinGecko Pro/Analyst: /api/v3/onchain/networks/solana/tokens/{mint}",
            "Automatic CoinGecko Demo & GeckoTerminal Solana public fallback",
            "Solana Mainnet JSON-RPC: getAccountInfo (jsonParsed) checks:",
            "mintAuthority === null (Fixed supply vs Inflation backdoor)",
            "freezeAuthority === null (Free transfer vs Wallet freeze)",
            "Optional Analyst API key stored only in browser localStorage.",
        ],
        "badge": "POWERED BY COINGECKO API",
        "accent": "#00c2ff",
    },
    {
        "title": "Live Solana Audit Demo (JUP Mint)",
        "subtitle": "Mint: JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
        "bullets": [
            "CoinGecko Onchain Pool Reserve: $3,444,349  |  FDV: $1.68B",
            "Top Pool Age: Established (988+ days on Solana DEXs)",
            "Solana Mainnet RPC Check: Mint Authority REVOKED  ·  Freeze Authority REVOKED",
            "Unified 0–100 Risk Score + Valuation Overhang Warning",
            "One-click Audit JSON export or direct safe quote link on Jupiter.",
        ],
        "badge": "LIVE VERIFIED TELEMETRY",
        "accent": "#14f195",
    },
    {
        "title": "Pre-TGE 12-Rule Legal & Compliance Scan",
        "subtitle": "Protecting traders & Solana founders before launch",
        "bullets": [
            "Scans token landing pages, pitches, or KOL briefs locally in browser",
            "Flags Howey profit promises ('Guaranteed APY', '10x potential')",
            "Flags FTC/MiCA undisclosed paid shill clauses & implied custody",
            "Flags missing OFAC / anti-VPN geo-blocking terms",
            "Try Live Demo + Open-Source MIT Repo & CLI today!",
        ],
        "badge": "100% OPEN-SOURCE MIT · UNIT & LIVE TESTED",
        "accent": "#f59e0b",
    },
]

NARRATION = (
    "Meet SolGuard Pre-Swap, a consumer safety scanner built for the CoinGecko and Superteam Long Tail Solana Hackathon. "
    "Before swapping a long-tail Solana token, traders face three separate blind spots: thin pool liquidity compared to inflated valuation, active mint or freeze authorities inside the token program, and hidden regulatory red flags in project marketing. "
    "SolGuard combines all three layers into one fast client-side check. "
    "First, it queries CoinGecko's on-chain Solana token and top pool endpoints, supporting Pro, Analyst, and Demo keys with an automatic public fallback so anyone can test immediately. "
    "Second, it calls Solana mainnet JSON-RPC getAccountInfo directly to verify whether Mint Authority and Freeze Authority are revoked or still controlled by an issuer wallet. "
    "Third, our local twelve-rule legal scanner checks token pitches and Terms for Howey profit guarantees, undisclosed influencer shilling, and missing OFAC safeguards. "
    "Testing Jupiter live returns real DEX reserve metrics, pool age, and verified revoked Mint and Freeze authorities in one unified zero-to-one-hundred report, plus a Node CLI and direct Jupiter quote link. "
    "SolGuard Pre-Swap is live on GitHub Pages, open-source under MIT, and educational only, not financial or legal advice."
)


def render_slide_html(slide: dict, idx: int, total: int) -> str:
    items = "\n".join(f"<li>{html.escape(b)}</li>" for b in slide["bullets"])
    accent = slide["accent"]
    return f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{
  width: 1920px; height: 1080px; overflow: hidden;
  background: radial-gradient(circle at 85% 15%, rgba(153,69,255,0.22), transparent 45%), #080d14;
  color: #e6eef8; font-family: "Segoe UI", Inter, Roboto, sans-serif;
  padding: 64px; display: flex; align-items: stretch;
}}
.frame {{
  flex: 1; background: #0f1724; border: 2px solid #24324a; border-radius: 28px;
  border-top: 10px solid {accent}; padding: 58px 72px;
  display: flex; flex-direction: column; justify-content: space-between;
}}
.badge {{
  display: inline-block; padding: 10px 22px; border-radius: 999px; font-size: 22px; font-weight: 700;
  background: #162133; border: 2px solid {accent}; color: {accent}; letter-spacing: 0.04em;
}}
h1 {{ font-size: 64px; line-height: 1.15; margin-top: 26px; letter-spacing: -0.02em; }}
.sub {{ font-size: 32px; color: #93a4bd; margin-top: 12px; padding-bottom: 28px; border-bottom: 2px solid #24324a; }}
ul {{ list-style: none; margin-top: 32px; display: grid; gap: 22px; }}
li {{
  font-size: 31px; line-height: 1.35; background: #162133; border-left: 6px solid {accent};
  padding: 18px 24px; border-radius: 12px; color: #e2e8f0;
}}
.foot {{ display: flex; justify-content: space-between; align-items: center; font-size: 23px; color: #93a4bd; margin-top: 24px; }}
.page {{ color: {accent}; font-weight: 800; }}
</style></head><body>
<div class="frame">
  <div>
    <span class="badge">{html.escape(slide["badge"])}</span>
    <h1>{html.escape(slide["title"])}</h1>
    <div class="sub">{html.escape(slide["subtitle"])}</div>
    <ul>{items}</ul>
  </div>
  <div class="foot">
    <span>https://trantai2911-ai.github.io/solguard-coingecko-preswap/ &nbsp;|&nbsp; Powered by CoinGecko API & Solana Mainnet RPC</span>
    <span class="page">{idx} / {total}</span>
  </div>
</div>
</body></html>"""


def probe_duration(ffmpeg_bin: str, media_path: Path) -> float:
    res = subprocess.run([ffmpeg_bin, "-i", str(media_path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", res.stderr or "")
    if not m:
        return 0.0
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))


async def synth_audio(mp3_path: Path) -> None:
    voices = ["en-US-AndrewMultilingualNeural", "en-US-GuyNeural", "en-US-ChristopherNeural"]
    last_err = None
    for i in range(4):
        voice = voices[min(i, len(voices) - 1)]
        try:
            comm = edge_tts.Communicate(NARRATION, voice=voice, rate="+3%")
            got_bytes = 0
            with open(mp3_path, "wb") as f:
                async for chunk in comm.stream():
                    if chunk.get("type") == "audio":
                        data = chunk["data"]
                        got_bytes += len(data)
                        f.write(data)
            if got_bytes > 10_000:
                return
        except Exception as exc:
            last_err = exc
            await asyncio.sleep(2.5)
    raise RuntimeError(f"edge_tts failed after retries: {last_err}")


def main() -> None:
    DEMO_DIR.mkdir(parents=True, exist_ok=True)
    ffmpeg_bin = shutil.which("ffmpeg") or str(BUNDLED_FFMPEG)
    mp3_path = DEMO_DIR / "solguard-narration.mp3"
    out_mp4 = DEMO_DIR / "solguard-demo-16x9.mp4"

    asyncio.run(synth_audio(mp3_path))
    dur = probe_duration(ffmpeg_bin, mp3_path)
    per_slide = max(4.0, (dur + 1.0) / len(SLIDES))

    with tempfile.TemporaryDirectory() as tmp:
        tdir = Path(tmp)
        concat_txt = tdir / "slides.txt"
        lines = []
        for idx, slide in enumerate(SLIDES, 1):
            html_file = tdir / f"slide_{idx}.html"
            png = tdir / f"slide_{idx}.png"
            html_file.write_text(render_slide_html(slide, idx, len(SLIDES)), encoding="utf-8")
            subprocess.run(
                [
                    CHROME_BIN,
                    "--headless=new",
                    "--disable-gpu",
                    "--hide-scrollbars",
                    "--window-size=1920,1080",
                    f"--screenshot={png}",
                    html_file.as_uri(),
                ],
                check=True,
                capture_output=True,
            )
            lines.append(f"file '{png.as_posix()}'")
            lines.append(f"duration {per_slide:.2f}")
        lines.append(f"file '{(tdir / f'slide_{len(SLIDES)}.png').as_posix()}'")
        concat_txt.write_text("\n".join(lines) + "\n", encoding="utf-8")

        subprocess.run(
            [
                ffmpeg_bin, "-y",
                "-f", "concat", "-safe", "0", "-i", str(concat_txt),
                "-i", str(mp3_path),
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30",
                "-c:a", "aac", "-b:a", "192k",
                "-shortest",
                str(out_mp4),
            ],
            check=True, capture_output=True, text=True,
        )

    final_dur = probe_duration(ffmpeg_bin, out_mp4)
    print(f"[DEMO VIDEO OK] {out_mp4} ({out_mp4.stat().st_size} bytes, {final_dur:.1f}s)")


if __name__ == "__main__":
    main()
