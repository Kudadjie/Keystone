import * as fs from 'fs';
import * as path from 'path';
import Handlebars from 'handlebars';

export interface BlueprintContext {
  project_name: string;
  stack: string;
  year: number;
  author: string;
}

export interface RenderOptions {
  /** When true, skip files that already exist in targetDir (used by assimilate). */
  skipExisting?: boolean;
}

export async function renderBlueprint(
  blueprintName: string,
  targetDir: string,
  context: BlueprintContext,
  options: RenderOptions = {}
): Promise<void> {
  const sourceDir = path.join(__dirname, '..', 'blueprints', blueprintName);

  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Blueprint "${blueprintName}" not found at ${sourceDir}`);
  }

  walkAndRender(sourceDir, targetDir, context, options);
}

function walkAndRender(
  sourceDir: string,
  targetDir: string,
  context: BlueprintContext,
  options: RenderOptions
): void {
  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name.startsWith('_')) continue;

    const sourcePath = path.join(sourceDir, entry.name);
    const targetPath = path.join(targetDir, entry.name);

    if (entry.isDirectory()) {
      fs.mkdirSync(targetPath, { recursive: true });
      walkAndRender(sourcePath, targetPath, context, options);
    } else {
      if (options.skipExisting && fs.existsSync(targetPath)) continue;
      const raw = fs.readFileSync(sourcePath, 'utf-8');
      const rendered = Handlebars.compile(raw)(context);
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.writeFileSync(targetPath, rendered, 'utf-8');
    }
  }
}
