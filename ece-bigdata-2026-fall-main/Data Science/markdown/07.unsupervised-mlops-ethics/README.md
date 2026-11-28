---
sourcePdf: Course/Data_Science_Chapter_7_Unsupervised_MLOps_and_Ethics.pdf
duration: 2 hours
---

# Chapter 07 — Unsupervised Learning, MLOps & AI Ethics

## 1. Unsupervised Learning: K-Means & PCA

### Clustering — K-Means Algorithm (4 Steps)
1. Choose **k** initial centroids randomly.
2. Assign each data point to the **nearest centroid**.
3. Recompute each centroid as the **mean center** of points in its cluster.
4. Repeat steps 2–3 until convergence (centroids stop moving).

*Use cases:* customer segmentation, discovering natural groupings without labels.

### Dimensionality Reduction — PCA (Principal Component Analysis)
- Finds orthogonal axes capturing maximum variance (**PC1** maximizes explained variance; **PC2** is orthogonal to PC1 and captures next highest variance).
- **Rule of thumb:** Retain enough principal components to explain **~90% of total variance**.

## 2. MLOps: From Notebook to Production Pipeline

```text
Training ──► Validation ──► Deployment (Serving) ──► Monitoring ──► Re-training ──┐
   ▲                                                                              │
   └──────────────────────────────────────────────────────────────────────────────┘
```

- **Model versioning:** **MLflow**, **DVC** (track experiments, parameters, metrics, artifacts).
- **Deployment:** REST APIs, **Docker** containers, **Kubernetes** orchestration.
- **Monitoring & Drift Detection:**
  - **Data Drift:** The distribution of **input features ($X$)** changes (new customer profiles/behaviors).
  - **Concept Drift:** The **relationship between features and target ($X \to y$)** changes (new business rules, economic shift).
  - Automated drift alerts trigger re-training before business impact.

## 3. Regulatory Framework: GDPR & European AI Act

### GDPR — 4 Key Data Principles
1. **Minimization:** Collect only strictly necessary data.
2. **Purpose limitation:** Use data only for its stated objective.
3. **Rights of access:** Consultation, rectification, erasure.
4. **Explainability:** Right to an explanation of automated decisions.

### EU AI Act — 4 Risk Levels *(gradual application since 2024)*

| Risk Level | Obligation | Examples |
| --- | --- | --- |
| **Unacceptable Risk** | **Prohibited** | Social scoring, cognitive manipulation |
| **High Risk** | **Strict obligations** (audit, documentation, human oversight) | **Credit scoring, HR recruitment, healthcare** |
| **Limited Risk** | Transparency obligation (disclose AI) | Chatbots, synthetic media |
| **Minimal Risk** | No specific obligation | Spam filters, video game AI |

## 4. Algorithmic Bias & Fairness Auditing

| Bias Type | Example | Mitigation |
| --- | --- | --- |
| **Selection bias** | Training data not representative of target population | Rebalancing, diversified collection |
| **Historical bias** | Past human discrimination reproduced by the model | Label audit, fairness constraints |
| **Measurement bias** | Imperfect proxy for the true target variable | Redesign variable definitions |
| **Aggregation bias** | One single model applied to heterogeneous subgroups | Subgroup-specific models or thresholds |

### Fairness Metrics & Tools
- **Demographic Parity:** The rate of **positive predictions** is equal across protected groups.
- **Equal Opportunity:** The **True Positive Rate (Recall)** is equal across protected groups.
- **Audit Tools:** **IBM AI Fairness 360**, **Fairlearn**, **Google What-If Tool**.

## 5. Chapter Review Quiz (Official Answers)

1. *What does a centroid represent in k-means?* → **The mean center of a cluster**
2. *What does PC1 maximize in PCA?* → **Explained variance**
3. *Difference between Data Drift and Concept Drift?* → **Concept drift changes the variable–target relationship** (Data drift changes input feature distributions)
4. *AI Act classification for credit scoring?* → **High risk**
5. *What does Demographic Parity require?* → **Equal rate of positive predictions across protected groups**
