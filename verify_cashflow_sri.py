"""Verify every CDN script against its actual bytes and add Lucide's missing SRI.

Run: python verify_cashflow_sri.py
Requires normal internet access to the listed public CDN hosts.
Fails without producing the production file if any SRI value disagrees.
"""
from pathlib import Path
import urllib.request, re, hashlib, base64

source = Path(__file__).with_name('CashFlow_Work_Security_Fixed.html')
target = Path(__file__).with_name('CashFlow_Production_Verified.html')
html = source.read_text(encoding='utf-8')
pattern = re.compile(r'<script\b(?=[^>]*\bsrc="([^"]+)")[^>]*></script>', re.I)
matched = list(pattern.finditer(html))
assert len(matched) == 6, f'Expected 6 external scripts, found {len(matched)}'
replacements = []
for match in matched:
    tag, url = match.group(0), match.group(1)
    req = urllib.request.Request(url, headers={'User-Agent':'CashFlow-SRI-Verifier/1.0'})
    with urllib.request.urlopen(req, timeout=45) as resp:
        content = resp.read()
        final_url = resp.geturl()
    sri = re.search(r'\bintegrity="(sha(?:256|384|512)-[^"]+)"', tag)
    algo = sri.group(1).split('-', 1)[0] if sri else 'sha384'
    calculated = algo + '-' + base64.b64encode(hashlib.new(algo, content).digest()).decode('ascii')
    if sri and sri.group(1) != calculated:
        raise RuntimeError(f'SRI mismatch for {url}: Expected {sri.group(1)}, received {calculated}. Nothing written.')
    if not sri:
        tag = tag.replace('></script>', f' integrity="{calculated}" crossorigin="anonymous"></script>')
    replacements.append((match.group(0), tag))
    print(f'OK {url} ({len(content):,} bytes) {calculated}')
for before, after in replacements:
    html = html.replace(before, after, 1)
target.write_text(html, encoding='utf-8')
print(f'All six external scripts verified. Created {target}')
