import type { TranslatedCourse } from '../../types';

export const DV_COURSES_FR: Record<string, TranslatedCourse> = {
  '01.dv-foundations-environments/README': {
    title: 'Module 01 : Pensée Visuelle et Environnements Python Reproductibles',
    content: `# Module 01 : Pensée Visuelle et Environnements Python Reproductibles

## 1. Principes clés (S1)
- **Visualiser = comparer visuellement** : position (mesure), longueur (quantité), séquence (évolution temporelle).
- **Compromis d'information :** résumer par une moyenne facilite la comparaison entre groupes mais **cache la dispersion individuelle et les chevauchements**.
- **Dénominateurs :** \`6 / 20 = 30%\` répond à une question sur le sous-ensemble ; \`6 / 100 = 6%\` sur l'échantillon initial.

## 2. Environnements reproductibles avec \`uv\` (S2)
**Ouvrir un notebook enregistré ≠ le reproduire.** Avant de toucher au code graphique, poser 3 questions :
1. **Quel Python s'exécute ?** (\`sys.executable\`, \`sys.prefix != sys.base_prefix\`)
2. **Quelles bibliothèques voit-il ?** (\`importlib.metadata.version("pandas")\`)
3. **Où cherche-t-il les fichiers ?** (\`Path.cwd()\`, chemins relatifs \`pathlib.Path\`)

- **Partager :** \`pyproject.toml\` (déclaration), \`uv.lock\` (résolution exacte), \`.python-version\`.
- **Ne JAMAIS partager :** \`.venv/\` (environnement local isolé — ce n'est pas un conteneur OS ! Le reconstruire avec \`uv sync --locked\`).
- **Commandes clés :** \`uv lock\`, \`uv sync --locked\`, \`uv run --locked python -m ipykernel install --user --name ...\`, \`uv run --locked jupyter lab\`.`,
  },
  '02.dv-charts-distributions-redesign/README': {
    title: 'Module 02 : Encodages Visuels, Distributions et Refonte de Graphiques',
    content: `# Module 02 : Encodages Visuels, Distributions et Refonte de Graphiques

## 1. Chaîne de lecture et de construction
**Question → Observations → Calcul → Marques → Interprétation.** Un style soigné ne répare jamais un mauvais calcul.
- **Piège tri :** toujours trier la Series pandas (\`ordered = s.sort_values()\`), **jamais** \`np.sort(s.to_numpy())\` qui détache les valeurs de leurs étiquettes !
- **Barres vs Dot plot :** les barres encodent une grandeur par la longueur (**base 0 obligatoire**) ; \`ax.scatter\` encode par la position.

## 2. Distributions : Histogrammes et Boxplots
- **\`ax.bar\` vs \`ax.hist\` :** vous agrégez avant \`ax.bar\`, tandis que \`ax.hist\` compte les lignes brutes par classe (\`bins=8\` vs \`24\` change le regroupement, pas les données).
- **Boxplot :** ligne centrale = médiane ; boîte = 50% centraux (Q1 à Q3, \`IQR = Q3 − Q1\`) ; moustaches = points extrêmes dans **\`1,5 × IQR\`** (pas des intervalles de confiance !) ; points isolés = à enquêter (ne pas supprimer aveuglément). Limite : masque l'effectif \`n\` et les distributions multimodales.

## 3. Refonte d'un graphique trompeur (Audit Iris)
- Tronquer l'axe Y (\`ylim=(4.8, 6.8)\`) fait paraître un ratio réel de **1,3×** comme « 4× plus grand ».
- **Correction :** restaurer \`ylim=(0, ...)\`, calculer le ratio sur les chiffres (pas les pixels), préciser variable + unité + \`n=150\`, et ne pas généraliser un échantillon historique à la nature.`,
  },
  '03.dv-visual-analysis-briefs/README': {
    title: 'Module 03 : Analyse Visuelle, Tests d\'Hypothèses et Data Briefs',
    content: `# Module 03 : Analyse Visuelle, Tests d'Hypothèses et Data Briefs (Olist)

## 1. Cadrage (Knaflic — *Storytelling with Data*)
Une sous-question exploitable définit une **population précise**, une **réponse chiffrée** et une **décision impactée**.
Cadrage : **Qui** (audience/décision), **Quoi** (savoir/faire), **Comment** (données/support), **Big Idea** (1 phrase : point de vue + enjeu), **Histoire en 3 minutes**.

## 2. Soumettre une affirmation à l'épreuve (Olist)
1. **Population & grain :** commandes livrées, datées, notées, période comparable (\`2017-01\` à \`2018-08\`). Ne pas joindre \`order_items\` avant des moyennes par commande ! Comparer les jours calendaires (\`.dt.normalize()\`), retard ssi \`gap_days > 0\`.
2. **Comparaison équitable :** montrer les effectifs \`n\` + queues de distribution (% 1 étoile et 5 étoiles).
3. **Gradient (\`pd.cut\`) :** effet de seuil dès le 1er jour de retard (tenir la promesse compte plus que la vitesse brute).
4. **Paradoxe de Simpson :** vérifier que l'écart persiste dans chaque État (\`n ≥ 1000\`) — référence : admissions UC Berkeley 1973.

## 3. Les 5 gestes du Brief & Grille The Economist
1. **Titre-message** (affirmation, pas description).
2. **Gris pour le contexte, 1 couleur d'accent pour le message.**
3. **Annotation directe** (\`ax.annotate\`).
4. **Épuration** (masquer bordures haut/droite, grille légère derrière les barres, valeurs directes \`ax.bar_label\`).
5. **Source + population + \`n\`** (\`fig.text\`).
Grille *The Economist* : **Trompeur ? Confus ? Sans message clair ?**`,
  },
  '04.dv-streamlit-architecture-cache/README': {
    title: 'Module 04 : Architecture Streamlit, logic.py et Cache',
    content: `# Module 04 : Architecture Streamlit, logic.py et Cache

## 1. Brief vs App Interactive & Modèle de Rerun
- **3 règles :** vue par défaut = message du brief ; chaque filtre répond à une vraie question ; la rigueur suit le lecteur (\`n\` toujours affiché + seuil minimum).
- Lancer avec **\`uv run streamlit run app.py\`** (\`localhost:8501\`). **\`st.set_page_config(...)\`** doit être le **tout premier** appel Streamlit.
- **Rerun complet :** à chaque clic, Streamlit réexécute tout le script depuis la ligne 1.
- **Séparation \`logic.py\` / \`app.py\` :** aucun Streamlit dans \`logic.py\` ; aucun calcul métier dans \`app.py\` (\`filter_orders\` pur sans mutation, \`compute_kpis\` renvoie \`None\` sur cas limites).

## 2. Cache et Durées de Vie
- **Variable locale :** 1 seul rerun.
- **\`st.session_state\` :** session navigateur (privée par utilisateur, effacée au rechargement de page).
- **\`@st.cache_data\` :** cache **serveur** partagé entre tous les utilisateurs, renvoie une **copie** (CSV, DataFrames, calculs).
- **\`@st.cache_resource\` :** cache **serveur** partagé, renvoie **le même objet** (connexion BDD, client API, modèle ML).
- **Pièges :** ne cacher que \`load_orders()\` (pas les combinaisons de filtres) ; jamais de données privées en cache serveur ; presser **\`C\`** (Clear cache) après modification de \`logic.py\`.`,
  },
  '05.dv-streamlit-filters-layout/README': {
    title: 'Module 05 : Filtres Streamlit, Reset session_state, KPIs et Garde-Fous',
    content: `# Module 05 : Filtres Streamlit, Reset session_state, KPIs et Garde-Fous

## 1. Widgets et Pattern de Réinitialisation (\`st.session_state\`)
- Associer le bon widget : plage → \`st.select_slider(value=(min, max))\`, choix multiples → \`st.multiselect\` (vide = tout), choix unique → \`st.radio\`/\`st.segmented_control\`, oui/non → \`st.toggle\`, nombre → \`st.number_input\`.
- **Reset fiable en 1 clic :** initialiser \`if "filters_version" not in st.session_state: st.session_state.filters_version = 0\`, inclure \`key=f"months_{v}"\` sur chaque widget, et incrémenter \`filters_version\` dans un callback \`on_click=reset_filters\` (exécuté **avant** le rerun).

## 2. KPIs, Onglets, Graphiques et Garde-Fous
- **\`st.columns\` + \`st.metric\` :** n'afficher un \`delta\` que si la comparaison a du sens.
- **\`st.tabs(["The finding", "Explore", "Data"])\` :** onglet 1 = message du brief ; onglet Data = \`st.dataframe(..., hide_index=True)\`.
- **\`st.pyplot(fig)\`** pour la figure-clé éditoriale vs **graphiques natifs** (survol/zoom) pour l'exploration rapide.
- **Garde-fou petits échantillons :** \`if len(selection) < MIN_ORDERS: st.warning(...); st.stop()\` — justifier \`MIN_ORDERS\` par la marge d'erreur \`≈ 2 × std / sqrt(n)\`, et vérifier que le titre reste vrai sur la sélection filtrée.`,
  },
};
