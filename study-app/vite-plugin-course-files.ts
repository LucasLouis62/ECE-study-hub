import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, ViteDevServer } from 'vite';

const VIRTUAL_MODULE_ID = 'virtual:course-files';
const RESOLVED_VIRTUAL_MODULE_ID = '\0' + VIRTUAL_MODULE_ID;

export interface CourseHeading {
  level: number;
  text: string;
  id: string;
}

export interface CourseFileRecord {
  id: string;
  subjectId: string;
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  fileName: string;
  relativePath: string;
  dirPath: string;
  kind: 'syllabus' | 'course' | 'lab' | 'help';
  title: string;
  duration?: string;
  sourcePdfUrl?: string;
  wordCount: number;
  readingTimeMin: number;
  headings: CourseHeading[];
  content: string;
}

const CHAPTER_TITLES: Record<string, string> = {
  // Big Data Framework
  '00.syllabus': 'Course Syllabus',
  '01.introduction-to-big-data': 'Introduction to Big Data',
  '02.containerization-and-kubernetes': 'Containerization & Kubernetes',
  '03.object-storage': 'Cloud & Object Storage',
  '04.sql-analytics': 'SQL Analytics, Parquet & DuckDB',
  '05.etl-elt-and-medallion-architecture': 'ETL/ELT, Medallion & dbt',
  '06.spark-introduction': 'Apache Spark Introduction & RDDs',
  '07.sparksql-and-dataframes': 'Spark SQL & DataFrames',
  '08.iceberg-introduction': 'Apache Iceberg Table Format',
  '09.polaris': 'Apache Polaris & Data Governance',
  '10.trino': 'Trino Distributed SQL Engine',
  '11.hop': 'Apache Hop Visual Orchestration',
  // Business Intelligence
  '01.bi-fundamentals': 'Fundamentals of Business Intelligence',
  '02.data-warehouse-fundamentals': 'Fundamentals of Data Warehouse (DW)',
  '03.dimensional-modeling-and-scd': 'Advanced Dimensional Modeling & SCD',
  '04.etl-to-olap': 'From ETL to OLAP & Data Quality',
  '05.visualization-and-kpis': 'Advanced Visualization, Power BI & KPIs',
  // Data Science
  '01.context-and-strategy': 'Context & Strategic Challenges',
  '02.how-companies-choose': 'How Companies Choose (RAG, Agents, Build vs Buy)',
  '03.data-science-fundamentals': 'Data Science Fundamentals & Feature Engineering',
  '04.supervised-ml': 'Supervised ML, Metrics & DALEX Explainability',
  '05.deep-learning-1-neural-networks': 'Deep Learning I: Neural Networks & MLP',
  '06.deep-learning-2-architectures': 'Deep Learning II: CNN, LSTM, Transformers',
  '07.unsupervised-mlops-ethics': 'Unsupervised Learning, MLOps, GDPR & AI Act',
  // Data Base
  '01.db-relational-model-ddl': 'Relational Model, DDL, Keys, Views & DML',
  '02.db-advanced-sql-algebra': 'Advanced SQL Queries & Relational Algebra',
  '03.db-constraints-triggers': 'Constraints, Assertions & Triggers',
  '04.db-transactions-isolation': 'Transactions, Isolation Levels, Deadlocks & JDBC',
  '05.db-sql-psm-procedures': 'SQL/PSM: Stored Procedures, Functions & Cursors',
  '06.db-oracle-plsql': 'Oracle PL/SQL: Triggers, %TYPE, %ROWTYPE & Cursors',
  // Data Visualization
  '01.dv-foundations-environments': 'Visual Thinking & Reproducible Python Workspaces',
  '02.dv-charts-distributions-redesign': 'Chart Encodings, Distributions & Redesigning Charts',
  '03.dv-visual-analysis-briefs': 'Visual Analysis, Testing Claims & Data Briefs',
  '04.dv-streamlit-architecture-cache': 'Streamlit Execution Model, logic.py & Caching',
  '05.dv-streamlit-filters-layout': 'Streamlit Filters, session_state Reset & Safeguards',
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function parseFrontmatter(raw: string): { content: string; duration?: string; sourcePdf?: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { content: raw };
  const fmBlock = match[1];
  const durationMatch = fmBlock.match(/duration:\s*(.+)/i);
  const pdfMatch = fmBlock.match(/sourcePdf:\s*(.+)/i);
  return {
    content: raw.slice(match[0].length),
    duration: durationMatch ? durationMatch[1].trim() : undefined,
    sourcePdf: pdfMatch ? pdfMatch[1].trim() : undefined,
  };
}

function extractHeadings(markdown: string): CourseHeading[] {
  const headings: CourseHeading[] = [];
  let inCodeBlock = false;
  const seen = new Map<string, number>();

  for (const line of markdown.split(/\r?\n/)) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;
    const match = line.match(/^(#{1,3})\s+(.+?)\s*$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/`/g, '');
      const baseId = slugify(text);
      const count = seen.get(baseId) ?? 0;
      seen.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count}`;
      headings.push({ level, text, id });
    }
  }
  return headings;
}

function rewriteRelativeAssets(markdown: string, dirPath: string): string {
  const prefix = dirPath ? `/course-assets/${dirPath}/` : `/course-assets/`;
  let out = markdown.replace(
    /!\[([^\]]*)\]\((?:\.\/)?(assets\/[^)\s]+)\)/g,
    (_, alt: string, rel: string) => `![${alt}](${prefix}${rel})`
  );
  out = out.replace(
    /(<img\b[^>]*\bsrc=["'])(?:\.\/)?(assets\/[^"']+)(["'])/gi,
    (_, before: string, rel: string, after: string) => `${before}${prefix}${rel}${after}`
  );
  return out;
}

function encodePdfSubpath(relPdf: string): string {
  return relPdf
    .replace(/\\/g, '/')
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

interface SubjectScanConfig {
  subjectId: string;
  rootDir: string;
  extraRootFiles?: string[];
  pdfDir?: string;
  ignoreDirs?: string[];
}

function parseSingleMarkdownFile(
  fullPath: string,
  rel: string,
  cfg: SubjectScanConfig
): CourseFileRecord {
  const parts = rel.split('/');
  const isRoot = parts.length === 1;
  const chapterId = isRoot ? '00.syllabus' : parts[0];
  const numMatch = chapterId.match(/^(\d+)\./);
  const chapterNumber = numMatch ? parseInt(numMatch[1], 10) : 0;
  const chapterTitle =
    CHAPTER_TITLES[chapterId] ??
    chapterId.replace(/^\d+\./, '').replace(/-/g, ' ');
  const fileName = parts[parts.length - 1];
  const dirPath = isRoot ? '' : parts.slice(0, -1).join('/');

  let kind: CourseFileRecord['kind'] = 'course';
  if (isRoot) kind = 'syllabus';
  else if (fileName.toLowerCase().startsWith('lab')) kind = 'lab';
  else if (fileName.toLowerCase().startsWith('help')) kind = 'help';

  const raw = fs.readFileSync(fullPath, 'utf-8');
  const { content: stripped, duration, sourcePdf } = parseFrontmatter(raw);
  const content = rewriteRelativeAssets(stripped, dirPath);
  const headings = extractHeadings(content);
  const h1 = headings.find((h) => h.level === 1)?.text;

  let title = h1 || fileName.replace(/\.md$/i, '');
  if (title.toLowerCase() === 'lab') {
    const pretty = fileName.replace(/\.md$/i, '').replace(/-/g, ' ');
    title = `${pretty.charAt(0).toUpperCase()}${pretty.slice(1)}`;
  }

  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const sourcePdfUrl =
    sourcePdf && cfg.pdfDir
      ? `/subject-pdfs/${cfg.subjectId}/${encodePdfSubpath(sourcePdf)}`
      : undefined;

  return {
    id: rel.replace(/\.md$/i, ''),
    subjectId: cfg.subjectId,
    chapterId,
    chapterNumber,
    chapterTitle,
    fileName,
    relativePath: rel,
    dirPath,
    kind,
    title,
    duration,
    sourcePdfUrl,
    wordCount: words,
    readingTimeMin: Math.max(1, Math.round(words / 220)),
    headings,
    content,
  };
}

function collectSubjectMarkdownFiles(cfg: SubjectScanConfig): CourseFileRecord[] {
  const results: CourseFileRecord[] = [];
  const ignoreSet = new Set(cfg.ignoreDirs || []);

  if (cfg.extraRootFiles) {
    for (const extra of cfg.extraRootFiles) {
      if (fs.existsSync(extra) && fs.statSync(extra).isFile()) {
        results.push(parseSingleMarkdownFile(extra, path.basename(extra), cfg));
      }
    }
  }

  if (fs.existsSync(cfg.rootDir)) {
    function walk(dir: string) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name === 'node_modules' || entry.name.startsWith('.') || ignoreSet.has(entry.name)) {
            continue;
          }
          walk(fullPath);
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
          const rel = path.relative(cfg.rootDir, fullPath).replace(/\\/g, '/');
          results.push(parseSingleMarkdownFile(fullPath, rel, cfg));
        }
      }
    }
    walk(cfg.rootDir);
  }

  const kindOrder: Record<CourseFileRecord['kind'], number> = {
    syllabus: 0,
    course: 1,
    lab: 2,
    help: 3,
  };

  results.sort((a, b) => {
    if (a.chapterNumber !== b.chapterNumber) return a.chapterNumber - b.chapterNumber;
    if (kindOrder[a.kind] !== kindOrder[b.kind]) return kindOrder[a.kind] - kindOrder[b.kind];
    return a.fileName.localeCompare(b.fileName);
  });

  return results;
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const map: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
  };
  return map[ext] || 'application/octet-stream';
}

function copyMatchingRecursive(srcRoot: string, destRoot: string, regex: RegExp, ignoreDirs?: Set<string>) {
  if (!fs.existsSync(srcRoot)) return;
  const entries = fs.readdirSync(srcRoot, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcRoot, entry.name);
    const destPath = path.join(destRoot, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.') || ignoreDirs?.has(entry.name)) {
        continue;
      }
      copyMatchingRecursive(srcPath, destPath, regex, ignoreDirs);
    } else if (regex.test(entry.name)) {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function courseFilesPlugin(courseRootDir: string): Plugin {
  const resolvedRoot = path.resolve(courseRootDir);
  // Support Big Data either inside "Big data" subfolder (user reorganized) or at root
  const bigDataSubdir = path.join(resolvedRoot, 'Big data');
  const bigDataRoot = fs.existsSync(bigDataSubdir) ? bigDataSubdir : resolvedRoot;
  const rootSyllabus = path.join(resolvedRoot, 'README.md');

  const biRoot = path.join(resolvedRoot, 'Business Intelligence');
  const biMarkdownRoot = path.join(biRoot, 'markdown');

  const dsRoot = path.join(resolvedRoot, 'Data Science');
  const dsMarkdownRoot = path.join(dsRoot, 'markdown');

  const dbRoot = path.join(resolvedRoot, 'Data Base');
  const dbMarkdownRoot = path.join(dbRoot, 'markdown');

  const dvRoot = path.join(resolvedRoot, 'Data vizualisation');
  const dvMarkdownRoot = path.join(dvRoot, 'markdown');

  const subjects: SubjectScanConfig[] = [
    {
      subjectId: 'big-data',
      rootDir: bigDataRoot,
      extraRootFiles: bigDataRoot !== resolvedRoot ? [rootSyllabus] : [],
      ignoreDirs: ['Business Intelligence', 'Data Science', 'Data Base', 'Data vizualisation'],
    },
    {
      subjectId: 'business-intelligence',
      rootDir: biMarkdownRoot,
      pdfDir: biRoot,
    },
    {
      subjectId: 'data-science',
      rootDir: dsMarkdownRoot,
      pdfDir: dsRoot,
    },
    {
      subjectId: 'data-base',
      rootDir: dbMarkdownRoot,
      pdfDir: dbRoot,
    },
    {
      subjectId: 'data-visualization',
      rootDir: dvMarkdownRoot,
      pdfDir: dvRoot,
    },
  ];

  const pdfDirBySubject: Record<string, string> = {
    'business-intelligence': biRoot,
    'data-science': dsRoot,
    'data-base': dbRoot,
  };

  return {
    name: 'vite-plugin-course-files',
    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_MODULE_ID;
      }
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_MODULE_ID) {
        const files = subjects.flatMap((s) => collectSubjectMarkdownFiles(s));
        return `export const courseFiles = ${JSON.stringify(files)};`;
      }
    },
    configureServer(server: ViteDevServer) {
      // Serve Big Data course image assets live (from Big data/ or root fallback)
      server.middlewares.use('/course-assets', (req, res, next) => {
        const reqPath = decodeURIComponent((req.url || '').split('?')[0]);
        for (const base of [bigDataRoot, resolvedRoot]) {
          const target = path.resolve(base, '.' + reqPath);
          if (!target.startsWith(base)) continue;
          if (fs.existsSync(target) && fs.statSync(target).isFile()) {
            res.setHeader('Content-Type', getMimeType(target));
            fs.createReadStream(target).pipe(res);
            return;
          }
        }
        next();
      });

      // Serve original subject PDFs live (supports nested subdirs like Course/ and Lab/)
      server.middlewares.use('/subject-pdfs', (req, res, next) => {
        const reqPath = decodeURIComponent((req.url || '').split('?')[0]).replace(/^\/+/, '');
        const [subjectId, ...rest] = reqPath.split('/');
        const baseDir = pdfDirBySubject[subjectId];
        if (!baseDir || rest.length === 0) {
          next();
          return;
        }
        const target = path.resolve(baseDir, rest.join('/'));
        if (!target.startsWith(baseDir)) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }
        if (fs.existsSync(target) && fs.statSync(target).isFile()) {
          res.setHeader('Content-Type', getMimeType(target));
          fs.createReadStream(target).pipe(res);
          return;
        }
        next();
      });

      server.middlewares.use('/api/gemini/status', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ serverKeyConfigured: Boolean(process.env.GEMINI_API_KEY) }));
      });

      server.middlewares.use('/api/gemini/chat', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }
        const serverKey = process.env.GEMINI_API_KEY;
        if (!serverKey) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'No server-side GEMINI_API_KEY configured in .env' }));
          return;
        }
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const body = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
            model?: string;
            payload?: unknown;
          };
          const model = body.model || 'gemini-3.6-flash';
          const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(serverKey)}`;
          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body.payload),
          });
          const text = await response.text();
          res.statusCode = response.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(text);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: String(err) }));
        }
      });

      server.watcher.on('error', () => {
        // Ignore transient Windows/OneDrive EBUSY locks
      });
      server.watcher.add(path.join(resolvedRoot, '**/*.md'));
      server.watcher.on('change', (filePath) => {
        if (filePath.endsWith('.md') && filePath.startsWith(resolvedRoot)) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MODULE_ID);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
            server.ws.send({ type: 'full-reload' });
          }
        }
      });
    },
    closeBundle() {
      const distAssets = path.resolve(process.cwd(), 'dist', 'course-assets');
      copyMatchingRecursive(
        bigDataRoot,
        distAssets,
        /\.(png|jpe?g|svg|gif|webp)$/i,
        new Set(['Business Intelligence', 'Data Science', 'Data Base', 'Data vizualisation'])
      );
      // Copy original PDFs recursively per subject so "Original PDF" works in static builds
      for (const [subjectId, dir] of Object.entries(pdfDirBySubject)) {
        const destPdfDir = path.resolve(process.cwd(), 'dist', 'subject-pdfs', subjectId);
        copyMatchingRecursive(dir, destPdfDir, /\.pdf$/i, new Set(['markdown']));
      }
    },
  };
}
