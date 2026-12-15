import engineering from '../../catalogue.json';
import academic from '../../thesis-catalogue.json';
import visual from '../../visual-catalogue.json';
import report from '../../automotive-lab/results/results.json';
import type { EngineeringCase, AcademicCase, VisualDiagram, RunSnapshot } from './types';

// Vite loads the original SVG source at build time; all drawings remain offline-capable.
const svgFiles = import.meta.glob('../../assets/diagrams/*.svg', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
export const fullCases: EngineeringCase[] = engineering.tests;
export const groupMeta: Record<string, string[]> = engineering.groups;
export const piTests: AcademicCase[] = academic.tests;
export const piGroups: Record<string, string[]> = academic.groups;
export const visuals: VisualDiagram[] = visual.diagrams.map(d => {
  const svg = svgFiles['../../' + d.file];
  if (!svg) throw new Error('Missing diagram: ' + d.file);
  return { ...d, svg };
});
export const visualPhotos = visual.photos;
export const visualLinks = visual.linkOnly;
export const labRunSnapshot: RunSnapshot = report;
