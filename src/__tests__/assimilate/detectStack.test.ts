import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { detectStack, UnknownStackError } from '../../assimilate/detectStack';

let tmpDir: string;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-detect-'));
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

function writePkg(deps: Record<string, string> = {}) {
  fs.writeFileSync(
    path.join(tmpDir, 'package.json'),
    JSON.stringify({ dependencies: deps }),
    'utf-8'
  );
}

test('detects typescript-web when next is in dependencies', () => {
  writePkg({ next: '^14.0.0', react: '^18.0.0' });
  expect(detectStack(tmpDir)).toBe('typescript-web');
});

test('detects typescript-node when package.json exists without next', () => {
  writePkg({ express: '^4.0.0' });
  expect(detectStack(tmpDir)).toBe('typescript-node');
});

test('detects fastapi-py from pyproject.toml with fastapi', () => {
  fs.writeFileSync(path.join(tmpDir, 'pyproject.toml'), '[tool.poetry]\nfastapi = "^0.100"', 'utf-8');
  expect(detectStack(tmpDir)).toBe('fastapi-py');
});

test('detects cli-py from pyproject.toml without fastapi', () => {
  fs.writeFileSync(path.join(tmpDir, 'pyproject.toml'), '[tool.poetry]\nclick = "^8.0"', 'utf-8');
  expect(detectStack(tmpDir)).toBe('cli-py');
});

test('detects fastapi-py from setup.py with fastapi', () => {
  fs.writeFileSync(path.join(tmpDir, 'setup.py'), 'install_requires=["fastapi"]', 'utf-8');
  expect(detectStack(tmpDir)).toBe('fastapi-py');
});

test('detects go-service from go.mod', () => {
  fs.writeFileSync(path.join(tmpDir, 'go.mod'), 'module example.com/myapp\ngo 1.21', 'utf-8');
  expect(detectStack(tmpDir)).toBe('go-service');
});

test('detects rust-service from Cargo.toml', () => {
  fs.writeFileSync(path.join(tmpDir, 'Cargo.toml'), '[package]\nname = "myapp"', 'utf-8');
  expect(detectStack(tmpDir)).toBe('rust-service');
});

test('throws UnknownStackError for empty directory', () => {
  expect(() => detectStack(tmpDir)).toThrow(UnknownStackError);
});

test('UnknownStackError message lists what was checked', () => {
  expect(() => detectStack(tmpDir)).toThrow(/package\.json/);
});

test('package.json takes priority over go.mod', () => {
  writePkg({ next: '^14.0.0' });
  fs.writeFileSync(path.join(tmpDir, 'go.mod'), 'module example.com/myapp', 'utf-8');
  expect(detectStack(tmpDir)).toBe('typescript-web');
});
