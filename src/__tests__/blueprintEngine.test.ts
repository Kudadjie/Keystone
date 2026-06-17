import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { renderBlueprint, BlueprintContext } from '../blueprints/engine';

const context: BlueprintContext = {
  project_name: 'my-project',
  stack: 'fixture',
  year: 2024,
  author: 'testuser',
};

let tmpDir: string;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'keystone-test-'));
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('renders index.md with project_name, stack, and year', async () => {
  await renderBlueprint('fixture', tmpDir, context);

  const content = fs.readFileSync(path.join(tmpDir, 'index.md'), 'utf-8');
  expect(content).toContain('my-project');
  expect(content).toContain('fixture');
  expect(content).toContain('2024');
});

test('renders nested/note.txt with author', async () => {
  await renderBlueprint('fixture', tmpDir, context);

  const content = fs.readFileSync(path.join(tmpDir, 'nested', 'note.txt'), 'utf-8');
  expect(content).toContain('testuser');
});

test('does not leave unrendered Handlebars tokens', async () => {
  await renderBlueprint('fixture', tmpDir, context);

  const index = fs.readFileSync(path.join(tmpDir, 'index.md'), 'utf-8');
  const note = fs.readFileSync(path.join(tmpDir, 'nested', 'note.txt'), 'utf-8');
  expect(index).not.toMatch(/\{\{/);
  expect(note).not.toMatch(/\{\{/);
});

test('throws for unknown blueprint', async () => {
  await expect(renderBlueprint('nonexistent', tmpDir, context)).rejects.toThrow(
    /Blueprint "nonexistent" not found/
  );
});
