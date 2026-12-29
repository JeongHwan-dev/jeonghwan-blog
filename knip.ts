import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  entry: ['public/sw.js'],
  exclude: ['exports', 'nsExports', 'types', 'nsTypes', 'enumMembers', 'duplicates'],
  ignoreBinaries: ['gitleaks'],
  ignoreDependencies: ['@changesets/cli', '@commitlint/cli'],
};

export default config;
