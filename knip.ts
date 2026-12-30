import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  entry: ['public/sw.js'],
  exclude: ['exports', 'nsExports', 'types', 'nsTypes', 'enumMembers', 'duplicates'],
  ignoreBinaries: ['gitleaks'],
};

export default config;
