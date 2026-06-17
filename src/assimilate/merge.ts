import * as fs from 'fs';
import * as path from 'path';

const BLOCK_BEGIN = '<!-- keystone:begin -->';
const BLOCK_END = '<!-- keystone:end -->';

export function mergeFile(existingPath: string, keystoneSections: string): void {
  const block = `\n---\n${BLOCK_BEGIN}\n${keystoneSections}\n${BLOCK_END}\n`;

  if (!fs.existsSync(existingPath)) {
    fs.mkdirSync(path.dirname(existingPath), { recursive: true });
    fs.writeFileSync(existingPath, keystoneSections, 'utf-8');
    return;
  }

  const current = fs.readFileSync(existingPath, 'utf-8');
  const beginIdx = current.indexOf(BLOCK_BEGIN);

  if (beginIdx === -1) {
    // No prior keystone block — append
    fs.writeFileSync(existingPath, current + block, 'utf-8');
  } else {
    // Replace the existing block (idempotent)
    const endIdx = current.indexOf(BLOCK_END, beginIdx);
    if (endIdx === -1) {
      // Malformed block — append a new one anyway
      fs.writeFileSync(existingPath, current + block, 'utf-8');
    } else {
      const before = current.slice(0, beginIdx - '---\n'.length).trimEnd();
      const after = current.slice(endIdx + BLOCK_END.length);
      fs.writeFileSync(existingPath, before + block + after, 'utf-8');
    }
  }
}
