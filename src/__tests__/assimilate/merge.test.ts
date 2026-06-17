import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { mergeFile } from '../../assimilate/merge';

let tmpDir: string;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-merge-'));
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('writes sections directly when file does not exist', () => {
  const filePath = path.join(tmpDir, 'NEW.md');
  mergeFile(filePath, '# New content');
  expect(fs.readFileSync(filePath, 'utf-8')).toBe('# New content');
});

test('creates missing parent directories for new file', () => {
  const filePath = path.join(tmpDir, 'memory', 'MEMORY.md');
  mergeFile(filePath, '# Memory');
  expect(fs.existsSync(filePath)).toBe(true);
});

test('appends keystone block to existing file with no prior block', () => {
  const filePath = path.join(tmpDir, 'CLAUDE.md');
  fs.writeFileSync(filePath, '# My existing CLAUDE.md', 'utf-8');

  mergeFile(filePath, '## Keystone sections');
  const result = fs.readFileSync(filePath, 'utf-8');

  expect(result).toContain('# My existing CLAUDE.md');
  expect(result).toContain('<!-- keystone:begin -->');
  expect(result).toContain('## Keystone sections');
  expect(result).toContain('<!-- keystone:end -->');
});

test('original content appears before the keystone block', () => {
  const filePath = path.join(tmpDir, 'CLAUDE.md');
  fs.writeFileSync(filePath, '# Original', 'utf-8');
  mergeFile(filePath, '## Added');

  const result = fs.readFileSync(filePath, 'utf-8');
  const beginIdx = result.indexOf('<!-- keystone:begin -->');
  const originalIdx = result.indexOf('# Original');
  expect(originalIdx).toBeLessThan(beginIdx);
});

test('replaces existing keystone block on second run (idempotent)', () => {
  const filePath = path.join(tmpDir, 'CLAUDE.md');
  fs.writeFileSync(filePath, '# Original', 'utf-8');

  mergeFile(filePath, '## First sections');
  mergeFile(filePath, '## Second sections');

  const result = fs.readFileSync(filePath, 'utf-8');
  expect(result).toContain('## Second sections');
  expect(result).not.toContain('## First sections');

  // Only one keystone block
  const blockCount = (result.match(/<!-- keystone:begin -->/g) ?? []).length;
  expect(blockCount).toBe(1);
});

test('original content is preserved after idempotent re-run', () => {
  const filePath = path.join(tmpDir, 'CLAUDE.md');
  fs.writeFileSync(filePath, '# My existing content', 'utf-8');
  mergeFile(filePath, '## First');
  mergeFile(filePath, '## Second');

  const result = fs.readFileSync(filePath, 'utf-8');
  expect(result).toContain('# My existing content');
});
