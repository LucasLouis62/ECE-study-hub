import type { CourseHeading } from '../../types';
import { COURSES_FR_PART1 } from './part1';
import { COURSES_FR_PART2 } from './part2';
import { COURSES_FR_PART3 } from './part3';
import { COURSES_FR_PART4 } from './part4';

export interface TranslatedCourse {
  title: string;
  content: string;
}

export const COURSES_FR: Record<string, TranslatedCourse> = {
  ...COURSES_FR_PART1,
  ...COURSES_FR_PART2,
  ...COURSES_FR_PART3,
  ...COURSES_FR_PART4,
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function extractMarkdownHeadings(markdown: string): CourseHeading[] {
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
