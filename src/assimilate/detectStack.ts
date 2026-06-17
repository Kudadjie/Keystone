import * as fs from 'fs';
import * as path from 'path';

export class UnknownStackError extends Error {
  constructor(targetDir: string) {
    super(
      `Could not detect stack in "${targetDir}". ` +
        `Checked: package.json (next dep → typescript-web, no next → typescript-node), ` +
        `pyproject.toml / setup.py (fastapi dep → fastapi-py, else → cli-py), ` +
        `go.mod (→ go-service), Cargo.toml (→ rust-service).`
    );
    this.name = 'UnknownStackError';
  }
}

export function detectStack(targetDir: string): string {
  const pkg = path.join(targetDir, 'package.json');
  if (fs.existsSync(pkg)) {
    const raw = fs.readFileSync(pkg, 'utf-8');
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      // malformed package.json — fall through to next signal
    }
    const deps = {
      ...((parsed.dependencies as Record<string, unknown>) ?? {}),
      ...((parsed.devDependencies as Record<string, unknown>) ?? {}),
    };
    return 'next' in deps ? 'typescript-web' : 'typescript-node';
  }

  for (const pyFile of ['pyproject.toml', 'setup.py']) {
    const pyPath = path.join(targetDir, pyFile);
    if (fs.existsSync(pyPath)) {
      const content = fs.readFileSync(pyPath, 'utf-8');
      return content.toLowerCase().includes('fastapi') ? 'fastapi-py' : 'cli-py';
    }
  }

  if (fs.existsSync(path.join(targetDir, 'go.mod'))) return 'go-service';
  if (fs.existsSync(path.join(targetDir, 'Cargo.toml'))) return 'rust-service';

  throw new UnknownStackError(targetDir);
}
