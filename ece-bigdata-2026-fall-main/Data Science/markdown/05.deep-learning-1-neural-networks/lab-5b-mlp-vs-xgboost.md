---
duration: 1 hour
---

# Lab 5b — Keras MLP (Base vs. Regularized) vs. Random Forest & XGBoost (`MLP.ipynb`)

Compiled from `Lab/MLP.ipynb`: Binary classification on the **Warsaw Apartments** dataset (`m2_price > median`) comparing deep learning vs. classical tree ensembles.

## Pipeline Setup (Avoiding Data Leakage!)

1. **Stratified Split:** 70% Train / 15% Validation / 15% Test (`stratify=y`).
2. **Preprocessing fitted ONLY on `X_train`:** `StandardScaler()` on numeric features (`construction_year`, `surface`, `floor`, `no_rooms`) + `OneHotEncoder(sparse_output=False)` on `district`.

## Models Compared

```python
# Regularized Keras MLP (64 -> Dropout 0.3 -> 32 -> Dropout 0.2 -> 16 -> 1) + EarlyStopping(patience=12)
early_stop = callbacks.EarlyStopping(monitor="val_loss", patience=12, restore_best_weights=True)
```

| Model | ROC-AUC | Key Takeaway |
| --- | --- | --- |
| **XGBoost (Classical ML)** | **0.9959** *(F1: 0.9600)* | Best overall on small tabular data with minimal tuning |
| **Random Forest (Classical ML)** | **0.9868** | Strong ensemble baseline |
| **MLP (Dropout + EarlyStopping)** | **0.9863** *(stopped ~epoch 88)* | Regularization clearly fixes overfitting vs. Base MLP |
| **MLP (Base, no regularization)** | **0.9769** | Slight overfitting on validation loss |

> **Core Lesson:** On small-to-medium **tabular datasets**, tree-based ensembles (**XGBoost / Random Forest**) typically match or outperform neural networks with less effort and better interpretability!
