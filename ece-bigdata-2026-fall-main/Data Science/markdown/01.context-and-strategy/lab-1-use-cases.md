---
sourcePdf: Lab/Class 1 - Use case and argumentation for data science.pdf
duration: 1 hour
---

# Lab 1 — Use Case & Argumentation for Data Science

Structured evaluation of 3 real-world enterprise cases across **Cost, Feasibility, Transparency, and Ethics**.

## 1. Banking & Credit Scoring → **Classical ML** *(+ optional GenAI explanation)*

- **Cost:** Classical ML is far cheaper to run continuously without per-token LLM costs.
- **Feasibility:** Well suited to historical financial tabular data and banking system integration.
- **Transparency:** Auditable decisions explained via income, debt level, repayment history, and employment status — mandatory to meet legal refusal explanation rules.
- **Ethics:** Must prevent discrimination (gender, nationality, age, socioeconomic status) and maintain human oversight on disputed cases.

## 2. E-Commerce Customer Assistant → **Generative AI (LLM + Product DB / RAG)**

- **Cost:** Higher per-interaction compute than rule-based bots, offset by automating large support volumes (mitigated via retrieval and smaller models).
- **Feasibility:** Strong multilingual natural language understanding, connected to a live product database for accurate price/stock/delivery info.
- **Transparency:** Disclose AI interaction, separate verified facts from recommendations, provide product links and human escalation.
- **Ethics:** Protect customer privacy, avoid manipulative dark patterns, keep human agents for complaints and refunds.

## 3. Industrial Predictive Maintenance → **Classical ML** *(+ selective GenAI summaries)*

- **Cost:** Classical ML efficiently processes massive continuous sensor streams; calling an LLM on every sensor reading would be prohibitively expensive.
- **Feasibility:** Proven for detecting vibration/temperature anomalies and predicting failures from historical telemetry.
- **Transparency:** Technicians must see exact sensor anomalies triggering an alert (LLMs risk hallucinating causes).
- **Ethics:** False alarms stop production; missed failures risk worker/public safety — human technicians retain final authority.
