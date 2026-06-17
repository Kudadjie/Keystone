import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { backupFiles } from '../../assimilate/backup';

let tmpDir: string;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-backup-'));
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('copies existing files into .keystone-backup/<timestamp>/', () => {
  fs.writeFileSync(path.join(tmpDir, 'CLAUDE.md'), '# Original', 'utf-8');
  fs.writeFileSync(path.join(tmpDir, 'AGENTS.md'), '# Agents', 'utf-8');

  const backupDir = backupFiles(tmpDir, ['CLAUDE.md', 'AGENTS.md']);

  expect(fs.existsSync(path.join(backupDir, 'CLAUDE.md'))).toBe(true);
  expect(fs.existsSync(path.join(backupDir, 'AGENTS.md'))).toBe(true);
  expect(fs.readFileSync(path.join(backupDir, 'CLAUDE.md'), 'utf-8')).toBe('# Original');
});

test('original files are untouched after backup', () => {
  fs.writeFileSync(path.join(tmpDir, 'CLAUDE.md'), '# Original', 'utf-8');
  backupFiles(tmpDir, ['CLAUDE.md']);
  expect(fs.readFileSync(path.join(tmpDir, 'CLAUDE.md'), 'utf-8')).toBe('# Original');
});

test('silently skips missing files', () => {
  fs.writeFileSync(path.join(tmpDir, 'CLAUDE.md'), '# Present', 'utf-8');
  const backupDir = backupFiles(tmpDir, ['CLAUDE.md', 'MISSING.md']);

  expect(fs.existsSync(path.join(backupDir, 'CLAUDE.md'))).toBe(true);
  expect(fs.existsSync(path.join(backupDir, 'MISSING.md'))).toBe(false);
});

test('backup dir lives inside .keystone-backup/', () => {
  fs.writeFileSync(path.join(tmpDir, 'CLAUDE.md'), '# x', 'utf-8');
  const backupDir = backupFiles(tmpDir, ['CLAUDE.md']);
  expect(backupDir).toContain('.keystone-backup');
});

test('preserves relative paths for nested files', () => {
  fs.mkdirSync(path.join(tmpDir, 'memory'), { recursive: true });
  fs.writeFileSync(path.join(tmpDir, 'memory', 'MEMORY.md'), '# Memory', 'utf-8');

  const backupDir = backupFiles(tmpDir, ['memory/MEMORY.md']);
  expect(fs.existsSync(path.join(backupDir, 'memory', 'MEMORY.md'))).toBe(true);
});

test('returns backupDir path even when no files exist to copy', () => {
  const backupDir = backupFiles(tmpDir, ['NONEXISTENT.md']);
  expect(typeof backupDir).toBe('string');
});
