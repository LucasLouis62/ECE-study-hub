---
duration: 20 min
---

# Module 05: Streamlit Filters, `session_state` Reset, KPIs & Safeguards

## 1. Matching Widgets to Data Types
| Reader Choice | Streamlit Widget | Key Rule |
| :--- | :--- | :--- |
| Range over ordered values | `st.select_slider` / `st.slider` | Always pass `value=(min, max)` pair for 2-handle range! |
| Multiple values among many | `st.multiselect` | Set `placeholder="All states"`; empty list = no filter |
| Single value among few | `st.radio` / `st.segmented_control` | Use reader-friendly labels + `help="..."` tooltips |
| Boolean toggle | `st.toggle` / `st.checkbox` | Clear yes/no wording |
| Typed threshold | `st.number_input` | Specify bounds (`min_value`, `step`) |

## 2. The Reset-Filters Pattern (`st.session_state` + Versioned Keys)
Because widgets remember their state by `key` across reruns, resetting all filters in one click works by incrementing a version counter in `st.session_state` inside an `on_click` callback (which runs **before** the rerun draws widgets):

```python
if "filters_version" not in st.session_state:
    st.session_state.filters_version = 0  # Guarded! Never assign unconditionally!

def reset_filters():
    st.session_state.filters_version += 1

v = st.session_state.filters_version
with st.sidebar:
    months = st.select_slider("Purchase months", options=MONTHS,
                              value=(MONTHS[0], MONTHS[-1]), key=f"months_{v}")
    st.button("Reset filters", on_click=reset_filters)
```

## 3. KPIs, Layout, Charts & Small-Sample Safeguards
- **KPIs (`st.columns` + `st.metric`):** Show meaningful deltas only (e.g., late vs on-time gap, NOT arbitrary targets).
- **Page Hierarchy (`st.tabs`):** `finding, explore, data = st.tabs(["The finding", "Explore", "Data"])` — **first tab opens on the brief's claim**; last tab shows the backing table (`st.dataframe(..., hide_index=True)`).
- **`st.pyplot(fig)` vs Native Charts (`st.bar_chart`, `st.line_chart`):**
  - **`st.pyplot(fig)`:** Static image, **total editorial control** (claim title, grey+accent, annotations) → use for the **key claim figure**.
  - **Native charts:** Built-in hover tooltips/zoom, limited styling → use for **quick exploration views**.
- **Small-Sample Guard (`st.warning` + `st.stop`):**
  ```python
  if len(selection) < MIN_ORDERS:
      st.warning(f"Only {len(selection)} orders match these filters: too few to compare.")
      st.stop()  # Halts script immediately — nothing below is drawn!
  ```
- **Statistical Justification for `MIN_ORDERS`:** Margin of error of a sample mean scales as `≈ 2 × std / sqrt(n)` — choose `MIN_ORDERS` based on acceptable uncertainty, not habit!
- **Dynamic Claim Safety:** If a filtered selection contradicts your static claim title, either compute the title dynamically from the selection or reserve claim titles for the default view.
