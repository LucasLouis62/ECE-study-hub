import type { ChapterSummary } from '../../types';

export const DS_SUMMARIES_EN: ChapterSummary[] = [
  {
    chapterId: '01.context-and-strategy',
    chapterNumber: 1,
    title: 'Context & Strategic Challenges',
    tldr: 'Even in the era of Generative AI ($1.5T global spending in 2025), classical Data Science & Machine Learning remain indispensable for structured enterprise data (ERP, CRM, IoT, scoring, forecasting, fraud). Choosing between GenAI and Classical ML always depends on Cost, Feasibility, Transparency, Ethics, and Regulation.',
    keyTakeaways: [
      '2025 Market Benchmarks: $1.5T global AI spending (Gartner); Europe = 5% of global VC AI investment vs. 89% for the US (EY); €2.5B France 2030 AI budget; 3,500 additional AI students/year (SNIA).',
      'French AI ecosystem pillars: public research (Inria, CNRS), public funding (Bpifrance, France 2030), and AI unicorns.',
      'GenAI excels at natural language, rapid API prototyping, content generation & summarization — NOT structured tabular prediction, scoring, or continuous sensor anomaly detection.',
      'Classical ML dominates credit scoring (explainability required by law) and predictive maintenance (cheap, reliable on continuous sensor streams); GenAI shines in 24/7 multilingual customer assistants.',
    ],
    coreConcepts: [
      {
        heading: 'Generative AI vs. Classical ML',
        points: [
          'Cost: GenAI has heavy training + recurring per-token inference; Classical ML is moderate and manageable in-house.',
          'Transparency: GenAI is a black box prone to hallucinations; Classical ML (trees, regressions) is auditable and interpretable.',
          'Ethics: GenAI inherits biases from massive web corpora; Classical ML biases are measurable directly on structured training sets.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Generative AI (LLM) vs. Classical ML',
        headers: ['Criterion', 'Generative AI (LLM)', 'Classical ML / Data Science'],
        rows: [
          ['Cost', 'High (heavy training, per-token API)', 'Moderate, manageable in-house'],
          ['Feasibility', 'Fast API prototyping', 'Longer to build, full control'],
          ['Transparency', 'Black box, hard to audit', 'Interpretable (trees, regressions)'],
          ['Best Use Cases', 'Chatbots, generation, summarization', 'Credit scoring, forecasting, fraud, sensors'],
        ],
      },
    ],
    examTraps: [
      'Never argue that Generative AI is universally "better" than classical ML — on structured tabular scoring or continuous IoT sensors, classical ML beats LLMs on cost, accuracy, and auditability!',
      'Memorize the key 2025 market figures: $1.5T global spend, 5% Europe vs. 89% US, €2.5B France 2030, 3,500 SNIA students/year.',
    ],
  },
  {
    chapterId: '02.how-companies-choose',
    chapterNumber: 2,
    title: 'How Companies Choose (RAG, Agents, Build vs. Buy)',
    tldr: 'Companies filter AI projects through 4 criteria (ROI, Time-to-Market, Governance, Skills) and often adopt hybrid architectures (RAG & AI Agents combining LLMs with predictive ML) while deciding Build vs. Buy based on strategic criticality.',
    keyTakeaways: [
      '4 Real-World Decision Filters: ROI (net benefit > cost), Time-to-Market (speed under competitive pressure), Governance (quality/security/compliance), Skills (team maturity).',
      'RAG (Retrieval-Augmented Generation, Lewis et al. NeurIPS 2020): User Question → Document Retrieval from knowledge base → Generative LLM → Grounded Answer.',
      'AI Agents combine an LLM (language/reasoning) + classical predictive ML models (scoring/calculation) — e.g., Healthcare Lab 2: ML detects & scores → GenAI explains → Doctor decides!',
      'Sector priorities: Banking/Insurance & Industry prioritize Classical ML (regulation/reliability); Retail prioritizes Hybrid (recommendations + demand forecasting).',
      'Build vs. Buy: Buy = low upfront cost, fast (weeks), limited customization, high vendor lock-in; Build = high upfront cost, slow (months–years), full customization & IP for strategic competitive advantage.',
    ],
    coreConcepts: [
      {
        heading: 'Hybrid Healthcare Pattern (Lab 2)',
        points: [
          'Input: Vitals (HR, BP, SpO₂, temp), blood tests, history, wearables.',
          'Classical ML: Detects abnormal patterns and outputs explainable low/medium/high risk score.',
          'GenAI: Summarizes case for the doctor and drafts patient-friendly explanations — NEVER diagnoses or prescribes!',
          'Human-in-the-Loop: Doctor owns the final clinical decision.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Off-the-Shelf (Buy) vs. In-House (Build)',
        headers: ['Criterion', 'Buy (Off-the-Shelf)', 'Build (In-House)'],
        rows: [
          ['Upfront Cost', 'Low to moderate', 'High'],
          ['Implementation Time', 'Fast (weeks)', 'Long (months to years)'],
          ['Customization', 'Limited', 'Full'],
          ['Vendor Dependency', 'High', 'Low'],
          ['Best For', 'Standard need, tight budget', 'Strategic competitive advantage'],
        ],
      },
    ],
    examTraps: [
      'RAG quiz trap: The retrieval component does NOT generate text or train the model — it **searches for relevant documents** in a knowledge base BEFORE the LLM generates.',
      'An AI Agent combining an LLM + a predictive scoring model is a **Hybrid generative + ML approach** (not pure RAG!).',
    ],
  },
  {
    chapterId: '03.data-science-fundamentals',
    chapterNumber: 3,
    title: 'Data Science Fundamentals & Feature Engineering',
    tldr: 'Data Science projects follow the iterative 6-phase CRISP-DM lifecycle starting with Business Understanding. Because "Garbage In, Garbage Out", rigorous cleaning (IQR/winsorization, SMOTE), Exploratory Data Analysis (EDA), and leak-free Feature Engineering (One-Hot vs. Label vs. Target Encoding) determine model success.',
    keyTakeaways: [
      'CRISP-DM 6 iterative phases: (1) Business Understanding → (2) Data Understanding → (3) Data Preparation → (4) Modeling → (5) Evaluation → (6) Deployment.',
      '6 Data Types: Continuous numerical, Discrete numerical, Nominal categorical (no order), Ordinal categorical (natural order), Text/unstructured, Temporal.',
      'Data Quality remedies: Missing (impute/drop), Outliers (IQR / z-score + **winsorization** or justified removal), Duplicates (unique key), Formats (standardize), Imbalanced classes (over/undersampling, **SMOTE**).',
      'Descriptive stats (`df.describe()`): **Median** is most robust to extreme outliers (Mean is sensitive); Mode for categoricals; IQR (`Q3 - Q1`) detects outliers; Skewness guides log/Box-Cox transforms.',
      'Chart choice: Histogram (1 num distribution), Box plot (spread/outliers), **Scatter plot** (2 num correlation), Bar chart (1 categorical), Correlation heatmap (multi-num), Time series (num + time).',
      'Encoding: One-Hot (no order, dimensional explosion), Label (compact, artificial order), Target Encoding (captures target relation, **DATA LEAKAGE risk** → fit on train split ONLY!).',
    ],
    coreConcepts: [
      {
        heading: 'Feature Engineering & Preventing Data Leakage',
        points: [
          'Selection: correlation filtering, feature importance.',
          'Transformation: normalization (Min-Max), standardization (z-score), log/Box-Cox for skewed distributions.',
          'CRITICAL: Always split Train/Test FIRST, then fit TargetEncoder / StandardScaler / imputer ONLY on X_train (`fit_transform(X_train)` → `transform(X_test)`).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Categorical Encoding Methods',
        headers: ['Method', 'Principle', 'Advantage', 'Limitation'],
        rows: [
          ['One-Hot Encoding', '1 binary column per category', 'No artificial order', 'Dimensional explosion'],
          ['Label Encoding', 'Category → integer (0, 1, 2...)', 'Compact', 'Introduces artificial order'],
          ['Target Encoding', 'Category → mean of target y', 'Captures target relationship', 'Risk of data leakage (fit on train only!)'],
        ],
      },
    ],
    examTraps: [
      'Data Leakage trap: Computing Target Encoding (or scaling/imputation) on the FULL dataset before splitting leaks test labels into training!',
      'Median vs. Mean: Always choose **Median** as the central tendency measure most robust to extreme outliers.',
      'First phase of CRISP-DM is ALWAYS **Business Understanding** (never Data Preparation or Modeling).',
    ],
  },
  {
    chapterId: '04.supervised-ml',
    chapterNumber: 4,
    title: 'Supervised ML, Metrics & DALEX Explainability',
    tldr: 'Supervised ML spans interpretable baselines (Linear/Logistic Regression, Decision Trees) and high-performance ensembles (Bagging/Random Forest vs. Boosting/XGBoost). Evaluate rigorously with Confusion Matrix metrics, AUC-ROC, and K-Fold Cross-Validation, and audit models globally & locally with DALEX XAI.',
    keyTakeaways: [
      'Linear Regression predicts continuous values by minimizing **MSE**; Logistic Regression predicts binary probabilities via the **sigmoid** function (threshold 0.5).',
      'Bagging (**Random Forest**): trains independent trees **in parallel** on random samples (majority vote / average). Boosting (**XGBoost, LightGBM**): trains trees **sequentially**, each correcting the previous tree\'s errors.',
      'Metrics: Precision = `TP/(TP+FP)`, Recall = `TP/(TP+FN)`, F1 = `2·P·R/(P+R)`, RMSE = `√(Σ(y−ŷ)²/n)`, AUC-ROC (`0.5` random, `0.7–0.8` acceptable, `0.8–0.9` good, `>0.9` excellent).',
      'High Recall + Low Precision = few False Negatives (almost all positives caught), but **many False Positives**.',
      'K-Fold Cross-Validation averages performance across K splits for a robust generalization estimate.',
      'DALEX XAI (Lab 4): **Global** = `model_performance()`, `model_parts()` (permutation importance), `model_profile()` (PDP); **Local** = `predict_parts(type="break_down")` (itemised receipt), `predict_profile()` (Ceteris Paribus "What if?").',
    ],
    coreConcepts: [
      {
        heading: 'DALEX Explainability Key Lesson (Lab 4 Warsaw Apartments)',
        points: [
          'Permutation importance (`model_parts`) shuffles one column at a time: bigger error jump = more important (`district` +718, `surface` +333, `floor` +210).',
          'Blind spot discovery: Linear Regression showed `construction_year` as flat/useless, yet real prices are **U-shaped** (1920–1940 & 2000+ are expensive, 1960–1980 cheaper). A straight line cannot fit a U-shape!',
          'Golden rule of XAI: An explanation describes **what the model learned, NOT necessarily reality**.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'DALEX Global vs. Local Methods',
        headers: ['Method', 'Scope', 'Question Answered'],
        rows: [
          ['model_performance()', 'Global', 'Is the model reliable overall? (MAE, RMSE, R²)'],
          ['model_parts()', 'Global', 'Which features matter most overall? (Permutation importance)'],
          ['model_profile()', 'Global', 'How does changing a feature affect predictions on average? (PDP)'],
          ['predict_parts(break_down)', 'Local', 'Why THIS prediction for THIS client? (Itemised receipt)'],
          ['predict_profile()', 'Local', 'What if we change 1 feature for THIS client? (Ceteris Paribus)'],
        ],
      },
    ],
    examTraps: [
      'Bagging vs. Boosting: Bagging = parallel independent trees (reduces variance); Boosting = sequential error-correcting trees (reduces bias).',
      'Type I vs. Type II errors: **FP** = Type I error (hurts Precision); **FN** = Type II error (hurts Recall).',
      'DALEX trap: `model_parts()` is GLOBAL (whole model); `predict_parts()` is LOCAL (one specific client prediction).',
    ],
  },
  {
    chapterId: '05.deep-learning-1-neural-networks',
    chapterNumber: 5,
    title: 'Deep Learning I: Neural Networks & MLP',
    tldr: 'An artificial neuron computes `f(Σ w·x + b)`, where non-linear activation functions (especially ReLU in hidden layers and Softmax/Sigmoid at output) let MLPs learn curved decision boundaries. Networks train via Forward Pass + Backpropagation (chain rule) with Adam, fight overfitting via Dropout/Early Stopping, and are built in Keras or PyTorch (interoperable via ONNX).',
    keyTakeaways: [
      'Without a non-linear activation function, stacking hidden layers collapses into a single linear regression (cannot separate non-linear data like `make_moons`!).',
      'Activations: **ReLU** (`max(0, x)`) dominates hidden layers (fast + avoids vanishing gradient); **Sigmoid** `(0,1)` for binary output; **Softmax** (sums to 1) for multi-class output; **Tanh** `(-1,1)`.',
      'Backpropagation propagates the **gradient of the loss ($\\partial L / \\partial w$)** backward via the chain rule to update weights.',
      'Optimizers: SGD → Momentum (smooths oscillations) → RMSprop (per-param learning rate) → **Adam** (combines Momentum + RMSprop — default choice). Loss: **MSE** (regression) vs. **Cross-Entropy** (classification).',
      'Regularization (when train loss falls but val loss rises): **Dropout** (randomly deactivates neurons), **L1/L2** (penalizes large weights), **BatchNorm** (stabilizes activations), **Early Stopping** (stops when val loss stops improving).',
      'Parameter count formula per Dense layer: `in_features × out_features + out_features (biases)` — e.g., MLP `2 → 16 → 16 → 1` = `(2×16+16)+(16×16+16)+(16×1+1) = 48 + 272 + 17 = 337`!',
    ],
    coreConcepts: [
      {
        heading: 'Keras vs. PyTorch & Tabular Reality Check (Lab 5b)',
        points: [
          'Keras/TensorFlow: declarative high-level API, accessible, industry production (TF Serving, TFLite).',
          'PyTorch: imperative Pythonic API, dominant in academic research & prototyping (TorchServe). Interoperable via **ONNX**.',
          'Lab 5b (Warsaw apartments): Base MLP (AUC 0.9769) < Regularized MLP Dropout+EarlyStopping (AUC 0.9863) ≈ Random Forest (0.9868) < **XGBoost (0.9959)** — tree ensembles still dominate small tabular datasets!',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Optimizers & Regularization Quick Reference',
        headers: ['Technique', 'Category', 'Mechanism'],
        rows: [
          ['Adam', 'Optimizer', 'Combines Momentum + adaptive per-parameter learning rate (RMSprop)'],
          ['Dropout', 'Regularization', 'Randomly turns off a fraction of neurons each step'],
          ['BatchNorm', 'Regularization', 'Normalizes layer activations to stabilize & speed training'],
          ['Early Stopping', 'Regularization', 'Halts training once validation loss stops improving'],
        ],
      },
    ],
    examTraps: [
      'Parameter count exam calculation (Lab 5a): ALWAYS include the **bias term** (+1 per output neuron)! For `(2, 16) → (16, 16) → (16, 1)`: `(32+16) + (256+16) + (16+1) = 337`, NOT `304`!',
      'Bigger MLP ≠ better accuracy: `(2,)` underfits, `(64, 64)` can overfit noise on small datasets.',
    ],
  },
  {
    chapterId: '06.deep-learning-2-architectures',
    chapterNumber: 6,
    title: 'Deep Learning II: CNN, LSTM, Transformers',
    tldr: 'Specialized deep architectures match specific modalities: CNNs (Convolution + Pooling) for images, LSTMs/GRUs (3 gates solving vanishing gradients) for sequences, and Transformers (parallel Self-Attention — BERT encoder, GPT decoder) for language. Transfer Learning freezes pre-trained layers so small datasets achieve high accuracy.',
    keyTakeaways: [
      'CNN (Computer Vision): **Convolution** extracts local spatial feature maps → **Pooling** reduces dimensionality & adds translation robustness → **Fully Connected** outputs probabilities.',
      'RNNs pass hidden state $h_t$ sequentially but suffer from **vanishing gradients** on long sequences → **LSTM** solves this with **3 gates**: **Forget gate** (erase), **Input gate** (add), **Output gate** (pass on).',
      'Transformers (*Vaswani et al., "Attention Is All You Need", 2017*): **Self-Attention** weights every token against all others **in parallel** (no recurrence!). **BERT** = Encoder-only; **GPT** = Decoder-only.',
      'Transfer Learning: take a pre-trained model (ResNet, EfficientNet, MobileNet, BERT), **freeze early layers** (generic representations), and retrain only the **final trainable head** with little data & compute.',
      'Deep Learning vs. Classical ML: DL needs large data + GPU/TPU, learns features automatically, excels on **images/text/audio/sequences**; Classical ML works on small tabular data on CPU with better interpretability.',
    ],
    coreConcepts: [
      {
        heading: 'Architecture-to-Modality Mapping',
        points: [
          'Structured tabular data → Classical ML (XGBoost / Random Forest).',
          'Images / Computer Vision → CNN (ResNet, MobileNet, EfficientNet) + Transfer Learning.',
          'Sequential data / Time Series / Audio → RNN / LSTM / GRU (or Transformers).',
          'NLP & Generative AI → Transformers (BERT for understanding/classification, GPT for generation).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Classical ML vs. Deep Learning',
        headers: ['Criterion', 'Classical ML', 'Deep Learning'],
        rows: [
          ['Data Volume', 'Works with small datasets', 'Needs large volumes (or Transfer Learning)'],
          ['Compute', 'Low–moderate (CPU)', 'High (GPU / TPU)'],
          ['Feature Engineering', 'Manual (domain expert)', 'Automatic representation learning'],
          ['Interpretability', 'Often interpretable', 'Black box (requires XAI)'],
          ['Best Modalities', 'Structured tabular data', 'Images, text, audio, sequences'],
        ],
      },
    ],
    examTraps: [
      'BERT vs. GPT: **BERT** is **Encoder-only** (understands text); **GPT** is **Decoder-only** (generates text).',
      'Transformer vs. RNN key advantage: Self-Attention processes all tokens **in parallel**, eliminating the sequential recurrence bottleneck.',
      'Transfer Learning rule: **Freeze** the early pre-trained layers (they detect generic edges/language patterns) and train only the new final head!',
    ],
  },
  {
    chapterId: '07.unsupervised-mlops-ethics',
    chapterNumber: 7,
    title: 'Unsupervised Learning, MLOps, GDPR & AI Act',
    tldr: 'Unsupervised learning uncovers structure without labels via K-Means clustering and PCA dimensionality reduction. Production models live in a continuous MLOps loop detecting Data Drift and Concept Drift, governed by GDPR, the EU AI Act (4 risk tiers), and Fairness auditing (Demographic Parity vs. Equal Opportunity).',
    keyTakeaways: [
      'K-Means (4 steps): (1) Init k random centroids → (2) Assign each point to nearest centroid → (3) Recompute centroid as **cluster mean** → (4) Repeat until convergence.',
      'PCA: finds orthogonal principal components where **PC1 maximizes explained variance**; keep enough components to capture **~90% of total variance**.',
      'MLOps continuous loop: Training → Validation → Serving (REST API / Docker / K8s) → Monitoring → Re-training. Experiment/artifact versioning: **MLflow, DVC**.',
      '**Data Drift** = input feature distribution ($X$) changes; **Concept Drift** = relationship between inputs and target ($X \\to y$) changes!',
      'GDPR 4 principles: Minimization, Purpose limitation, Right of access/rectification/erasure, **Explainability** of automated decisions.',
      'EU AI Act 4 risk levels: **Unacceptable** (banned: social scoring), **High Risk** (strict audit + human oversight: **credit scoring, HR recruitment, healthcare**), **Limited Risk** (transparency: chatbots), **Minimal Risk** (no obligation).',
      '4 Bias types: Selection, Historical, Measurement, Aggregation. Fairness: **Demographic Parity** (equal positive prediction rate across groups) vs. **Equal Opportunity** (equal True Positive Rate / Recall across groups). Tools: **Fairlearn, IBM AI Fairness 360, What-If Tool**.',
    ],
    coreConcepts: [
      {
        heading: 'Algorithmic Bias & Fairness Metrics',
        points: [
          'Selection bias → non-representative sample (fix: rebalancing, diversified collection).',
          'Historical bias → past discrimination baked into labels (fix: label audit, fairness constraints).',
          'Measurement bias → flawed proxy variable (fix: revise variable definition).',
          'Aggregation bias → one model across heterogeneous subgroups (fix: group-specific models/thresholds).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'EU AI Act Risk Levels',
        headers: ['Risk Level', 'Legal Regime', 'Examples'],
        rows: [
          ['Unacceptable', 'Prohibited', 'Social scoring, manipulation'],
          ['High Risk', 'Strict audit, docs & human oversight', 'Credit scoring, HR recruitment, healthcare'],
          ['Limited Risk', 'Transparency disclosure', 'Chatbots, synthetic content'],
          ['Minimal Risk', 'No specific obligation', 'Spam filters, games'],
        ],
      },
    ],
    examTraps: [
      'Data Drift vs. Concept Drift: Input distribution shifts = **Data Drift**; the true rule mapping $X \\to y$ shifts = **Concept Drift**!',
      'Demographic Parity vs. Equal Opportunity: Demographic Parity equalizes **positive prediction rate**; Equal Opportunity equalizes **True Positive Rate (Recall)** across protected groups.',
      'Credit scoring & recruitment are **High Risk** under the EU AI Act (NOT Unacceptable — social scoring is Unacceptable!).',
    ],
  },
];
