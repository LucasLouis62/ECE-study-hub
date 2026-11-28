---
sourcePdf: Course/Data_Science_Chapter_1_Context_and_Strategic_Challenges.pdf
duration: 1.5 hours
---

# Chapter 01 — Context and Strategic Challenges

## 1. The AI Market Worldwide and in France

Key figures shaping the global race for artificial intelligence (2025):

- **$1.5T** — Global AI spending in 2025 *(Gartner, 2025)*
- **5%** — Europe's share of global AI investment (vs. **89%** for the United States) *(EY VC Barometer, 2025)*
- **€2.5B** — **France 2030** budget dedicated to the national AI strategy *(Ministry of the Economy, 2025)*
- **3,500** — Additional students trained in AI each year under France's **National AI Strategy (SNIA)** target

### The French AI Ecosystem
Built on three pillars: **Public research** (Inria, CNRS), **public funding** (Bpifrance, France 2030), and **AI unicorns / scale-ups**.

## 2. Why Data Science Remains Essential in the Age of Generative AI

Generative AI (LLMs) and classical Machine Learning serve **two complementary domains**:

| What Generative AI (LLMs) Does Well | What It Does NOT Do Well (Classical ML Territory) |
| --- | --- |
| Natural language and conversation | Structured prediction and scoring |
| Rapid prototyping via APIs | Large tabular datasets (ERP, CRM) |
| Content generation and summarization | Anomaly detection, forecasting, numerical optimization |

Enterprise structured data (**ERP, CRM, IoT, continuous sensors**) flows through Data Science pipelines to drive business decisions — the exact territory where classical ML still dominates.

## 3. Strategic Comparison: Generative AI vs. Classical ML

| Criterion | Generative AI (LLM) | Data Science / Classical ML |
| --- | --- | --- |
| **Cost** | High: heavy training, recurring per-token inference | Moderate, manageable in-house |
| **Feasibility** | Quick to prototype via API | Longer to build, full control |
| **Transparency** | Black box, hard to audit | Often interpretable (trees, regressions) |
| **Ethics** | Biases inherited from training corpora, hallucinations | Biases measurable on training data |
| **Regulation** | EU AI Act: risk varies by use case | Generally less exposed |
| **Use cases** | Generation, assistance, summarization | Scoring, forecasting, fraud detection |

> **Key Principle:** The right choice depends on the specific **use case** — not on any general superiority of GenAI over classical ML.

## 4. Strategic Case Studies (Group Discussion)

1. **Banking — Credit Scoring:** Assess borrower default risk within seconds from transactional data with a legal obligation to explain every refusal → **Classical ML** (interpretable, auditable, low inference cost; GenAI only optionally for customer-friendly explanation).
2. **E-commerce — 24/7 Customer Assistant:** Multilingual conversational guidance across thousands of catalog items → **Generative AI (LLM + RAG)** connected to live product database.
3. **Industry — Predictive Maintenance:** Anticipate machine failures from continuous vibration/temperature sensor streams → **Classical ML** (reliable, cheap on continuous sensor streams; GenAI selectively for alert summaries).
