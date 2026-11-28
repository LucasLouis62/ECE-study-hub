---
sourcePdf: Lab/DALEX_Practical_Work_EN_LOUISLucas.pdf
duration: 1.5 hours
---

# Lab 4 — Model Explainability (XAI) with DALEX

**Case Study:** Warsaw Real Estate Agency — predicting apartment price per m² (`m2_price` in złoty) using a `LinearRegression` pipeline (`OneHotEncoder` on `district` + `surface`, `floor`, `no_rooms`, `construction_year`).

## The 5 DALEX Explainability Tools (Global vs. Local)

| Question | DALEX Method | Scope | What It Shows |
| --- | --- | --- | --- |
| Is the model reliable? | `explainer.model_performance()` | Global | Average prediction error (MAE ≈ **263 zł/m²** vs. mean **3,512 zł/m²** ≈ 7%) |
| Which features matter most? | `explainer.model_parts()` | **Global** | Permutation importance — shuffles 1 feature at a time and measures error drop (`district` +718, `surface` +333, `floor` +210; `no_rooms` & `construction_year` ≈ 0) |
| How does a feature move price on average? | `explainer.model_profile()` | **Global** | Partial Dependence Profile (PDP) — larger surface & higher floor lower price/m²; Srodmiescie (~5,100) highest vs. Praga/Ursynow (~3,000) |
| Why THIS price for THIS apartment? | `explainer.predict_parts(client, type="break_down")` | **Local** | "Itemised receipt" from intercept → feature contributions (`+1,602` district, `−470` surface) → final prediction (`4,820` vs. actual `4,644`) |
| What if we change 1 feature? | `explainer.predict_profile(client)` | **Local** | Ceteris Paribus ("What-if") curve — moving from 3rd to 10th floor lowers price by ~700 zł/m² (~100/floor) |

## Key Discovery: Model Blind Spot (Model ≠ Reality!)

- In `model_parts()` and `model_profile()`, **`construction_year` appears flat / useless**.
- Yet grouping actual prices by decade reveals a **U-shaped relationship**: historic pre-war apartments (**1920–1940**) and modern builds (**2000+**) are much more expensive than **1960s–1980s** apartments!
- **Why?** A linear regression can only draw straight lines — it **cannot capture non-linear U-shaped patterns**, so its flat line averages out the two expensive ends!
- **Takeaway:** Explainability describes **what the model learned, NOT necessarily reality** — revealing when to upgrade to a non-linear model (Random Forest / XGBoost).

```python
import dalex as dx
explicateur = dx.Explainer(modele, X_test, y_test, label="Linear regression")
explicateur.model_performance()                    # MAE, RMSE, R2
explicateur.model_parts().plot()                   # Global permutation importance
explicateur.model_profile(variables=["surface"]).plot()   # Global PDP
explicateur.predict_parts(client, type="break_down").plot() # Local Break Down
explicateur.predict_profile(client).plot()         # Local Ceteris Paribus
```
