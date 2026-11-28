---
duration: 15 min
---

# Module 01: Visual Thinking & Reproducible Python Workspaces

## 1. Core Principles (S1)
- **Visualisation = visible comparison**, not decoration: position encodes measurements, length encodes quantities, sequences encode change over time.
- **Information trade-off:** Summarising (e.g., mean petal length per Iris species across 150 rows) makes group comparison fast while **hiding individual variation and overlap**.
- **Denominators & Units:** `6 / 20 = 30%` answers a **within-subset** question; `6 / 100 = 6%` answers an **original-sample** question. Proportions need an explicit denominator (not physical units); never fudge rounding to force 100%.

## 2. Reproducible Python Workspaces & `uv` (S2)

**Opening a saved notebook ≠ reproducing it.** Always diagnose with 3 questions before changing chart code:
1. **Which Python is running?** (`sys.executable`, `sys.prefix != sys.base_prefix`)
2. **Which libraries can it use?** (`importlib.metadata.version("pandas")`)
3. **Where is it looking for files?** (`Path.cwd()`, relative paths via `pathlib.Path`)

### Isolation vs Declaration vs Locking
| Concept | Role | File / Folder | Share? |
| :--- | :--- | :--- | :---: |
| **Declaration** | Project metadata & declared dependencies | `pyproject.toml` | **Yes** |
| **Locking** | Exact resolved dependency tree (incl. transitive deps) | `uv.lock` | **Yes** |
| **Python Version** | Pins interpreter version | `.python-version` | **Yes** |
| **Isolation** | Local installed packages (NOT an OS container!) | `.venv/` | **NO — recreate!** |

### Essential `uv` & Kernel Commands
```bash
uv lock                      # Resolve pyproject.toml -> uv.lock
uv sync --locked             # Install exact lockfile into .venv (fails if lockfile stale)
uv run --locked python tools/check_environment.py
uv run --locked python -m ipykernel install --user --name ece-dataviz --display-name "Python (ECE DataViz)"
uv run --locked jupyter lab
```
- **Terminal vs Notebook mismatch:** Terminal calls `.venv/python` directly; Jupyter routes cells through the **selected kernel**. Both must point to the same `.venv` (`sys.executable`).
- **Portable paths:** Never hardcode `C:\Users\...`. Use `PROJECT_ROOT = Path.cwd().parent if Path.cwd().name == "notebooks" else Path.cwd()` and `DATA_DIR = PROJECT_ROOT / "data"`.
