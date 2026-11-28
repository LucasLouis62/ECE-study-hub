---
sourcePdf: Course/Data_Science_Chapter_2_How_Companies_Choose.pdf
duration: 1.5 hours
---

# Chapter 02 — How Companies Choose an AI Approach

## 1. Four Real-World Decision Criteria

Before selecting any AI architecture, companies apply **4 strategic filters**:

1. **ROI (Return on Investment):** Measurable net benefit exceeding cost before scaling up.
2. **Time-to-Market:** Deployment lead time under competitive pressure.
3. **Governance:** Quality, security, and regulatory compliance of available data.
4. **Skills:** Technical maturity of internal teams to build and operate the solution.

## 2. Hybrid Approaches: RAG and AI Agents

### RAG (Retrieval-Augmented Generation)
*(Ref.: Lewis et al., NeurIPS 2020)*

```text
User question ──► Document retrieval (knowledge base) ──► Generative LLM ──► Augmented grounded answer
```

The retrieval component searches an external knowledge base for relevant documents **before** the LLM generates the final response, drastically reducing hallucinations.

### AI Agents (Hybrid GenAI + Classical ML)
An **AI agent** combines an **LLM** (reasoning, natural language) with **classical predictive ML models** (scoring, calculation) to automate complex end-to-end tasks on shared cloud infrastructure.

## 3. Sector Case Studies

- **Banking / Insurance → Priority: Classical ML** — Credit scoring, fraud, compliance (explainability required by law).
- **Retail → Priority: Hybrid** — Recommendation and demand forecasting combining GenAI + classical ML.
- **Industry → Priority: Classical ML** — Predictive maintenance, quality control on continuous sensor data where reliability is critical.

*(Finance and healthcare lead enterprise AI adoption — McKinsey / PwC 2024–2025.)*

## 4. Build vs. Buy Decision Matrix

| Criterion | Off-the-Shelf Solution (**Buy**) | In-House Development (**Build**) |
| --- | --- | --- |
| **Upfront cost** | Low to moderate | High |
| **Implementation time** | Fast (**weeks**) | Long (**months to years**) |
| **Customization** | Limited | Full |
| **Vendor dependency** | High | Low |
| **Typical use case** | Standard need, limited budget | Strategic competitive advantage |

> **Rule of thumb:** The Build vs. Buy choice depends on the **strategic criticality** of the use case.

## 5. Chapter Review Quiz (Official Answers)

1. *Criterion measuring time/amount for net benefit to exceed cost?* → **ROI**
2. *Role of the retrieval component in RAG?* → **Search for relevant documents** in a knowledge base before LLM generation
3. *Why do banks favor classical ML for credit scoring?* → **Explainability required by law**
4. *Main advantage of Buy over Build?* → **Shorter implementation time** (weeks vs. months)
5. *An AI agent combining an LLM + predictive scoring model illustrates:* → **A hybrid generative + ML approach**
