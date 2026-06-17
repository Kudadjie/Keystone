import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import chalk from 'chalk';
import { detectStack, UnknownStackError } from '../assimilate/detectStack';
import { backupFiles } from '../assimilate/backup';
import { auditProject } from '../assimilate/audit';
import { mergeFile } from '../assimilate/merge';
import { renderBlueprint } from '../blueprints/engine';

const INSTRUCTION_FILES = [
  'ARCHITECTURE.md',
  'CLAUDE.md',
  '.cursorrules',
  'AGENTS.md',
  'CONTEXT.md',
  'memory/MEMORY.md',
  'memory/build_progress.md',
  'memory/decisions.md',
];

// Minimal Keystone sections injected into an existing CLAUDE.md that is missing them
const CLAUDE_KEYSTONE_SECTIONS = `## Session Start Protocol

At the start of every session:
1. Read \`CONTEXT.md\` for the volatile resume hint.
2. Read the latest 3 entries in \`memory/decisions.md\`.
3. Check \`memory/build_progress.md\` against reality.

## Session End Protocol

Update \`CONTEXT.md\` with: Current Task, Key Decisions (max 3), Next Steps (max 3). Keep under 20 lines.

## Model Routing

- Haiku — lookups, short summaries
- Sonnet — feature implementation (default)
- Opus — architecture decisions, cross-cutting changes

## Do Not Bypass

- Do not bypass the abstraction boundaries defined in \`ARCHITECTURE.md\`.
- Do not write code that is not traceable to a numbered prompt in \`prompts/\`.`;

export async function runAssimilate(targetDir: string): Promise<void> {
  const resolvedPath = path.resolve(targetDir);

  // 1. Detect stack
  let stack: string;
  try {
    stack = detectStack(resolvedPath);
  } catch (err) {
    if (err instanceof UnknownStackError) {
      console.error(chalk.red(`Keystone: ${err.message}`));
      process.exit(1);
    }
    throw err;
  }
  console.log(chalk.cyan(`Keystone: detected stack → ${chalk.bold(stack)}`));

  // 2. Backup files that will be touched (before any writes)
  backupFiles(resolvedPath, INSTRUCTION_FILES);

  // 3. Audit existing state
  const report = auditProject(resolvedPath, stack);

  console.log(chalk.bold('\nAudit:'));
  for (const f of report.present) console.log(chalk.green(`  ✓  ${f}`));
  for (const f of report.missing) console.log(chalk.red(`  ✗  ${f}`));
  for (const g of report.gaps) {
    console.log(chalk.yellow(`  ⚠  ${g.file} — missing: ${g.missingSections.join(', ')}`));
  }

  const context = {
    project_name: path.basename(resolvedPath),
    stack,
    year: new Date().getFullYear(),
    author: os.userInfo().username,
  };

  // 4. Render blueprint with skipExisting — only writes files that are absent
  let blueprintRendered = false;
  if (report.missing.length > 0) {
    try {
      await renderBlueprint(stack, resolvedPath, context, { skipExisting: true });
      blueprintRendered = true;
    } catch {
      // Blueprint not available for this stack — fall back to writing each missing file individually
      for (const file of report.missing) {
        const filePath = path.join(resolvedPath, file);
        if (!fs.existsSync(filePath)) {
          mergeFile(filePath, `# ${path.basename(file)}\n\nAdded by Keystone assimilate.\n`);
        }
      }
    }
  }

  // 5. Merge missing sections into files that exist but have gaps
  let merged = 0;
  for (const gap of report.gaps) {
    if (gap.file === 'CLAUDE.md') {
      mergeFile(path.join(resolvedPath, 'CLAUDE.md'), CLAUDE_KEYSTONE_SECTIONS);
      merged++;
    }
  }

  // Re-audit to count what was actually added
  const after = auditProject(resolvedPath, stack);
  const added = report.missing.length - after.missing.length;

  // 6. Summary
  console.log(chalk.bold('\nSummary:'));
  console.log(`  Files added:   ${added}${blueprintRendered ? ' (from blueprint)' : ''}`);
  console.log(`  Files merged:  ${merged}`);
  console.log(chalk.green('\nKeystone: assimilate complete.'));
  process.exit(0);
}
