/// <reference types="vite/client" />

declare module 'virtual:course-files' {
  import type { CourseFileRecord } from '../vite-plugin-course-files';
  export const courseFiles: CourseFileRecord[];
}
