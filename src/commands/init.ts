import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import chalk from 'chalk';
import { renderBlueprint } from '../blueprints/engine';

export async function runInit(targetDir: string, stack: string): Promise<void> {
  const resolvedPath = path.resolve(targetDir);
  fs.mkdirSync(resolvedPath, { recursive: true });
  console.log(chalk.cyan(`Keystone: initialising ${chalk.bold(stack)} suite in ${resolvedPath}`));

  const context = {
    project_name: path.basename(resolvedPath),
    stack,
    year: new Date().getFullYear(),
    author: os.userInfo().username,
  };

  await renderBlueprint(stack, resolvedPath, context);
  console.log(chalk.green('Keystone: done.'));
  process.exit(0);
}
