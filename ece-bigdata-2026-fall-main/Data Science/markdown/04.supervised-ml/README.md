---
sourcePdf: Course/Data_Science_Chapter_4_Supervised_Machine_Learning.pdf
duration: 2 hours
---

# Chapter 04 — Supervised Machine Learning

## 1. Foundational Models: Linear & Logistic Regression

- **Linear Regression:** Predicts a **continuous numerical value** by minimizing the **Mean Squared Error (MSE)**.
- **Logistic Regression:** Predicts the **probability** of belonging to a binary class (`0` or `1`) via the **sigmoid function**, using a decision threshold (typically `0.5`).

## 2. Decision Trees & Ensemble Methods (Bagging vs. Boosting)

A **Decision Tree** tests feature conditions at each internal node and outputs predictions at the leaves (naturally interpretable).

| Paradigm | Example Models | How Trees Train | Final Prediction |
| --- | --- | --- | --- |
| **Bagging** | **Random Forest** | **Parallel & independent** trees trained on random bootstrap samples | Majority vote (classification) / Average (regression) |
| **Boosting** | **XGBoost**, **LightGBM**, Gradient Boosting | **Sequential** learning: each new tree specifically corrects the errors of previous trees | Weighted sum |

## 3. Evaluation Metrics & Confusion Matrix

| | Predicted `+` | Predicted `−` |
| --- | --- | --- |
| **Actual `+`** | **TP** (True Positive) | **FN** (False Negative — Type II error) |
| **Actual `−`** | **FP** (False Positive — Type I error) | **TN** (True Negative) |

| Metric | Formula | Interpretation |
| --- | --- | --- |
| **Precision** | `TP / (TP + FP)` | Reliability of positive predictions |
| **Recall** | `TP / (TP + FN)` | Share of actual positives correctly detected |
| **F1-score** | `2 · (P · R) / (P + R)` | Harmonic balance between Precision and Recall |
| **RMSE** | `√(Σ(y − ŷ)² / n)` | Average error magnitude in regression |
| **AUC-ROC** | Area under ROC curve (TPR vs. FPR) | Overall class discrimination ability |

> **High Recall + Low Precision** means few False Negatives (almost all positives caught), but **many False Positives**!

### Interpreting AUC-ROC
- **`0.5`** → Random classifier (diagonal)
- **`0.7 – 0.8`** → Acceptable
- **`0.8 – 0.9`** → Good
- **`> 0.9`** → Excellent

## 4. Overfitting & K-Fold Cross-Validation

- **Train / Test Split:** e.g., 80% training / 20% test.
- **K-Fold Cross-Validation (e.g., 5-Fold):** Splits data into 5 folds; each fold serves once as validation while the other 4 train; final score = average across all 5 runs. Gives a far more **robust performance estimate** less dependent on a single lucky/unlucky split (`train_test_split`, `cross_val_score`, `KFold`).

## 5. Chapter Review Quiz (Official Answers)

1. *What does linear regression minimize?* → **Mean Squared Error (MSE)**
2. *Key difference between Bagging and Boosting?* → **Boosting trains sequentially to correct prior errors** (Bagging trains independently in parallel)
3. *High recall + low precision means:* → **Few false negatives, many false positives**
4. *Purpose of cross-validation?* → **Estimate model performance more robustly**
5. *An AUC-ROC of 0.95 indicates:* → **An excellent model**
