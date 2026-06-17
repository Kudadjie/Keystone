import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { auditProject } from '../../assimilate/audit';

let tmpDir: string;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-audit-'));
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

function write(file: string, content: string) {
  const full = path.join(tmpDir, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf-8');
}

test('reports all files as missing on empty directory', () => {
  const report = auditProject(tmpDir, 'typescript-web');
  expect(report.missing).toContain('ARCHITECTURE.md');
  expect(report.missing).toContain('CLAUDE.md');
  expect(report.missing).toContain('AGENTS.md');
  expect(report.missing).toContain('memory/MEMORY.md');
  expect(report.missing).toContain('CONTEXT.md');
  expect(report.present).toHaveLength(0);
  expect(report.gaps).toHaveLength(0);
});

test('reports present files correctly', () => {
  write('ARCHITECTURE.md', '# Arch\n\nNever call Prisma directly.\n');
  write('CONTEXT.md', '# Context\n');
  const report = auditProject(tmpDir, 'typescript-web');
  expect(report.present).toContain('ARCHITECTURE.md');
  expect(report.present).toContain('CONTEXT.md');
  expect(report.missing).not.toContain('ARCHITECTURE.md');
});

test('detects gaps in CLAUDE.md missing session start', () => {
  write('CLAUDE.md', '## Model Routing\nHaiku: lookups\n## Session End Protocol\nUpdate CONTEXT.md');
  const report = auditProject(tmpDir, 'typescript-web');
  const gap = report.gaps.find((g) => g.file === 'CLAUDE.md');
  expect(gap).toBeDefined();
  expect(gap?.missingSections).toContain('session start protocol');
});

test('detects gaps in CLAUDE.md missing session end', () => {
  write('CLAUDE.md', '## Session Start Protocol\nRead CONTEXT.md\n## Model Routing\nSonnet: default');
  const report = auditProject(tmpDir, 'typescript-web');
  const gap = report.gaps.find((g) => g.file === 'CLAUDE.md');
  expect(gap?.missingSections).toContain('session end protocol');
});

test('detects gaps in CLAUDE.md missing model routing', () => {
  write('CLAUDE.md', '## Session Start Protocol\nRead it.\n## Session End Protocol\nUpdate it.');
  const report = auditProject(tmpDir, 'typescript-web');
  const gap = report.gaps.find((g) => g.file === 'CLAUDE.md');
  expect(gap?.missingSections).toContain('model routing');
});

test('no gaps for a fully compliant CLAUDE.md', () => {
  write(
    'CLAUDE.md',
    '## Session Start Protocol\nRead CONTEXT.md.\n## Session End Protocol\nUpdate CONTEXT.md.\n## Model Routing\nHaiku / Sonnet / Opus'
  );
  const report = auditProject(tmpDir, 'typescript-web');
  const gap = report.gaps.find((g) => g.file === 'CLAUDE.md');
  expect(gap).toBeUndefined();
});

test('detects abstraction boundary gap in ARCHITECTURE.md', () => {
  write('ARCHITECTURE.md', '# Architecture\n\nThis is some description with no constraints.');
  const report = auditProject(tmpDir, 'typescript-web');
  const gap = report.gaps.find((g) => g.file === 'ARCHITECTURE.md');
  expect(gap).toBeDefined();
  expect(gap?.missingSections[0]).toMatch(/abstraction boundary/i);
});

test('no gap in ARCHITECTURE.md when it contains "never"', () => {
  write('ARCHITECTURE.md', '# Architecture\n\nNever call Prisma from a component.\n');
  const report = auditProject(tmpDir, 'typescript-web');
  const gap = report.gaps.find((g) => g.file === 'ARCHITECTURE.md');
  expect(gap).toBeUndefined();
});
