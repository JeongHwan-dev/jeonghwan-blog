/**
 * 라벨 정의 단일 소스
 *
 * 이 파일을 수정하면 다음 파일들이 자동으로 동기화돼요:
 * - .github/labels/labels.json (github-label-sync용)
 * - commitizen.config.mjs (커밋 타입 선택 목록)
 * - commitlint.config.mjs (허용하는 커밋 타입)
 *
 * 자동 동기화: PR에서 이 파일이 변경되면 GitHub Actions가 자동으로 연관 파일들을 업데이트하고 커밋을 추가해요.
 */

export const LABELS = [
  {
    color: '#FFD700',
    description: '새로운 기능 추가 및 변경',
    emoji: '✨',
    isCommitType: true,
    value: 'feat',
  },
  {
    color: '#FF6B6B',
    description: '버그 수정',
    emoji: '🐛',
    isCommitType: true,
    value: 'fix',
  },
  {
    color: '#FDB813',
    description: '성능 개선',
    emoji: '⚡',
    isCommitType: true,
    value: 'perf',
  },
  {
    color: '#2ECC71',
    description: '코드 리팩토링',
    emoji: '♻️',
    isCommitType: true,
    value: 'refactor',
  },
  {
    color: '#4169E1',
    description: '문서 수정',
    emoji: '📝',
    isCommitType: true,
    value: 'docs',
  },
  {
    color: '#00FF00',
    description: '테스트 코드 추가 및 수정',
    emoji: '✅',
    isCommitType: true,
    value: 'test',
  },
  {
    color: '#FF69B4',
    description: '코드 스타일 수정',
    emoji: '💄',
    isCommitType: true,
    value: 'style',
  },
  {
    color: '#8B5A2B',
    description: '빌드 시스템, 번들러, 의존성 변경',
    emoji: '📦',
    isCommitType: true,
    value: 'build',
  },
  {
    color: '#808080',
    description: 'src를 건드리지 않는 그 외 잡무',
    emoji: '🔧',
    isCommitType: true,
    value: 'chore',
  },
  {
    color: '#FF8C00',
    description: 'CI/CD 관련 설정 변경',
    emoji: '👷',
    isCommitType: true,
    value: 'ci',
  },
  {
    color: '#8DE08B',
    description: '배포 준비 PR',
    emoji: '🚀',
    isCommitType: false,
    value: 'release',
  },
  {
    color: '#EDEDED',
    description: '배포 완료된 PR',
    emoji: '🏷️',
    isCommitType: false,
    value: 'released',
  },
];
