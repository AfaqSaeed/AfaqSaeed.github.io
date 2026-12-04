import { copyFileSync, mkdirSync } from 'node:fs';

for (const route of ['m1', 'vw-generative-video-evaluation']) {
  const directory = `dist/project/${route}`;
  mkdirSync(directory, { recursive: true });
  copyFileSync('dist/index.html', `${directory}/index.html`);
}
