import { render, screen } from '@testing-library/react';
import { expect, it } from 'vite-plus/test';

import { PROFILE } from '@/shared/constants';
import { ProfileCard } from './profile-card';

it('소셜 링크는 새 탭으로, 이메일은 메일 앱으로 열어요', () => {
  render(<ProfileCard />);

  const gitHubLink = screen.getByRole('link', {
    name: 'GitHub',
  });

  expect(gitHubLink).toHaveAttribute('href', PROFILE.gitHubUrl);
  expect(gitHubLink).toHaveAttribute('target', '_blank');

  const emailLink = screen.getByRole('link', {
    name: 'Email',
  });

  expect(emailLink).toHaveAttribute('href', `mailto:${PROFILE.email}`);
  expect(emailLink).not.toHaveAttribute('target');
});
