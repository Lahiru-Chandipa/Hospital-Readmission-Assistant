"""
Parity test: proves the deployed service returns EXACTLY the notebook's predictions.

parity_cases.json is exported by the notebook (Phase 15). Each case holds the raw patient fields and the
risk probability + tier the notebook computed for that test patient.

Usage (service must be running):
    python tests/parity_test.py                                          # Python ML service
    python tests/parity_test.py http://localhost:5080/api/predictions    # through the .NET backend
"""
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000/predict"
CASES = json.loads((Path(__file__).parent / "parity_cases.json").read_text())["cases"]
TOLERANCE = 1e-6

failures, max_diff = 0, 0.0
for i, case in enumerate(CASES):
    request = urllib.request.Request(URL, data=json.dumps(case["input"]).encode(),
                                     headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            result = json.loads(response.read())
    except urllib.error.HTTPError as e:
        print(f"case {i}: HTTP {e.code} {e.read().decode()[:200]}")
        failures += 1
        continue
    risk = result.get("risk_probability", result.get("riskProbability"))
    tier = result.get("risk_tier", result.get("riskTier"))
    diff = abs(risk - case["expected"]["risk_probability"])
    max_diff = max(max_diff, diff)
    if diff > TOLERANCE or tier != case["expected"]["risk_tier"]:
        failures += 1
        print(f"case {i} MISMATCH: got {risk:.8f} {tier}, expected "
              f"{case['expected']['risk_probability']:.8f} {case['expected']['risk_tier']}")

print(f"{len(CASES) - failures}/{len(CASES)} cases identical to the notebook | max difference {max_diff:.2e}")
sys.exit(1 if failures else 0)
