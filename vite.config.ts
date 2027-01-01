import { spawnSync } from 'node:child_process';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';
import { playwright } from 'vite-plus/test/browser-playwright';
import { configDefaults } from 'vite-plus/test/config';

const isCI = process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true';

const BROWSER_TEST_GLOB = 'src/**/*.browser.test.{ts,tsx}';

const DOMAINS = ['article', 'author'];

interface RestrictedImportPattern {
  group: string[];
  message: string;
}

const restrictImports = (
  ...layerPatterns: RestrictedImportPattern[]
): ['error', { patterns: RestrictedImportPattern[] }] => [
  'error',
  {
    patterns: [
      {
        group: ['@/shared/*/*', '@/domains/*/*/*'],
        message: '폴더 밖에서는 index.ts를 통해 가져와요.',
      },
      ...layerPatterns,
    ],
  },
];

const svgComponentStub = {
  enforce: 'pre' as const,
  load: (id: string) =>
    id.endsWith('.svg')
      ? `import { createElement } from 'react';
         export default (props) => createElement('svg', props);`
      : undefined,
  name: 'svg-component-stub',
};

export default defineConfig({
  plugins: [svgComponentStub, react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    coverage: {
      exclude: ['src/**/*.test.{ts,tsx}', 'src/**/*.d.ts', 'src/test/**'],
      include: ['src/**/*.{ts,tsx}'],
      provider: 'v8',
      reporter: ['text', 'html'],
      thresholds: {
        branches: 100,
        functions: 100,
        lines: 100,
        statements: 100,
      },
    },
    env: {
      NEXT_PUBLIC_SITE_URL: 'https://blog.example.com',
    },
    projects: [
      {
        extends: true,
        test: {
          environment: 'jsdom',
          exclude: [...configDefaults.exclude, BROWSER_TEST_GLOB],
          include: ['src/**/*.test.{ts,tsx}'],
          name: 'unit',
          pool: 'threads',
          setupFiles: ['./vitest.setup.ts'],
        },
      },
      {
        extends: true,
        test: {
          browser: {
            enabled: true,
            headless: true,
            instances: [
              {
                browser: 'chromium',
              },
            ],
            provider: playwright(),
          },
          include: [BROWSER_TEST_GLOB],
          name: 'browser',
        },
      },
    ],
  },
  lint: {
    plugins: [
      'typescript',
      'react',
      'react-perf',
      'unicorn',
      'import',
      'jsx-a11y',
      'nextjs',
      'promise',
      'node',
      'oxc',
      'vitest',
      'jsdoc',
    ],
    jsPlugins: [
      {
        name: 'vite-plus',
        specifier: 'vite-plus/oxlint-plugin',
      },
      {
        name: '@stylistic',
        specifier: '@stylistic/eslint-plugin',
      },
      {
        name: 'jsdoc-js',
        specifier: 'eslint-plugin-jsdoc',
      },
      {
        name: 'shadcn',
        specifier: '@shadcn/lint',
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    categories: {
      correctness: 'error',
      suspicious: 'error',
      perf: 'error',
    },
    rules: {
      '@stylistic/padding-line-between-statements': [
        'error',
        {
          blankLine: 'always',
          prev: '*',
          next: ['if', 'for', 'while', 'do', 'switch', 'try', 'throw', 'return'],
        },
        {
          blankLine: 'always',
          prev: 'block-like',
          next: '*',
        },
        {
          blankLine: 'always',
          prev: [
            'multiline-const',
            'multiline-let',
            'multiline-expression',
            'class',
            'interface',
            'type',
          ],
          next: '*',
        },
        {
          blankLine: 'always',
          prev: '*',
          next: [
            'multiline-const',
            'multiline-let',
            'multiline-expression',
            'class',
            'interface',
            'type',
            'function',
          ],
        },
      ],
      '@stylistic/object-curly-newline': [
        'error',
        {
          ObjectExpression: {
            minProperties: 1,
          },
        },
      ],
      curly: ['error', 'all'],
      'eslint/eqeqeq': 'error',
      'unicorn/filename-case': [
        'error',
        {
          case: 'kebabCase',
        },
      ],
      'import/no-default-export': 'error',
      'import/no-cycle': 'error',
      'typescript/no-explicit-any': 'error',
      'typescript/switch-exhaustiveness-check': 'error',
      'typescript/no-deprecated': 'error',
      'typescript/no-non-null-assertion': 'error',
      'typescript/no-misused-promises': [
        'error',
        {
          checksVoidReturn: {
            attributes: false,
          },
        },
      ],
      'typescript/prefer-nullish-coalescing': [
        'error',
        {
          ignorePrimitives: {
            string: true,
          },
        },
      ],
      'vitest/require-mock-type-parameters': 'off',
      'eslint/no-restricted-imports': restrictImports(),
      'import/newline-after-import': 'error',
      'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
      'typescript/consistent-type-imports': [
        'error',
        {
          disallowTypeAnnotations: false,
          fixStyle: 'separate-type-imports',
        },
      ],
      'eslint/no-underscore-dangle': 'off',
      'eslint/no-await-in-loop': 'off',
      'typescript/consistent-return': 'off',
      'import/no-unassigned-import': 'off',
      'react/react-in-jsx-scope': 'off',
      'react-perf/jsx-no-jsx-as-prop': 'off',
      'react-perf/jsx-no-new-object-as-prop': 'off',
      'react-perf/jsx-no-new-function-as-prop': 'off',
      'vite-plus/prefer-vite-plus-imports': 'error',
      'jsdoc/require-param': 'error',
      'jsdoc/require-returns': 'error',
      'shadcn/no-raw-colors': 'error',
      'shadcn/no-unknown-classes': 'error',
      'shadcn/no-arbitrary-values': [
        'error',
        {
          allow: [
            'layout',
            'ease-[ease]',
            'space-y-[1.25em]',
            'transition-[background-color,scale]',
            'transition-[clip-path]',
            'transition-[opacity,offset-distance]',
          ],
        },
      ],
      'shadcn/no-inline-styles': 'error',
      'shadcn/no-restyle': [
        'error',
        {
          allow: ['layout'],
          contracts: [
            {
              pattern: '^Button$',
              allow: ['layout', 'text-muted-foreground', 'backdrop-blur-lg'],
            },
            {
              pattern: '^Skeleton$',
              allow: ['layout', 'shape'],
            },
            {
              pattern: '^SkeletonText$',
              allow: ['layout', 'typography'],
            },
            {
              pattern: '^LazyDrawer$',
              allow: ['layout', 'color', 'typography', 'spacing'],
            },
          ],
        },
      ],
      'eslint/no-warning-comments': [
        'error',
        {
          terms: ['ponytail'],
          location: 'start',
        },
      ],
    },
    overrides: [
      {
        files: ['src/**/*.test.{ts,tsx}'],
        rules: {
          'typescript/no-unsafe-type-assertion': 'off',
          'typescript/no-non-null-assertion': 'off',
        },
      },
      {
        files: ['commitlint.config.ts'],
        rules: {
          'typescript/no-unsafe-enum-assignment': 'off',
        },
      },
      {
        files: ['src/**'],
        rules: {
          'import/no-relative-parent-imports': 'error',
          'eslint/no-console': 'error',
        },
      },
      {
        files: [
          'src/app/**/{page,layout,loading,error,global-error,not-found,robots,sitemap,manifest}.{ts,tsx}',
          '*.config.ts',
          'knip.ts',
        ],
        rules: {
          'import/no-default-export': 'off',
        },
      },
      {
        files: ['src/domains/**/*.ts', 'src/shared/**/*.ts'],
        rules: {
          'jsdoc-js/require-jsdoc': [
            'error',
            {
              publicOnly: true,
              require: {
                ArrowFunctionExpression: true,
                FunctionDeclaration: true,
                FunctionExpression: true,
              },
            },
          ],
        },
      },
      {
        files: ['src/shared/components/**'],
        rules: {
          'shadcn/no-arbitrary-values': 'off',
          'shadcn/no-restyle': 'off',
        },
      },
      {
        files: ['src/shared/**'],
        rules: {
          'eslint/no-restricted-imports': restrictImports({
            group: ['@/domains/**', '@/app/**'],
            message: 'shared는 domains와 app을 import하지 않아요.',
          }),
        },
      },
      ...DOMAINS.map((domain) => ({
        files: [`src/domains/${domain}/**`],
        rules: {
          'eslint/no-restricted-imports': restrictImports(
            {
              group: ['@/app/**'],
              message: 'domains는 app을 import하지 않아요.',
            },
            {
              group: DOMAINS.filter((other) => other !== domain).map(
                (other) => `@/domains/${other}/**`,
              ),
              message: '도메인은 다른 도메인을 import하지 않아요.',
            },
          ),
        },
      })),
      {
        files: ['src/app/**/og/route.tsx'],
        rules: {
          'nextjs/no-img-element': 'off',
          'shadcn/no-inline-styles': 'off',
        },
      },
      {
        files: ['src/domains/article/components/table-of-contents-card.tsx'],
        rules: {
          'shadcn/no-inline-styles': 'off',
        },
      },
    ],
  },
  fmt: {
    printWidth: 100,
    singleQuote: true,
    sortPackageJson: false,
    ignorePatterns: ['**/*.md'],
    sortImports: {
      groups: [
        'builtin',
        'framework',
        'external',
        ['internal', 'subpath'],
        {
          newlinesBetween: false,
        },
        ['parent', 'sibling', 'index', 'style', 'side_effect', 'side_effect_style', 'unknown'],
        'type-builtin',
        {
          newlinesBetween: false,
        },
        'type-framework',
        {
          newlinesBetween: false,
        },
        'type-external',
        {
          newlinesBetween: false,
        },
        ['type-internal', 'type-subpath'],
        {
          newlinesBetween: false,
        },
        ['type-parent', 'type-sibling', 'type-index'],
      ],
      customGroups: [
        {
          groupName: 'framework',
          modifiers: ['value'],
          elementNamePattern: ['react', 'react-dom', 'next', 'next/*', '@next/**'],
        },
        {
          groupName: 'type-framework',
          selector: 'type',
          elementNamePattern: ['react', 'react-dom', 'next', 'next/*', '@next/**'],
        },
      ],
      internalPattern: ['@/', '#/'],
      newlinesBetween: true,
    },
    sortTailwindcss: {
      attributes: ['classList'],
      functions: ['clsx', 'cn', 'cva', 'tv'],
    },
    overrides: [
      {
        files: ['**/*.css'],
        options: {
          singleQuote: false,
        },
      },
    ],
  },
  staged: {
    '*': [
      () => {
        if (isCI) {
          return [];
        }

        const { error, status } = spawnSync('gitleaks', ['version'], {
          stdio: 'ignore',
        });

        if (error || status !== 0) {
          console.error('\n❌ gitleaks가 설치되어 있지 않습니다. 계속하려면 설치해 주세요:\n');
          console.error('  macOS: brew install gitleaks');
          console.error('  Linux: https://github.com/gitleaks/gitleaks#installation 참조');
          console.error('  Windows: choco install gitleaks\n');

          throw error ?? new Error('gitleaks가 설치되어 있지 않습니다.');
        }

        return 'gitleaks protect --staged --redact';
      },
    ],
    '*.{js,jsx,mjs,ts,tsx,mts,json,css}': 'vp check --fix',
  },
});
