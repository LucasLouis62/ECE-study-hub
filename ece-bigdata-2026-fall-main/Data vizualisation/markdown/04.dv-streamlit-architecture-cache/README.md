---
duration: 20 min
---

# Module 04: Streamlit Architecture, Clean `logic.py` & Caching

## 1. Brief vs Interactive App & Tool Selection
- **Brief:** Explains one fixed finding for one decision (static).
- **Interactive App:** Opens on the brief's claim, then lets readers ask follow-up questions within safe bounds. **Main risk:** reader over-interprets a tiny filtered subset (e.g., 12 orders).
- **3 Design Rules:** (1) Default view = brief's message; (2) Every filter answers a real reader question (never "because the column exists"); (3) Rigour follows the reader (fixed population, always show `n`, enforce minimum sample size).

| Tool | Best For | Trade-off |
| :--- | :--- | :--- |
| **Streamlit** | Fast pure-Python analysis apps & prototypes | Reruns full script; limited custom UI; 1 server session/user |
| **Dash (Plotly)** | Production dashboards with fine web/callback control | More boilerplate (callbacks/layout) |
| **Shiny for Python** | Reactive statistical apps | Reactive graph learning curve |
| **Power BI / Tableau** | Governed enterprise BI reporting | No-code/proprietary formulas; weak for custom Python analysis |

## 2. The Top-to-Bottom Rerun Model & Separation of Concerns
- Launch with **`uv run streamlit run app.py`** (starts web server on `localhost:8501`; `python app.py` produces no page).
- **`st.set_page_config(...)`** MUST be the **very first** Streamlit call (otherwise runtime error!).
- **Core Rule:** On **every user interaction**, Streamlit re-executes the entire script from line 1 to the bottom; widgets are pure function calls returning their current value.
- **Clean Architecture (`logic.py` vs `app.py`):** **No Streamlit inside `logic.py`; no analytics inside `app.py`.**
  - `load_orders()`, `filter_orders()` (pure — never mutates input DataFrame; empty filter list = "all"), `compute_kpis()` (returns `None` on empty/edge cases without crashing), `score_by_delay()`.

## 3. Caching & Storage Lifetimes (`@st.cache_data` vs `@st.cache_resource`)

```python
@st.cache_data
def get_orders():
    return logic.load_orders()
```

| Storage / Decorator | Lifetime & Scope | What to Put In It |
| :--- | :--- | :--- |
| **Local script variable** | Single rerun | Intermediate values recomputed per click |
| **`st.session_state`** | **Browser session** (private per user; wiped on page reload) | UI state, counters (`filters_version`), user choices |
| **`@st.cache_data`** | **Server process** (shared across ALL users; returns a **copy**) | Serialisable data: CSV loads, DataFrames, query results |
| **`@st.cache_resource`** | **Server process** (shared across ALL users; returns **same object**) | Unserialisable capacities: DB connections, API clients, ML models |

### Crucial Caching Traps
- **Keyed by function + arguments:** Cache only expensive fixed loading (`get_orders()`), NOT every filter combination (fast ms filter + thousands of filter combos would bloat server RAM!).
- **Shared across all users:** Great for public datasets (Olist), **dangerous for private user data**!
- **Blind to imported module edits:** Editing `logic.py` does NOT auto-invalidate `@st.cache_data` in `app.py` → press **`C` (Clear cache)**.
