#!/usr/bin/env node
import { Command } from 'commander';
import { runInit } from './commands/init';
import { runAssimilate } from './commands/assimilate';

const program = new Command();

program
  .name('keystone')
  .description('Drop a complete Instruction Suite into any project directory')
  .version('0.1.0');

program
  .command('init [targetDir]')
  .description('Create the Keystone Instruction Suite in a new or empty directory')
  .requiredOption('--stack <name>', 'Blueprint stack to use (e.g. typescript-web)')
  .action(async (targetDir: string | undefined, options: { stack: string }) => {
    await runInit(targetDir ?? '.', options.stack);
  });

program
  .command('assimilate [targetDir]')
  .description('Retrofit the Keystone Instruction Suite into an existing project')
  .action(async (targetDir: string | undefined) => {
    await runAssimilate(targetDir ?? '.');
  });

program.parse(process.argv);
