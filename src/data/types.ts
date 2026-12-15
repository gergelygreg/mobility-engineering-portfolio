export interface TestDesign {
  id: string; group: string; title: string; type: string; objective: string;
  pre: string; fixture: string; steps: string[]; oracles: string[]; expected: string; scope: string;
}
export interface EngineeringCase extends TestDesign { project: string; priority: string }
export interface AcademicCase extends TestDesign { status: string }
export interface VisualDiagram { id: string; title: string; kind: string; areas: string[]; cases: string[]; description: string; file: string; svg: string }
export interface RunCase { id: string; kind: string; status: string; reason?: string | null }
export interface TraceFrame { ms: number; id: string; data: string }
export interface RunSnapshot { timestamp: string; python: string; pytest: string; duration: number; cases: RunCase[]; traces: Record<string, TraceFrame[]>; scope: string }
