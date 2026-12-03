// Builds two kinds of file from the puzzle files:
// - public/puzzles/index.json lists every published date per level, so the
//   game can find the latest puzzle without probing files
// - public/puzzles/YYYY/MM/month.json holds a whole month's puzzles, so
//   changing level or date is one download per month, not one per click
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../public/puzzles/', import.meta.url).pathname;
const levels = ['easy', 'medium', 'hard'];
const index = Object.fromEntries(levels.map(level => [level, new Set()]));
const isDir = name => /^\d+$/.test(name);

let months = 0;
for (const year of readdirSync(root).filter(isDir)) {
  for (const month of readdirSync(join(root, year)).filter(isDir)) {
    const bundle = Object.fromEntries(levels.map(level => [level, {}]));
    for (const file of readdirSync(join(root, year, month)).sort()) {
      const match = file.match(/^(\d{2})(?:_(easy|medium|hard))?\.json$/);
      if (!match) continue;
      const date = `${year}-${month}-${match[1]}`;
      const puzzle = JSON.parse(readFileSync(join(root, year, month, file), 'utf8'));
      // Old single-level files count for every level, unless a level file exists
      for (const level of match[2] ? [match[2]] : levels) {
        index[level].add(date);
        if (match[2] || !bundle[level][match[1]]) bundle[level][match[1]] = puzzle;
      }
    }
    writeFileSync(join(root, year, month, 'month.json'), JSON.stringify(bundle));
    months++;
  }
}

const out = Object.fromEntries(levels.map(level => [level, [...index[level]].sort()]));
writeFileSync(join(root, 'index.json'), JSON.stringify(out));
console.log(`puzzle index: ${levels.map(l => `${l} ${out[l].length}`).join(', ')}; ${months} month files`);
