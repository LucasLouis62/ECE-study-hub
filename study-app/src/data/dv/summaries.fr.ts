import type { ChapterSummary } from '../../types';

export const DV_SUMMARIES_FR: ChapterSummary[] = [
  {
    chapterId: '01.dv-foundations-environments',
    chapterNumber: 1,
    title: 'Pensée Visuelle et Environnements Python Reproductibles',
    tldr: 'Séparer les fichiers projet de l\'environnement d\'exécution : déclarer dans pyproject.toml, figer dans uv.lock, reconstruire .venv via uv sync --locked, vérifier sys.executable et utiliser des chemins relatifs pathlib.',
    keyTakeaways: [
      'Un graphique enregistré prouve qu\'une sortie a existé, PAS que votre environnement sait la régénérer.',
      'Diagnostiquer avec 3 questions : quel Python tourne (sys.executable) ? quelles bibliothèques sont installées ? où cherche-t-il les fichiers (Path.cwd()) ?',
      'Partager pyproject.toml, uv.lock et .python-version — ne JAMAIS partager .venv/ (le reconstruire par uv sync --locked).',
      'Un environnement virtuel isole les paquets Python ; ce n\'est PAS un conteneur (il ne capture pas l\'OS).',
      'Le dénominateur définit la question : 6/20 porte sur le sous-ensemble, 6/100 sur l\'échantillon complet.',
    ],
    coreConcepts: [
      {
        heading: 'Déclaration vs Verrouillage vs Isolation',
        points: [
          'pyproject.toml = dépendances déclarées ; uv.lock = résolution exacte (y compris transitives) ; .venv/ = installation locale.',
          'uv lock résout ; uv sync --locked installe exactement uv.lock sans dérive silencieuse.',
          'Enregistrer le kernel (ipykernel install) pour que Jupyter et le terminal pointent vers le même .venv.',
        ],
      },
    ],
    examTraps: [
      'Envoyer un .ipynb ou copier .venv/ ne partage pas un environnement reproductible.',
      'Si pandas s\'importe en terminal mais échoue dans Jupyter : comparer sys.executable (mauvais kernel sélectionné).',
    ],
  },
  {
    chapterId: '02.dv-charts-distributions-redesign',
    chapterNumber: 2,
    title: 'Encodages Visuels, Distributions et Refonte de Graphiques',
    tldr: 'Suivre Question → Observations → Calcul → Marques → Interprétation ; imposer le zéro sur les barres de grandeur et trier les Series sans détacher les labels ; lire correctement histogrammes et boxplots (Q1, médiane, Q3, 1.5×IQR).',
    keyTakeaways: [
      'Un même appel ax.bar() peut afficher effectifs, moyennes, médianes ou proportions : le titre seul ne change jamais le calcul.',
      'Ne JAMAIS trier les valeurs séparément des labels (np.sort casse l\'association !) — toujours trier la Series pandas (sort_values()).',
      'ax.bar trace des valeurs déjà agrégées ; ax.hist regroupe et compte directement les observations brutes.',
      'Moustaches d\'un boxplot : points extrêmes dans 1,5 × IQR (PAS des intervalles de confiance !) ; les points isolés s\'enquêtent, ne se suppriment pas aveuglément.',
      'Tronquer l\'axe Y d\'un diagramme en barres (ylim=(4.8, 6.8)) transforme un ratio de 1,3× en illusion « 4× plus grand ».',
    ],
    coreConcepts: [
      {
        heading: 'Histogrammes vs Boxplots vs Barres',
        points: [
          'Changer le nombre de classes (bins=8 vs 24) modifie le regroupement visuel, jamais les mesures.',
          'Le boxplot montre médiane, Q1–Q3 (50% centraux, IQR = Q3−Q1) et moustaches 1,5×IQR, mais CACHE l\'effectif n et la multimodalité.',
          'Dot plot (ax.scatter) encode par position ; barres de grandeur encodent par longueur (base 0 obligatoire).',
        ],
      },
    ],
    examTraps: [
      'Les moustaches d\'un boxplot ne sont PAS des intervalles de confiance.',
      'Trier np.sort(valeurs) sans trier l\'index mélange silencieusement toutes les catégories !',
    ],
  },
  {
    chapterId: '03.dv-visual-analysis-briefs',
    chapterNumber: 3,
    title: 'Analyse Visuelle, Tests d\'Hypothèses et Data Briefs (Olist)',
    tldr: 'Cadrer Qui/Quoi/Comment/Big Idea, soumettre l\'affirmation à 5 tests (grain, dates normalisées, gradient, paradoxe de Simpson), puis appliquer les 5 gestes du Brief et la grille The Economist.',
    keyTakeaways: [
      'Une sous-question exploitable a 3 propriétés : population précise, réponse chiffrée, et décision impactée.',
      'Préserver le grain : ne pas joindre order_items avant une moyenne par commande (duplique les commandes multi-articles).',
      'Normaliser les dates (.dt.normalize()) : livré à 15h le jour promis = à l\'heure (en retard ssi gap_days > 0).',
      'Effet de seuil Olist : note stable >4 si en avance, chute dès le 1er jour de retard. Vérifier par État (n ≥ 1000) contre le paradoxe de Simpson.',
      '5 gestes : (1) Titre-message, (2) Gris contexte + 1 couleur message, (3) Annotation directe, (4) Épurer bordures/valeurs directes, (5) Source + population + n.',
    ],
    coreConcepts: [
      {
        heading: 'Contexte Knaflic et Grille The Economist',
        points: [
          'Contexte : Qui, Quoi, Comment, Big Idea (1 phrase : point de vue + enjeu), histoire en 3 minutes.',
          'Paradoxe de Simpson : tendance globale inversée par sous-groupe (admissions UC Berkeley 1973).',
          'Audit The Economist : la figure est-elle (1) Trompeuse, (2) Confuse, ou (3) Sans message clair ?',
        ],
      },
    ],
    examTraps: [
      'Comparer des timestamps bruts classe à tort les livraisons du jour promis comme en retard.',
      'Un titre descriptif (« Note moyenne par retard ») ne respecte pas le standard Data Brief.',
    ],
  },
  {
    chapterId: '04.dv-streamlit-architecture-cache',
    chapterNumber: 4,
    title: 'Modèle d\'Exécution Streamlit, logic.py et Cache',
    tldr: 'Streamlit réexécute app.py de haut en bas à chaque clic ; isoler la logique pure dans logic.py, placer st.set_page_config en 1er, et distinguer @st.cache_data (copie de données) de @st.cache_resource (objet partagé).',
    keyTakeaways: [
      'Lancer avec uv run streamlit run app.py (localhost:8501) ; python app.py n\'affiche rien.',
      'st.set_page_config(...) doit impérativement être le TOUT PREMIER appel Streamlit.',
      'Séparation stricte : aucun import Streamlit dans logic.py ; aucun calcul métier dans app.py.',
      '@st.cache_data stocke des données sérialisables (renvoie une copie) ; @st.cache_resource partage une capacité/connexion (objet unique non copié).',
      'Le cache est côté SERVEUR (partagé entre TOUS les utilisateurs !) et ne détecte pas les modifications dans logic.py (touche C : Clear cache).',
    ],
    coreConcepts: [
      {
        heading: 'Les 3 Durées de Vie',
        points: [
          'Variable locale : 1 seul rerun.',
          'st.session_state : privée par session navigateur, survit aux reruns, vidée au rechargement de page.',
          'Cache serveur : partagé par toutes les sessions et tous les onglets.',
        ],
      },
    ],
    examTraps: [
      'Mettre des données privées utilisateur dans @st.cache_data les expose à tous les autres utilisateurs !',
      'Cacher chaque combinaison de filtres sature la RAM serveur : ne cacher que le chargement coûteux (load_orders).',
    ],
  },
  {
    chapterId: '05.dv-streamlit-filters-layout',
    chapterNumber: 5,
    title: 'Filtres Streamlit, Reset session_state, KPIs et Garde-Fous',
    tldr: 'Choisir le bon widget, réinitialiser les filtres via un compteur de version dans st.session_state + on_click, structurer avec st.columns / st.tabs / st.pyplot et bloquer les petits échantillons avec st.warning + st.stop().',
    keyTakeaways: [
      'Un widget est un appel de fonction retournant sa valeur courante ; toujours fournir value=(début, fin) pour un select_slider de plage.',
      'Pattern Reset : initialiser sous condition (if "filters_version" not in st.session_state), passer key=f"..._{v}", et incrémenter v dans un callback on_click (exécuté AVANT le rerun).',
      'st.pyplot(fig) = contrôle éditorial total (figure-clé) ; graphiques natifs = survol/zoom rapides (exploration).',
      'Onglets st.tabs(["The finding", "Explore", "Data"]) : l\'onglet 1 ouvre toujours sur le message du brief.',
      'Garde-fou petits échantillons : if len(selection) < MIN_ORDERS: st.warning(...); st.stop() — justifier MIN_ORDERS par marge d\'erreur ≈ 2 × std / sqrt(n).',
    ],
    coreConcepts: [
      {
        heading: 'Choix des Widgets',
        points: [
          'Plage ordonnée → st.select_slider/slider ; Choix multiple → st.multiselect (liste vide = tout) ; Choix unique → st.radio/segmented_control ; Booléen → st.toggle/checkbox ; Seuil → st.number_input.',
        ],
      },
    ],
    examTraps: [
      'Écrire st.session_state.filters_version = 0 sans if réinitialise le compteur à chaque clic !',
      'Un titre-message statique peut devenir FAUX sur un sous-ensemble filtré.',
    ],
  },
];
