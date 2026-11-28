---
duration: 20 min
---

# Module 03: Visual Analysis, Testing Claims & Data Briefs (Olist)

## 1. Framing the Context (Knaflic — *Storytelling with Data*)
A broad question ("Are customers happy?") cannot be plotted. Break it into **tractable sub-questions** with 3 properties: (1) **precise population**, (2) **numerical answer**, (3) **informs a decision**.
- **Who:** Audience & decision they must make.
- **What:** What they need to know or do.
- **How:** Data & medium that prove it.
- **Big Idea:** One complete sentence stating your **point of view + what is at stake**.
- **3-Minute Story:** Core narrative if you only had 3 minutes.

## 2. Auditing & Testing a Claim (Olist Late Deliveries)
Testing means trying to **falsify** your claim across 5 checks:
1. **Operational Population & Grain:** Delivered orders + known delivery date + review score + comparable full-flow period (`2017-01` to `2018-08`). Never join `order_items` into `orders` blindly — it duplicates multi-item orders and silently corrupts order-level averages!
   - **Calendar-day lateness:** Compare normalized dates (`delivered.dt.normalize() - estimated.dt.normalize()`), NOT raw timestamps — a parcel delivered at 15:00 on the promised day is **on time** (`gap_days == 0`), late iff `gap_days > 0`.
2. **Fair Comparison:** Show group **counts (`n`)** + distribution tails (`share of 1-star` and `share of 5-star`), not just averages.
3. **Gradient (`pd.cut`):** Rating stays flat (`> 4`) when early, dips on the promised day, and **drops sharply from day +1 of delay** → **threshold effect** (keeping the promise matters more than raw speed!).
4. **Segment Check (Simpson's Paradox):** An aggregate trend can vanish or reverse inside subgroups (classic 1973 UC Berkeley admissions: 44% men vs 35% women overall, reversed per department). Verify the late-vs-on-time gap holds across every Brazilian state with `n >= 1,000`.
5. **Alternative Explanations & Sensitivity:** Check confounders and calculation variants before concluding.

## 3. Turning an Exploration Chart into a Brief Figure (5 Gestures + Economist Grid)
1. **Claim Title** (`loc="left"`): *"Customer ratings drop from the first day of delay"* — NOT *"Mean rating by gap"*.
2. **Grey for Context, One Accent Color for the Message:** Neutral grey (`#BDBDBD`) for on-time bars, bold accent (`#C2410C`) for late bars.
3. **Direct Annotation (`ax.annotate`):** Point directly to the turning point.
4. **Decluttering:** Hide top/right spines (`ax.spines[side].set_visible(False)`), light horizontal grid behind bars (`ax.set_axisbelow(True)`), direct value labels (`ax.bar_label`).
5. **Source Caption (`fig.text`):** Source, population, period, and denominator `n`.

**The Economist's 3-Question Audit:** Is the chart (1) **Misleading**, (2) **Confusing**, or (3) **Failing to make a point**?
