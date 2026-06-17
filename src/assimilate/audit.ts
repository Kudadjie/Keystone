import * as fs from 'fs';
import * as path from 'path';

export interface Gap {
  file: string;
  missingSections: string[];
}

export interface AuditReport {
  present: string[];
  missing: string[];
  gaps: Gap[];
}

interface FileSpec {
  requiredSections: Array<{ name: string; pattern: RegExp }>;
}

const REQUIRED_FILES: Record<string, string[]> = {
  _all: ['ARCHITECTURE.md', 'CLAUDE.md', 'AGENTS.md', 'memory/MEMORY.md', 'CONTEXT.md'],
};

const FILE_SPECS: Record<string, FileSpec> = {
  'ARCHITECTURE.md': {
    requiredSections: [
      { name: 'abstraction boundary clause (do not / never)', pattern: /do not|never/i },
    ],
  },
  'CLAUDE.md': {
    requiredSections: [
      { name: 'session start protocol', pattern: /session start/i },
      { name: 'session end protocol', pattern: /session end/i },
      { name: 'model routing', pattern: /haiku|sonnet|opus/i },
    ],
  },
  'AGENTS.md': {
    requiredSections: [],
  },
  'memory/MEMORY.md': {
    requiredSections: [],
  },
  'CONTEXT.md': {
    requiredSections: [],
  },
};

export function auditProject(targetDir: string, _stack: string): AuditReport {
  const requiredFiles = REQUIRED_FILES['_all'];
  const present: string[] = [];
  const missing: string[] = [];
  const gaps: Gap[] = [];

  for (const file of requiredFiles) {
    const filePath = path.join(targetDir, file);
    if (!fs.existsSync(filePath)) {
      missing.push(file);
      continue;
    }

    present.push(file);

    const spec = FILE_SPECS[file];
    if (!spec || spec.requiredSections.length === 0) continue;

    const content = fs.readFileSync(filePath, 'utf-8');
    const missingSections = spec.requiredSections
      .filter((s) => !s.pattern.test(content))
      .map((s) => s.name);

    if (missingSections.length > 0) {
      gaps.push({ file, missingSections });
    }
  }

  return { present, missing, gaps };
}
