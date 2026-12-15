# Independent Automotive Python Lab — v0.8

This is new portfolio work, not GPS Tuner Systems test evidence. The deterministic model covers LAB-001–010 using an in-process bus, a fictional signal map, simulated millisecond timestamps, a limited classical CAN normal-addressing ISO-TP model and a minimal UDS ECU. It does not implement physical CAN, arbitration, bus errors, real timing, complete ISO-TP or UDS, or HiL. No vehicle, adapter or proprietary DBC is used. The VIN-shaped string is fictional.

## Run (Python 3.10+)
From this folder:

```sh
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# Linux/macOS: source .venv/bin/activate
python -m pip install -r requirements.txt
python -m pytest -q -rs --junitxml=results/junit.xml
python report.py
```

Optional integration smoke tests (not verified in the creation environment):

```sh
python -m pip install -r requirements-integration.txt
python -m pytest -q -m integration -rs --junitxml=results/integration.xml
```

To regenerate a combined snapshot, run the full suite again with `--junitxml=results/junit.xml`, then `python report.py`. The portfolio embeds the original run snapshot; a new local report does not silently replace the published snapshot. Use `results/results.json` and JUnit XML for new runs. The CI workflow runs both suites when dependencies are available; it has not been executed on GitHub.

LAB-005 passes if the test detects the intentional 85 vs 90 RPM mismatch. LAB-008 passes if the sequence error is detected, not because a corrupt transfer succeeds. ISO-TP timing is a simulated clock (not real bus timing). Trace examples are generated separately from the same model, not captured by a physical analyzer. Separate diagnostic request/response traces have separate zero-based clocks.

## Files
`model.py`, `tests/test_model.py`, `tests/test_integration.py`, `synthetic.dbc`, `results/junit.xml`, `results/pytest.txt`, `results/results.json`, `report.py`. Optional integration checks exercise python-can virtual bus + cantools, can-isotp transfer and udsoncan request/response codec; they do not prove all ten LAB scenarios on those libraries.

## References
- https://python-can.readthedocs.io/
- https://cantools.readthedocs.io/
- https://can-isotp.readthedocs.io/en/latest/isotp/implementation.html
- https://udsoncan.readthedocs.io/en/latest/udsoncan/services.html
