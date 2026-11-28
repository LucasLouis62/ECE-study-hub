import type { ChapterSummary } from '../../types';

export const DV_SUMMARIES_EN: ChapterSummary[] = [
  {
    chapterId: '01.dv-foundations-environments',
    chapterNumber: 1,
    title: 'Visual Thinking & Reproducible Python Workspaces',
    tldr: 'Separate project files from execution environments: declare deps in pyproject.toml, lock exact versions in uv.lock, rebuild .venv via uv sync --locked, verify sys.executable across terminal & kernel, and use relative pathlib paths.',
    keyTakeaways: [
      'A saved chart proves an output was stored, NOT that your environment can regenerate it.',
      'Diagnose errors with 3 questions: Which Python runs (sys.executable)? Which packages are installed? Where is it looking for files (Path.cwd())?',
      'Share pyproject.toml, uv.lock, and .python-version — NEVER share .venv/ (recreate it with uv sync --locked).',
      'A virtual environment isolates Python packages; it is NOT a container and does not capture the OS.',
      'Denominators define the question: 6/20 is within-subset, 6/100 is original-sample.',
    ],
    coreConcepts: [
      {
        heading: 'Declaration vs Locking vs Isolation',
        points: [
          'pyproject.toml = declared requirements; uv.lock = concrete resolved tree (including indirect deps); .venv/ = local installed environment.',
          'uv lock resolves dependencies; uv sync --locked installs strictly from uv.lock and refuses to silently drift.',
          'Register project kernel: uv run --locked python -m ipykernel install --user --name ... so Jupyter uses the same .venv as the terminal.',
        ],
      },
    ],
    examTraps: [
      'Copying a .ipynb file or sending a .venv/ folder does NOT reliably share a Python environment.',
      'If pandas imports in terminal but fails in Jupyter, compare sys.executable — the notebook kernel points to a different interpreter!',
      'Virtual environments do NOT capture OS-level libraries or guarantee bit-for-bit reproducibility alone.',
    ],
  },
  {
    chapterId: '02.dv-charts-distributions-redesign',
    chapterNumber: 2,
    title: 'Chart Encodings, Distributions & Redesigning Misleading Charts',
    tldr: 'Follow Question → Observations → Calculation → Marks → Interpretation; pair bars with zero baselines and linked labels; read histograms vs boxplots (Q1, median, Q3, 1.5×IQR whiskers) accurately.',
    keyTakeaways: [
      'The same ax.bar() call can encode counts, means, medians, or proportions — the mark says nothing without title, axis unit, and calculation.',
      'NEVER sort values separately from labels (np.sort(s.to_numpy()) disconnects names from values!) — always sort the pandas Series (s.sort_values()).',
      'ax.bar plots pre-aggregated summaries; ax.hist bins & counts raw individual observations (counts.sum() == len(values)).',
      'Boxplot whiskers extend to extreme points within 1.5 × IQR (NOT confidence intervals!); isolated points are investigated, NOT blindly deleted.',
      'Cropping a bar chart y-axis (ylim=(4.8, 6.8)) turns a 1.3× ratio into a misleading "4× bigger" illusion — magnitude bars MUST start at 0.',
    ],
    coreConcepts: [
      {
        heading: 'Histograms vs Boxplots vs Bars',
        points: [
          'Changing histogram bins (8 vs 24) alters grouping visibility (e.g., bimodal peaks), never the raw measurements.',
          'Boxplots show median, Q1–Q3 (middle 50%, IQR = Q3−Q1), and 1.5×IQR whiskers, but HIDE sample size n and multiple peaks.',
          'Dot plots (ax.scatter) encode by position (no zero baseline required); magnitude bars encode by length (zero baseline required).',
        ],
      },
    ],
    examTraps: [
      'Boxplot whiskers are NOT 95% confidence intervals and NOT always min/max.',
      'Sorting values independently of their index labels silently scrambles every category on the chart!',
      'Group means hide within-group variance and overlap between groups.',
    ],
  },
  {
    chapterId: '03.dv-visual-analysis-briefs',
    chapterNumber: 3,
    title: 'Visual Analysis, Testing Claims & Data Briefs (Olist)',
    tldr: 'Frame Who/What/How/Big Idea, stress-test claims against grain errors, calendar-day normalization, gradients, and Simpson\'s Paradox, then polish brief figures with the 5 gestures and Economist audit.',
    keyTakeaways: [
      'Tractable sub-questions have 3 traits: precise population, numerical answer, and a decision they would change.',
      'Preserve grain: never join order_items into orders before order-level averages (duplicates multi-item orders).',
      'Normalize delivery dates (.dt.normalize()) before subtracting estimated date — delivered at 15:00 on the promised day is ON TIME (late iff gap_days > 0).',
      'Olist finding: flat >4 rating when early, sharp drop starting day +1 late (threshold effect: keeping the promise beats raw speed). Check across states (n >= 1000) to rule out Simpson\'s Paradox.',
      '5 Brief Gestures: (1) Claim title, (2) Grey context + 1 accent color, (3) Direct annotation, (4) Declutter spines/direct labels, (5) Source + population + n caption.',
    ],
    coreConcepts: [
      {
        heading: 'Knaflic Context & The Economist Audit',
        points: [
          'Context: Who (audience/decision), What (know/do), How (data/medium), Big Idea (1 sentence: point of view + stakes), 3-minute story.',
          'Simpson\'s Paradox: aggregate trend disappears or reverses in subgroups (1973 UC Berkeley admissions: 44% men vs 35% women overall, reversed per department).',
          'Economist 3-question check: Is the figure (1) Misleading, (2) Confusing, or (3) Failing to make a point?',
        ],
      },
    ],
    examTraps: [
      'Comparing raw timestamps instead of calendar dates wrongly flags same-day deliveries as late!',
      'Joining a 1-to-N child table (order_items) silently inflates multi-item orders in averages.',
      'A descriptive title ("Mean rating by delay") fails the Data Brief standard — use a claim title ("Ratings drop from the first day of delay").',
    ],
  },
  {
    chapterId: '04.dv-streamlit-architecture-cache',
    chapterNumber: 4,
    title: 'Streamlit Execution Model, logic.py & Caching',
    tldr: 'Streamlit reruns app.py top-to-bottom on every click; isolate pure analytics in logic.py, call st.set_page_config first, and cache fixed data loads with @st.cache_data (copy) vs connections with @st.cache_resource (shared object).',
    keyTakeaways: [
      'Run apps via uv run streamlit run app.py (localhost:8501); python app.py serves nothing.',
      'st.set_page_config(...) MUST be the very first Streamlit call in app.py.',
      'Architecture rule: NO Streamlit imports in logic.py; NO analytics/aggregation in app.py.',
      '@st.cache_data caches serialisable computed values (returns a copy per call); @st.cache_resource shares live capacities (DB connections, ML models, API clients) without copying.',
      'Cache lives on the SERVER (shared across ALL users!) and does NOT detect edits inside imported modules like logic.py (press C / Clear cache).',
    ],
    coreConcepts: [
      {
        heading: 'Three Storage Scopes in Streamlit',
        points: [
          'Local variable: lives for 1 rerun only.',
          'st.session_state: private per browser session, survives reruns, wiped on full page reload.',
          '@st.cache_data / @st.cache_resource: server-wide across all users/tabs until cache cleared or server restarted.',
        ],
      },
    ],
    examTraps: [
      'Putting private per-user data inside @st.cache_data leaks it across all connected users!',
      'Caching every filtered DataFrame wastes server RAM across thousands of filter combos — cache ONLY expensive load_orders().',
      'Editing logic.py without clearing cache (C) causes @st.cache_data in app.py to return stale data.',
    ],
  },
  {
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    title: 'Streamlit Filters, session_state Reset & Safeguards',
    tldr: 'Match widgets to data types, reset filters cleanly via a version counter in st.session_state + on_click callback, structure pages with st.columns / st.tabs / st.pyplot, and guard small samples with st.warning + st.stop().',
    keyTakeaways: [
      'A Streamlit widget is a function returning its current value; always pass an explicit default value (e.g., pair value=(start, end) for a range select_slider).',
      'Reset-filters pattern: guard initialization (if "filters_version" not in st.session_state), attach key=f"name_{v}" to widgets, and increment v inside an on_click callback (runs BEFORE the rerun!).',
      'st.pyplot(fig) gives total editorial control for the key claim figure; native charts (st.bar_chart) give fast tooltips/zoom for exploration.',
      'Organize with st.tabs(["The finding", "Explore", "Data"]) — Tab 1 always opens on the brief\'s claim; st.metric deltas should represent meaningful comparisons only.',
      'Small-sample safeguard: if len(selection) < MIN_ORDERS: st.warning(...); st.stop() — halts rendering immediately; justify MIN_ORDERS via margin of error ≈ 2 × std / sqrt(n).',
    ],
    coreConcepts: [
      {
        heading: 'Widget-to-Data Mapping',
        points: [
          'Ordered range → st.select_slider / st.slider; Multi-pick → st.multiselect (empty = all with placeholder="All..."); Single pick → st.radio / st.segmented_control; Yes/No → st.toggle / st.checkbox; Number → st.number_input.',
        ],
      },
    ],
    examTraps: [
      'Writing st.session_state.filters_version = 0 unconditionally resets it on EVERY rerun!',
      'Omitting value=(min, max) on st.select_slider turns it into a single-value slider instead of a range.',
      'Static claim titles can become FALSE when the user filters to a subset — guard or dynamically adapt titles!',
    ],
  },
];
