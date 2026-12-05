/**
 * labels.config.mjs를 기반으로 labels.json을 생성해요.
 * 변경 감지는 워크플로의 `git status --porcelain`이 담당해요.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { LABELS } from '../labels/labels.config.mjs';

const LABELS_DIRECTORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../labels');

const labelsJson = LABELS.map(({ color, description, emoji, value }) => ({
  color,
  description,
  name: `${emoji} ${value}`,
}));

fs.writeFileSync(
  path.join(LABELS_DIRECTORY, 'labels.json'),
  `${JSON.stringify(labelsJson, null, 2)}\n`,
);

console.log('✅ labels.json을 생성했어요.');
