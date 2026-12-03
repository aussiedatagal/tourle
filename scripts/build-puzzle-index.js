// Lists every published puzzle date per level in public/puzzles/index.json,
// so the game can find the latest puzzle without probing files.
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../public/puzzles/', import.meta.url).pathname;
const levels = ['easy', 'medium', 'hard'];
const index = Object.fromEntries(levels.map(level => [level, new Set()]));
const isDir = name => /^\d+$/.test(name);

for (const year of readdirSync(root).filter(isDir)) {
  for (const month of readdirSync(join(root, year)).filter(isDir)) {
    for (const file of readdirSync(join(root, year, month))) {
      const match = file.match(/^(\d{2})(?:_(easy|medium|hard))?\.json$/);
      if (!match) continue;
      const date = `${year}-${month}-${match[1]}`;
      // Old single-level files count for every level
      for (const level of match[2] ? [match[2]] : levels) index[level].add(date);
    }
  }
}

const out = Object.fromEntries(levels.map(level => [level, [...index[level]].sort()]));
writeFileSync(join(root, 'index.json'), JSON.stringify(out));
console.log(`puzzle index: ${levels.map(l => `${l} ${out[l].length}`).join(', ')}`);
