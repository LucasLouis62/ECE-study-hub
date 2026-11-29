import type { CourseFile, SubjectBundle } from '../types';

const DB_NAME = 'ece_study_hub_custom_courses_db';
const DB_VERSION = 1;
const STORE_NAME = 'custom_courses';

export interface CustomCourseRecord {
  id: string;
  subject: SubjectBundle;
  files: CourseFile[];
  /** Optional map of fileId -> original uploaded PDF Blob (kept in IndexedDB!) */
  pdfBlobs?: Record<string, Blob>;
  createdAt: number;
}

export interface ExportableCoursePack {
  format: 'ece-study-hub-course-pack-v1';
  exportedAt: string;
  subject: SubjectBundle;
  files: CourseFile[];
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

/**
 * Hydrates stored PDF Blobs into live browser object URLs so "Original PDF" works offline.
 */
export function hydrateCustomCourseFiles(record: CustomCourseRecord): CourseFile[] {
  const blobs = record.pdfBlobs || {};
  return record.files.map((file) => {
    const blob = blobs[file.id];
    if (blob instanceof Blob) {
      return {
        ...file,
        sourcePdfUrl: URL.createObjectURL(blob),
      };
    }
    return {
      ...file,
      sourcePdfUrl: file.sourcePdfUrl?.startsWith('blob:') ? undefined : file.sourcePdfUrl,
    };
  });
}

export async function loadAllCustomCourses(): Promise<CustomCourseRecord[]> {
  try {
    const db = await openDB();
    return await new Promise<CustomCourseRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const records = (req.result as CustomCourseRecord[]) || [];
        records.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        resolve(records);
      };
      req.onerror = () => reject(req.error || new Error('Failed to load custom courses'));
    });
  } catch (err) {
    console.warn('IndexedDB unavailable or empty:', err);
    return [];
  }
}

export async function saveCustomCourse(record: CustomCourseRecord): Promise<void> {
  const db = await openDB();
  // Strip transient blob: URLs before saving; Blobs themselves are stored in pdfBlobs
  const sanitizedFiles = record.files.map((f) => ({
    ...f,
    sourcePdfUrl: f.sourcePdfUrl?.startsWith('blob:') ? undefined : f.sourcePdfUrl,
  }));
  const toStore: CustomCourseRecord = {
    ...record,
    files: sanitizedFiles,
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(toStore);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to save custom course to IndexedDB'));
  });
}

export async function deleteCustomCourse(id: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to delete custom course from IndexedDB'));
  });
}

export function exportCoursePackToFile(record: CustomCourseRecord): void {
  const pack: ExportableCoursePack = {
    format: 'ece-study-hub-course-pack-v1',
    exportedAt: new Date().toISOString(),
    subject: { ...record.subject, isCustom: true },
    files: record.files.map((f) => ({
      ...f,
      sourcePdfUrl: undefined,
    })),
  };
  const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${record.subject.id}.course-pack.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseImportedCoursePack(file: File): Promise<CustomCourseRecord> {
  const raw = await file.text();
  const parsed = JSON.parse(raw) as Partial<ExportableCoursePack>;
  if (
    parsed.format !== 'ece-study-hub-course-pack-v1' ||
    !parsed.subject ||
    !Array.isArray(parsed.files)
  ) {
    throw new Error('Invalid course pack JSON. Expected an exported ECE Study Hub .course-pack.json file.');
  }
  const uniqueId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const subject: SubjectBundle = {
    ...parsed.subject,
    id: uniqueId,
    status: 'active',
    isCustom: true,
    createdAt: Date.now(),
  };
  const files: CourseFile[] = parsed.files.map((f) => ({
    ...f,
    subjectId: uniqueId,
    sourcePdfUrl: undefined,
  }));
  return {
    id: uniqueId,
    subject,
    files,
    createdAt: Date.now(),
  };
}
