import type { MCQQuestion } from '../../types';

export const DV_MCQS: MCQQuestion[] = [
  // ==================== MODULE 01: FOUNDATIONS & REPRODUCIBLE ENVIRONMENTS ====================
  {
    id: 'dv-mcq-01',
    chapterId: '01.dv-foundations-environments',
    chapterNumber: 1,
    topic: 'Reproducible Handover',
    difficulty: 'medium',
    question:
      'A teammate zips and sends you their `.venv/` folder so you can run their notebook. Why is this the WRONG way to share a Python project, and what should you ask for instead?',
    options: [
      'A local `.venv/` is machine/path-specific and not portable — ask for `pyproject.toml`, `uv.lock`, and `.python-version`, then recreate `.venv/` locally with `uv sync --locked`',
      'A `.venv/` only contains Jupyter notebooks — ask for `requirements.txt` and Docker instead',
      '`.venv/` is actually the best way to share because it freezes the entire operating system',
      'Ask only for the `.ipynb` file because saved cell outputs guarantee reproducibility',
    ],
    correctIndex: 0,
    explanation:
      'Virtual environments are recreated, never moved across computers. Share pyproject.toml (declarations), uv.lock (exact resolved dependency tree), and .python-version, then rebuild cleanly with `uv sync --locked`.',
  },
  {
    id: 'dv-mcq-02',
    chapterId: '01.dv-foundations-environments',
    chapterNumber: 1,
    topic: 'Terminal vs Notebook Kernel Mismatch',
    difficulty: 'hard',
    question:
      '`import pandas` works in your terminal when you run `uv run --locked python`, but raises `ModuleNotFoundError: No module named \'pandas\'` inside a JupyterLab cell. What is the FIRST diagnostic step?',
    code: `import sys
print("Executable:", sys.executable)
print("In venv:", sys.prefix != sys.base_prefix)`,
    options: [
      'Compare `sys.executable` in the notebook against the terminal — the notebook is almost certainly attached to a different kernel/interpreter, so select or register the project `.venv` kernel and restart it',
      'Run `!pip install pandas` inside the first notebook cell repeatedly until it works',
      'Rewrite the chart code using pure Python lists instead of pandas',
      'Delete `uv.lock` and run `uv lock` again',
    ],
    correctIndex: 0,
    explanation:
      'Terminal commands call the interpreter directly, whereas Jupyter routes cells through a selected kernel. Installing packages blindly without checking `sys.executable` fails to fix a kernel mismatch.',
  },
  {
    id: 'dv-mcq-03',
    chapterId: '01.dv-foundations-environments',
    chapterNumber: 1,
    topic: 'uv lock vs uv sync --locked',
    difficulty: 'medium',
    question: 'What is the exact purpose of the `--locked` flag in `uv sync --locked`?',
    options: [
      'Installs strictly from `uv.lock` and fails instead of silently updating the lockfile if `pyproject.toml` and `uv.lock` are out of sync',
      'Locks the `.venv/` folder as read-only at the OS level',
      'Freezes the operating system libraries inside a Docker container',
      'Prevents JupyterLab from writing cell outputs to `.ipynb` files',
    ],
    correctIndex: 0,
    explanation:
      '`uv lock` resolves dependencies into `uv.lock`; `uv sync --locked` ensures deterministic rebuilds by refusing to silently re-resolve a newer package set.',
  },
  {
    id: 'dv-mcq-04',
    chapterId: '01.dv-foundations-environments',
    chapterNumber: 1,
    topic: 'Virtual Env vs Container',
    difficulty: 'medium',
    question: 'Which statement about Python virtual environments (`.venv`) and lockfiles (`uv.lock`) is TRUE?',
    options: [
      'A virtual environment isolates Python packages per project, but it is NOT a container — it does NOT capture the operating system, and `uv.lock` improves reproducibility without guaranteeing OS-level identity',
      'A virtual environment captures the entire Linux/Windows kernel like Docker',
      '`pyproject.toml` automatically records every indirect (transitive) dependency version without a lockfile',
      'Seeing a saved chart inside an `.ipynb` file proves the current environment can regenerate it',
    ],
    correctIndex: 0,
    explanation:
      'Isolation (`.venv`), declaration (`pyproject.toml`), and locking (`uv.lock`) are three distinct jobs — and none of them captures the underlying OS.',
  },
  {
    id: 'dv-mcq-05',
    chapterId: '01.dv-foundations-environments',
    chapterNumber: 1,
    topic: 'Denominators & Subsets',
    difficulty: 'medium',
    question:
      'From a 100-row dataset, you filter to a 20-row subset where 6 records meet a condition. What is the difference between `6 / 20 = 30%` and `6 / 100 = 6%`?',
    options: [
      '`6 / 20` answers a within-subset question; `6 / 100` answers an original-sample question — the numerator is identical, but changing the denominator changes the question',
      'Only `6 / 100` is mathematically valid; subset proportions should never be computed',
      'Both proportions carry the physical unit of the measured column (e.g., cm)',
      'You should round intermediate proportions to force displayed totals to equal exactly 100%',
    ],
    correctIndex: 0,
    explanation:
      'Proportions have no physical unit — they require an explicit denominator. Never fudge rounding merely to force a sum to 100%.',
  },
  {
    id: 'dv-mcq-06',
    chapterId: '01.dv-foundations-environments',
    chapterNumber: 1,
    topic: 'Portable Paths',
    difficulty: 'medium',
    question: 'Why do the course notebooks compute `PROJECT_ROOT` using `Path.cwd()` instead of hardcoding `C:\\Users\\alice\\project\\data`?',
    code: `PROJECT_ROOT = Path.cwd().parent if Path.cwd().name == "notebooks" else Path.cwd()
DATA_DIR = (PROJECT_ROOT / "data").resolve()`,
    options: [
      'So the notebook locates `data/` and `outputs/` portably across any teammate\'s machine and OS whether launched from the project root or from `notebooks/`',
      'Because `pandas.read_csv()` forbids absolute paths on Windows',
      'Because `Path.cwd()` automatically downloads missing CSV files from GitHub',
      'Because hardcoded paths cause `uv sync --locked` to fail',
    ],
    correctIndex: 0,
    explanation:
      'Relative paths anchored via `pathlib.Path` eliminate machine-specific paths that break when shared across Windows, macOS, and Linux/WSL.',
  },

  // ==================== MODULE 02: CHARTS, DISTRIBUTIONS & REDESIGN ====================
  {
    id: 'dv-mcq-07',
    chapterId: '02.dv-charts-distributions-redesign',
    chapterNumber: 2,
    topic: 'Sorting Values Without Labels (Classic Bug)',
    difficulty: 'hard',
    question: 'Spot the critical bug in Snippet B compared to Snippet A:',
    code: `# Snippet A
ordered = selected_counts.sort_values()
ax.barh(ordered.index, ordered.to_numpy())

# Snippet B
ax.barh(selected_counts.index, np.sort(selected_counts.to_numpy()))`,
    options: [
      'Snippet B sorts the numeric values while keeping `selected_counts.index` in its ORIGINAL unsorted order — silently assigning the wrong numbers to the wrong category labels!',
      'Snippet B raises a TypeError because `ax.barh` does not accept NumPy arrays',
      'Snippet A sorts alphabetically by species name instead of by value',
      'Both snippets produce the exact same chart',
    ],
    correctIndex: 0,
    explanation:
      'Category order is part of the message: NEVER sort values independently of their labels! Always sort the pandas Series (`sort_values()`) so index labels and values move together.',
  },
  {
    id: 'dv-mcq-08',
    chapterId: '02.dv-charts-distributions-redesign',
    chapterNumber: 2,
    topic: 'Cropped Y-Axis Redesign (Iris Audit)',
    difficulty: 'hard',
    question:
      'A draft bar chart sets `ax.set_ylim(4.8, 6.8)` for mean sepal lengths (setosa 5.01 cm, versicolor 5.94 cm, virginica 6.59 cm) and claims "Virginica is four times bigger". Which critique identifies ALL core flaws?',
    options: [
      'Cropped baseline exaggerates a true ~1.3× ratio into looking 4× taller; "bigger" is vague (hides metric & unit); group means hide within-species variance/overlap; and the 150-record snapshot cannot be generalized to all flowers in nature',
      'Only the title is wrong — keeping `ylim=(4.8, 6.8)` on magnitude bars is fine once the title says 1.3×',
      'The bug is using `groupby().mean()` instead of `value_counts()`',
      'Bar charts can never display mean lengths; only pie charts can',
    ],
    correctIndex: 0,
    explanation:
      'Magnitude bars encode values via length and MUST start at zero (`ylim=(0, ...)`). Compute ratios from the underlying numbers (`6.59 / 5.01 ≈ 1.32`), state variable + unit + sample size, and note that means hide dispersion.',
  },
  {
    id: 'dv-mcq-09',
    chapterId: '02.dv-charts-distributions-redesign',
    chapterNumber: 2,
    topic: 'Boxplot Interpretation & Limitations',
    difficulty: 'hard',
    question: 'Which statement about reading a standard boxplot is 100% ACCURATE?',
    options: [
      'The box spans Q1 to Q3 (middle 50%, width = IQR), whiskers extend to the most extreme observations within `1.5 × IQR` (NOT confidence intervals), isolated dots should be investigated rather than deleted, and boxplots hide sample size `n` and multimodality',
      'The whiskers represent a 95% confidence interval around the mean, and isolated points are corrupted errors that must be dropped before analysis',
      'The box always contains 95% of the data, and the center line is always the arithmetic mean',
      'A boxplot reveals every peak in a bimodal distribution better than a histogram',
    ],
    correctIndex: 0,
    explanation:
      'Key S3 boxplot rules: center line = median, box = Q1–Q3 (IQR), whiskers = furthest points inside 1.5 × IQR (NOT CIs!), isolated points = investigate (don\'t blindly delete), and pair with histograms because boxplots hide `n` and multiple peaks.',
  },
  {
    id: 'dv-mcq-10',
    chapterId: '02.dv-charts-distributions-redesign',
    chapterNumber: 2,
    topic: 'ax.bar vs ax.hist',
    difficulty: 'medium',
    question: 'How does the workflow of `ax.bar` differ from `ax.hist`, and what happens when you change `bins=8` to `bins=24` in `ax.hist`?',
    options: [
      'With `ax.bar` you compute the summary first; with `ax.hist` Matplotlib bins and counts raw individual rows — changing `bins` alters visual grouping (not the data), while `counts.sum()` still equals `len(values)`',
      'Both `ax.bar` and `ax.hist` require calling `groupby().mean()` first',
      'Increasing `bins` from 8 to 24 deletes outliers and lowers `counts.sum()`',
      '`ax.hist` automatically drops duplicate values before counting',
    ],
    correctIndex: 0,
    explanation:
      'With `ax.bar` you calculate first; with `ax.hist` the method counts individual measurements into bins (`counts.sum() == len(values)`). Binning changes how clearly shape/peaks appear, never the underlying values.',
  },
  {
    id: 'dv-mcq-11',
    chapterId: '02.dv-charts-distributions-redesign',
    chapterNumber: 2,
    topic: 'Same ax.bar, Four Analyses',
    difficulty: 'medium',
    question:
      'You switch an Iris bar chart from `iris["species"].value_counts()` to `iris.groupby("species")["petal_length_cm"].mean()`. What changed?',
    options: [
      'Four things: the analytical question, the calculation, the unit encoded by the bars (count → cm), and the interpretation — changing only the title would never fix a wrong calculation',
      'Only the title and y-axis label changed',
      'The visual mark changed from length to area',
      'Nothing changed because both call `ax.bar()`',
    ],
    correctIndex: 0,
    explanation:
      'The visual mark (`ax.bar`) says nothing about the calculation behind it — moving from counts to means changes question, calculation, unit, and interpretation.',
  },
  {
    id: 'dv-mcq-12',
    chapterId: '02.dv-charts-distributions-redesign',
    chapterNumber: 2,
    topic: 'Bar vs Dot Plot',
    difficulty: 'medium',
    question: 'What visual encoding replaces bar **length** when switching from `ax.bar(means.index, means)` to `ax.scatter(means, means.index)`?',
    options: [
      '**Position** along the horizontal scale (which does not strictly require a zero baseline the way magnitude bar lengths do)',
      '**Area** of each circle proportional to the mean',
      '**Color hue** encoding each numeric mean',
      '**Angle** around a circle',
    ],
    correctIndex: 0,
    explanation:
      'Bars encode by length from zero; horizontal dot plots (`ax.scatter`) encode the exact same values by position along an axis.',
  },

  // ==================== MODULE 03: VISUAL ANALYSIS, OLIST & DATA BRIEFS ====================
  {
    id: 'dv-mcq-13',
    chapterId: '03.dv-visual-analysis-briefs',
    chapterNumber: 3,
    topic: 'Olist Calendar-Day Normalization Trap',
    difficulty: 'hard',
    question:
      'In Olist, `order_estimated_delivery_date` is a calendar day (`00:00:00`) while `order_delivered_customer_date` includes time of day (e.g., `15:00:00`). Why does the buggy code below misclassify deliveries?',
    code: `# BUGGY
gap = (df["order_delivered_customer_date"] - df["order_estimated_delivery_date"]).dt.days
is_late = gap > 0

# vs CORRECT
gap = (df["order_delivered_customer_date"].dt.normalize()
       - df["order_estimated_delivery_date"].dt.normalize()).dt.days
is_late = gap > 0`,
    options: [
      'Without `.dt.normalize()`, comparing raw timestamps (or using `> 0` on timedeltas) treats an order delivered at 15:00 ON the promised day as late instead of on time — calendar-day normalization ensures late means delivered strictly AFTER the promised calendar day',
      '`.dt.normalize()` converts Brazilian timezones into UTC',
      'Without `.dt.normalize()`, `pd.to_datetime()` raises a KeyError',
      '`.dt.normalize()` replaces missing delivery dates with the median date',
    ],
    correctIndex: 0,
    explanation:
      'Because a promised date is a day with no time of day, delivering at 15:00 on the promised date is ON TIME (`gap_days == 0`). Normalizing timestamps to midnight compares calendar days accurately.',
  },
  {
    id: 'dv-mcq-14',
    chapterId: '03.dv-visual-analysis-briefs',
    chapterNumber: 3,
    topic: 'Unit of Observation (Grain Fan-Out Trap)',
    difficulty: 'hard',
    question:
      'Why does the Olist app instruction explicitly warn: "Do NOT join `order_items` into `orders` inside `load_orders()`"?',
    options: [
      'Because `orders` has 1 row per order; joining `order_items` turns a 5-item order into 5 rows, silently overweighting multi-item orders and corrupting every order-level average and late rate!',
      'Because `order_items` has no `order_id` column',
      'Because pandas cannot merge tables larger than 50,000 rows',
      'Because `order_items` uses hexadecimal IDs while `orders` uses integers',
    ],
    correctIndex: 0,
    explanation:
      'Preserving the unit of observation (grain) is foundational! A 1-to-N join inflates row counts and biases every mean and proportion toward orders with more items.',
  },
  {
    id: 'dv-mcq-15',
    chapterId: '03.dv-visual-analysis-briefs',
    chapterNumber: 3,
    topic: 'Simpson\'s Paradox & Segment Checks',
    difficulty: 'hard',
    question:
      'Why did we compute the late-vs-on-time rating gap separately for every Brazilian state with at least 1,000 orders after already seeing a huge national gap?',
    options: [
      'To guard against **Simpson\'s Paradox** (where an aggregate effect disappears or reverses inside subgroups, as in the 1973 UC Berkeley graduate admissions study) and answer the objection "is this only true in São Paulo?"',
      'Because `groupby("is_late").mean()` is biased unless stratified by state first',
      'Because states with fewer than 1,000 orders contain corrupted `NaN` ratings',
      'To prove that delivery delays cause higher freight costs',
    ],
    correctIndex: 0,
    explanation:
      'Testing a claim means submitting it to tests it could fail: checking every sufficiently large segment (`n >= 1,000`) proves the effect is not a Simpson\'s Paradox artifact.',
  },
  {
    id: 'dv-mcq-16',
    chapterId: '03.dv-visual-analysis-briefs',
    chapterNumber: 3,
    topic: 'Olist Gradient & Threshold Effect',
    difficulty: 'medium',
    question:
      'When Olist orders are binned by `gap_days` via `pd.cut`, early orders stay flat above 4 stars, dip on the promised day, and drop sharply from Day +1 late onward. What business decision does this **threshold effect** support?',
    options: [
      'Promising slightly slower but **reliable** delivery dates (keeping the promise) protects customer satisfaction more than shipping fast while missing an aggressive promise',
      'Olist should focus on delivering orders 15 days early instead of 5 days early',
      'Delivery time has a purely linear effect even for early parcels',
      'Ratings drop only when an order is more than 14 days late',
    ],
    correctIndex: 0,
    explanation:
      'Early speed gains barely move ratings, whereas crossing Day +1 late immediately costs ~1 star — keeping the promised date matters more than raw speed.',
  },
  {
    id: 'dv-mcq-17',
    chapterId: '03.dv-visual-analysis-briefs',
    chapterNumber: 3,
    topic: '5 Gestures of a Data Brief Figure',
    difficulty: 'medium',
    question: 'Which title & design follows all 5 Data Brief gestures (Knaflic)?',
    options: [
      'Left-aligned claim title ("Customer ratings drop from the first day of delay"), grey context bars + one accent color for late bars, direct annotation on Day +1, top/right spines hidden with direct bar labels, and source + population + `n` caption underneath',
      'Centered descriptive title ("Mean rating by delay band"), rainbow colors for each of the 8 bands, thick box borders, legend on the right, and no sample size',
      'Claim title only, with cropped y-axis starting at 3.0 to emphasize the drop',
      'Raw default Matplotlib line plot exported straight from exploration',
    ],
    correctIndex: 0,
    explanation:
      'The 5 gestures: (1) Claim title, (2) Grey context + 1 accent color, (3) Direct annotation, (4) Declutter (spines/grid/direct values), (5) Source + population + denominator caption.',
  },
  {
    id: 'dv-mcq-18',
    chapterId: '03.dv-visual-analysis-briefs',
    chapterNumber: 3,
    topic: 'Tractable Sub-Questions & Knaflic Context',
    difficulty: 'medium',
    question: 'Why is "Are customers happy?" rejected as an analytical sub-question, and what makes a valid "Big Idea"?',
    options: [
      '"Are customers happy?" lacks a precise population, a numerical comparison, and a linked decision; a valid Big Idea is ONE complete sentence stating both your point of view and what is at stake',
      '"Are customers happy?" is too narrow; a Big Idea should be a 3-paragraph summary of every chart',
      'Sub-questions must avoid naming a population so they stay general',
      'The Big Idea is simply the filename of the CSV dataset',
    ],
    correctIndex: 0,
    explanation:
      'Tractable sub-questions require: (1) precise population, (2) numerical answer from the data, (3) a decision it would inform. The Big Idea = 1 complete sentence (point of view + stakes).',
  },
  {
    id: 'dv-mcq-19',
    chapterId: '03.dv-visual-analysis-briefs',
    chapterNumber: 3,
    topic: 'The Economist 3-Question Audit',
    difficulty: 'easy',
    question: 'What are the 3 failure modes checked by *The Economist*\'s chart audit grid?',
    options: [
      'Misleading, Confusing, and Failing to make a point',
      'Ugly, Slow to render, and Too colorful',
      'Missing 3D effects, Missing legend, and Missing pie slices',
      'Uncached, Unsorted, and Unfiltered',
    ],
    correctIndex: 0,
    explanation:
      'Before submitting any brief figure, ask: Is it misleading? Confusing? Failing to make a point?',
  },

  // ==================== MODULE 04: STREAMLIT ARCHITECTURE & CACHING ====================
  {
    id: 'dv-mcq-20',
    chapterId: '04.dv-streamlit-architecture-cache',
    chapterNumber: 4,
    topic: 'Streamlit Top-to-Bottom Rerun Model',
    difficulty: 'medium',
    question: 'What happens inside Streamlit the instant a user drags a `st.slider` widget?',
    options: [
      'Streamlit re-executes the ENTIRE `app.py` script from line 1 to the bottom; `st.slider(...)` returns the new value, and every element is redrawn in code order',
      'Streamlit runs only the single line below `st.slider` via an automatic DOM diff without rerunning line 1',
      'Streamlit waits until the user clicks a mandatory "Submit" button',
      'Streamlit executes a hidden JavaScript callback in the browser without calling Python',
    ],
    correctIndex: 0,
    explanation:
      'Every interaction triggers a full top-to-bottom Python script rerun. That single model explains why uncached data reloads on every click and why `st.session_state` is needed for state that survives reruns.',
  },
  {
    id: 'dv-mcq-21',
    chapterId: '04.dv-streamlit-architecture-cache',
    chapterNumber: 4,
    topic: 'st.set_page_config Placement & CLI Launch',
    difficulty: 'medium',
    question: 'What happens if you run `python app.py` instead of `uv run streamlit run app.py`, OR if you place `st.set_page_config(...)` AFTER `st.title(...)`?',
    options: [
      '`python app.py` starts NO web server / produces no page; and calling `st.set_page_config` after `st.title` raises a Streamlit error because it MUST be the very first Streamlit command',
      '`python app.py` opens `localhost:8501` automatically; `st.set_page_config` can appear anywhere in the file',
      '`st.set_page_config` silently overwrites `st.title` without error',
      'Both commands work identically in WSL',
    ],
    correctIndex: 0,
    explanation:
      'Always launch with `uv run streamlit run app.py`, and always place `st.set_page_config(...)` as the very first Streamlit call (it configures the browser tab and page width before any content is rendered).',
  },
  {
    id: 'dv-mcq-22',
    chapterId: '04.dv-streamlit-architecture-cache',
    chapterNumber: 4,
    topic: '@st.cache_data vs @st.cache_resource',
    difficulty: 'hard',
    question:
      'Which pairing of Streamlit cache decorators is 100% CORRECT?',
    options: [
      '`@st.cache_data` for `load_orders()` returning a pandas DataFrame (returns a copy per call); `@st.cache_resource` for a shared PostgreSQL connection or loaded PyTorch model (returns the same live object)',
      '`@st.cache_resource` for `load_orders()` returning a DataFrame; `@st.cache_data` for a database connection',
      '`@st.cache_data` stores results in the user\'s browser localStorage so every user has a private cache',
      '`@st.cache_data` and `@st.cache_resource` are deprecated aliases of `st.session_state`',
    ],
    correctIndex: 0,
    explanation:
      'Rule: computed serialisable values (DataFrames, dicts, CSV reads) → `@st.cache_data` (returns a safe copy); live unserialisable capacities (DB connections, API clients, ML models) → `@st.cache_resource` (shared object as-is).',
  },
  {
    id: 'dv-mcq-23',
    chapterId: '04.dv-streamlit-architecture-cache',
    chapterNumber: 4,
    topic: 'Server-Wide Cache Privacy & Stale Module Trap',
    difficulty: 'hard',
    question:
      'Look at this cached wrapper in `app.py`. You edit the delay-band thresholds inside `logic.py` and save, then click Rerun — why do the numbers in the app NOT update? And what happens if a second user opens the app in another browser?',
    code: `@st.cache_data
def get_orders():
    return logic.load_orders()`,
    options: [
      'Streamlit watches the body of `get_orders()` in `app.py`, NOT imported modules like `logic.py` — so you must press `C` (Clear cache); and the cache lives on the SERVER, so the second user immediately reuses the same cached result (never cache private user data!)',
      'Streamlit automatically detects changes in `logic.py` and clears the cache; each user gets a separate browser-side cache',
      '`@st.cache_data` only caches the first 100 rows of a DataFrame',
      'Changing `logic.py` requires reinstalling `.venv` with `uv sync --locked`',
    ],
    correctIndex: 0,
    explanation:
      'Two classic Streamlit traps from S5 Activity 4: (1) `@st.cache_data` does not hash imported module internals (press `C` / Clear cache after editing `logic.py`), and (2) the cache is server-wide across ALL users!',
  },
  {
    id: 'dv-mcq-24',
    chapterId: '04.dv-streamlit-architecture-cache',
    chapterNumber: 4,
    topic: 'What NOT to Cache',
    difficulty: 'hard',
    question:
      'In the Olist app (95,000 rows), loading CSV takes ~1.5 s while `filter_orders()` takes ~5 ms. Why should you cache `load_orders()` ONLY and NOT `filter_orders()`?',
    options: [
      'Because filtering takes milliseconds while readers can pick thousands of filter combinations — caching `filter_orders()` would store thousands of near-useless DataFrame copies in server RAM',
      'Because `@st.cache_data` does not support functions that take arguments',
      'Because caching `filter_orders()` breaks `st.session_state`',
      'Because pandas DataFrames cannot be passed into a cached function',
    ],
    correctIndex: 0,
    explanation:
      'Cache keys include all function arguments! Caching high-cardinality fast filter operations bloats server memory for almost zero latency gain.',
  },
  {
    id: 'dv-mcq-25',
    chapterId: '04.dv-streamlit-architecture-cache',
    chapterNumber: 4,
    topic: 'Separation of Concerns (`logic.py` vs `app.py`)',
    difficulty: 'medium',
    question: 'Why must `filter_orders(orders, ...)` return a subset WITHOUT mutating `orders`, and why must `logic.py` contain zero `import streamlit`?',
    options: [
      'Because `orders` is reused across reruns (mutating it corrupts future clicks), and keeping `logic.py` pure Python lets you test exact brief numbers in a terminal independently of the UI',
      'Because Streamlit forbids importing external `.py` files that do not import `streamlit`',
      'Because `logic.py` runs inside the user\'s web browser instead of Python',
      'Because mutating a DataFrame clears `@st.cache_resource`',
    ],
    correctIndex: 0,
    explanation:
      'No Streamlit in `logic.py`, no analysis in `app.py` — pure functions guarantee UI tweaks never change the numbers and can be validated directly via `uv run python`.',
  },
  {
    id: 'dv-mcq-26',
    chapterId: '04.dv-streamlit-architecture-cache',
    chapterNumber: 4,
    topic: 'Storage Lifetimes Comparison',
    difficulty: 'medium',
    question: 'A user increments `st.session_state.reruns` to 7, then hits browser Refresh (F5). What happens to `st.session_state.reruns` vs `@st.cache_data`?',
    options: [
      '`st.session_state.reruns` is WIPED and restarts at 1 (browser session ended), whereas `@st.cache_data` SURVIVES on the server so the CSV is NOT reloaded',
      'Both `st.session_state` and `@st.cache_data` are wiped',
      '`st.session_state` survives F5, while `@st.cache_data` is wiped',
      'Both survive F5 permanently until the computer reboots',
    ],
    correctIndex: 0,
    explanation:
      'Local variable = 1 rerun; `st.session_state` = 1 browser session (lost on F5 reload); `@st.cache_data` = server process lifetime (survives F5 and is shared across tabs/users).',
  },

  // ==================== MODULE 05: STREAMLIT FILTERS, SESSION STATE, KPIS & SAFEGUARDS ====================
  {
    id: 'dv-mcq-27',
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    topic: 'Reset Filters Pattern (`st.session_state` + `on_click`)',
    difficulty: 'hard',
    question: 'Spot the BUG in this attempted "Reset filters" implementation:',
    code: `st.session_state.filters_version = 0  # Line A

def reset_filters():
    st.session_state.filters_version += 1

v = st.session_state.filters_version
months = st.select_slider("Months", options=MONTHS,
                          value=(MONTHS[0], MONTHS[-1]), key=f"months_{v}")
st.button("Reset filters", on_click=reset_filters)`,
    options: [
      'Line A unconditionally resets `filters_version = 0` on EVERY rerun right after `reset_filters()` incremented it to 1, so the widget key stays `"months_0"` and NEVER resets! Line A MUST be guarded with `if "filters_version" not in st.session_state:`',
      '`on_click=reset_filters` runs AFTER the widgets are drawn, so you must remove `on_click`',
      '`st.select_slider` does not accept a `key` parameter',
      '`st.session_state` only accepts string values, not integers',
    ],
    correctIndex: 0,
    explanation:
      'CLASSIC STREAMLIT TRAP! Because the script reruns from line 1 AFTER `on_click=reset_filters` increments the counter, an unguarded `st.session_state.filters_version = 0` immediately overwrites it back to 0! Always guard initialization with `if "filters_version" not in st.session_state:`.',
  },
  {
    id: 'dv-mcq-28',
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    topic: 'st.select_slider Range Default Trap',
    difficulty: 'hard',
    question:
      'What silently goes wrong if you omit `value=(MONTHS[0], MONTHS[-1])` from `st.select_slider("Purchase months", options=MONTHS)`?',
    options: [
      'Without a 2-tuple default `value`, `st.select_slider` renders as a SINGLE-value slider returning one string instead of a `(start, end)` pair — breaking range filtering!',
      'It defaults to selecting all months as a range automatically',
      'It raises a `ValueError` on startup',
      'It turns into a `st.multiselect` dropdown',
    ],
    correctIndex: 0,
    explanation:
      'Passing a 2-element tuple `value=(MONTHS[0], MONTHS[-1])` is what tells `st.select_slider` to draw two handles and return a `(start, end)` pair!',
  },
  {
    id: 'dv-mcq-29',
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    topic: 'Small-Sample Guard (`st.warning` + `st.stop`)',
    difficulty: 'hard',
    question:
      'Why does the app call `st.stop()` immediately after `st.warning(...)` when `len(selection) < MIN_ORDERS`, and what statistical formula justifies choosing `MIN_ORDERS`?',
    code: `if len(selection) < MIN_ORDERS:
    st.warning(f"Only {len(selection)} orders match: too few to compare ratings.")
    st.stop()`,
    options: [
      '`st.stop()` halts script execution at that line so no misleading KPIs or charts render below it; `MIN_ORDERS` is justified via the sample mean\'s margin of error `≈ 2 × std / sqrt(n)`',
      '`st.stop()` shuts down the Streamlit server process; `MIN_ORDERS` must always be hardcoded to 100',
      '`st.stop()` clears `@st.cache_data`; `MIN_ORDERS` equals `std * n`',
      '`st.stop()` resets all sidebar widgets to their defaults',
    ],
    correctIndex: 0,
    explanation:
      'One test, two clean paths: `st.stop()` prevents any chart below from rendering on a noisy 12-order slice, and uncertainty of a mean shrinks with `1 / sqrt(n)` (`margin ≈ 2 × std / sqrt(n)`).',
  },
  {
    id: 'dv-mcq-30',
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    topic: 'st.pyplot vs Native Charts',
    difficulty: 'medium',
    question: 'In a brief-to-app Streamlit project, when should you use `st.pyplot(fig)` vs native `st.bar_chart` / `st.line_chart`?',
    options: [
      'Use `st.pyplot(fig)` for the **key claim figure** (total editorial control: claim title, grey + accent color, annotations), and native charts for quick **exploration views** (hover tooltips & zoom)',
      'Always use native `st.bar_chart` for everything because `st.pyplot` cannot display colors',
      'Always use `st.pyplot(fig)` for hover tooltips and zooming',
      'Native charts automatically enforce zero baselines and source captions',
    ],
    correctIndex: 0,
    explanation:
      'Trade-off from S5 Activity 6: `st.pyplot(fig)` gives full editorial control (static image) for the headline claim; native charts give instant interactivity (tooltips/zoom) with limited styling.',
  },
  {
    id: 'dv-mcq-31',
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    topic: 'st.multiselect Empty Semantics',
    difficulty: 'medium',
    question: 'How should `st.multiselect` and `filter_orders()` treat an empty selection `[]` for customer states?',
    options: [
      'Empty list `[]` means **"no filter / all states"** (clearly communicated with `placeholder="All states"`), NOT "return 0 orders" — so the default view opens on the full brief population',
      'Empty list `[]` must return 0 orders so the user is forced to click every state manually',
      'Pass `default=ALL_STATES` with 27 state chips crowding the sidebar',
      'Convert `[]` into `None` inside `st.multiselect`',
    ],
    correctIndex: 0,
    explanation:
      'Treating `[]` as "no filter on this column" with `placeholder="All states"` keeps the sidebar clean and guarantees the default view displays the brief\'s full population.',
  },
  {
    id: 'dv-mcq-32',
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    topic: 'Dynamic Claim Title Safety',
    difficulty: 'hard',
    question:
      'Your app header uses `st.title("Late deliveries cost two rating points")`. A user filters to one small state & month where the actual gap is only `0.3` points. What is the design flaw and proper fix?',
    options: [
      'A static claim title can become **FALSE** under user filters! Fix: either compute the title dynamically from the filtered KPIs (only claiming what the selection supports) or scope the claim title to the default brief view while using descriptive titles for filtered exploration',
      'Keep the static title because it represents the national average anyway',
      'Disable all filters that contradict the main claim',
      'Hide the KPI numbers so the user doesn\'t notice the discrepancy',
    ],
    correctIndex: 0,
    explanation:
      'Rigour follows the reader (S5 Activity 6): a page must never display a claim title contradicted by the currently filtered numbers.',
  },
  {
    id: 'dv-mcq-33',
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    topic: 'Choosing the Right Streamlit Tool vs Alternatives',
    difficulty: 'easy',
    question: 'When is **Power BI / Tableau** a better fit than **Streamlit**, and when does **Streamlit** shine?',
    options: [
      'Power BI / Tableau excel at governed company-wide BI reporting on clean enterprise models; Streamlit shines when custom Python analysis itself is the product and you need a fast prototype/internal tool without HTML/JS',
      'Streamlit is exclusively for enterprise ERP reporting; Power BI is for writing custom Python ML pipelines',
      'Streamlit scales effortlessly to 100,000 simultaneous stateful users with zero server RAM per session',
      'Dash requires no callbacks and uses less code than Streamlit',
    ],
    correctIndex: 0,
    explanation:
      'From S5 Activity 1: Streamlit is pure Python and very fast to build, but each connected user holds a server session and custom UI control is bounded by its component catalog.',
  },
  {
    id: 'dv-mcq-34',
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    topic: 'on_click Execution Order',
    difficulty: 'hard',
    question: 'When a user clicks `st.button("Reset filters", on_click=reset_filters)`, in what exact order do things execute?',
    options: [
      '1) `reset_filters()` callback runs FIRST (incrementing `filters_version`) → 2) Streamlit reruns `app.py` from line 1 → 3) Widgets receive brand-new keys and draw with their default values',
      '1) `app.py` reruns from line 1 with the old keys → 2) `reset_filters()` runs AFTER the page finishes rendering',
      '1) Only the sidebar reruns without touching the main page',
      '1) `reset_filters()` clears `@st.cache_data` and restarts Python',
    ],
    correctIndex: 0,
    explanation:
      'Streamlit executes `on_click` callbacks BEFORE the script rerun starts — which is why incrementing `filters_version` inside `on_click` ensures every widget is drawn with a fresh key on the very next pass!',
  },
  {
    id: 'dv-mcq-35',
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    topic: 'Edge Cases in compute_kpis',
    difficulty: 'medium',
    question:
      'A user selects a filter combination that matches 40 orders, ALL of which were delivered on time (0 late orders). What should `logic.compute_kpis(selection)` return for `mean_rating_late`?',
    options: [
      '`None` (handled cleanly by `app.py` displaying e.g. `"—"`), instead of crashing with `ZeroDivisionError` or displaying misleading `0.00` stars!',
      '`0.00` stars so the metric always formats as a float',
      'Raise a `ValueError` to crash the app',
      'Substitute the national average for late orders silently',
    ],
    correctIndex: 0,
    explanation:
      'Edge-case safety (S5 Activities 3 & 4): `compute_kpis` must never crash on empty selections or zero late orders — returning `None` lets the UI render a clean fallback rather than a fake `0.00` rating.',
  },
];
