import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  entry: ['public/sw.js'],
  ignoreBinaries: ['gitleaks'],
};

export default config;
