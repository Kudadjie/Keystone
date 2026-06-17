import * as fs from 'fs';
import * as path from 'path';
import chalk from 'chalk';

export function backupFiles(targetDir: string, files: string[]): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(targetDir, '.keystone-backup', timestamp);

  let count = 0;
  for (const file of files) {
    const src = path.join(targetDir, file);
    if (!fs.existsSync(src)) continue;

    const dest = path.join(backupDir, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    count++;
  }

  if (count > 0) {
    console.log(chalk.dim(`Keystone: backed up ${count} file(s) → ${backupDir}`));
  }

  return backupDir;
}
