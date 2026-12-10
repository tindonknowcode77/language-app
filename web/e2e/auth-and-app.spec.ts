import { expect, Page, test } from '@playwright/test';

function attachErrorWatcher(page: Page) {
  const pageErrors: string[] = [];
  const serverErrors: string[] = [];

  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  page.on('response', (res) => {
    if (res.status() >= 500) {
      serverErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  return { pageErrors, serverErrors };
}

test.describe('Language App Web E2E', () => {
  test('renders unified login screen without role switcher and loads Google Sign-In', async ({
    page,
  }) => {
    const { pageErrors, serverErrors } = attachErrorWatcher(page);

    await page.goto('/');
    await expect(page.getByText('Language App')).toBeVisible();

    // Ensure no manual User/Admin flow switcher buttons are shown
    await expect(page.getByRole('button', { name: /Luồng Học viên/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Luồng Quản trị/i })).toHaveCount(0);

    // Ensure no hardcoded email or password is pre-filled
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    await expect(emailInput).toHaveValue('');
    await expect(passwordInput).toHaveValue('');

    // Verify Google GSI script was injected when GOOGLE_CLIENT_ID is configured
    await expect(page.locator('#google-gsi-client')).toHaveCount(1);

    expect(pageErrors, 'Uncaught runtime page errors').toEqual([]);
    expect(serverErrors, 'HTTP 5xx backend errors').toEqual([]);
  });

  test('shows clean error message when logging in with invalid credentials', async ({
    page,
  }) => {
    await page.goto('/');
    await page.locator('input[type="email"]').fill('nonexistent-user@example.com');
    await page.locator('input[type="password"]').fill('wrongpass123');
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).last().click();

    await expect(page.getByText(/Invalid email or password/i)).toBeVisible({
      timeout: 10_000,
    });
  });

  test('registers a new User, completes onboarding, navigates learner tabs, and signs out', async ({
    page,
  }) => {
    const { pageErrors, serverErrors } = attachErrorWatcher(page);
    const uniqueEmail = `e2e_${Date.now()}@example.com`;

    await page.goto('/');
    await page.getByRole('button', { name: 'Tạo tài khoản', exact: true }).click();

    await page.locator('input[type="text"]').fill('Playwright Tester');
    await page.locator('input[type="email"]').fill(uniqueEmail);
    await page.locator('input[type="password"]').fill('TestPass123!');
    await page.getByRole('button', { name: 'Tạo tài khoản', exact: true }).last().click();

    // Automatically routed to USER portal + Onboarding
    await expect(page.getByText('USER', { exact: true })).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      page.getByText(/Thiết lập mục tiêu học tập của bạn/i),
    ).toBeVisible();

    await page.getByRole('button', { name: 'B1', exact: true }).click();
    await page.getByRole('button', { name: '30 phút', exact: true }).click();
    await page
      .getByRole('button', { name: /Lưu lộ trình & Bắt đầu học/i })
      .click();
    await expect(
      page.getByText(/Thiết lập mục tiêu học tập của bạn/i),
    ).toHaveCount(0);

    await expect(page.getByText(/Hành động nhanh hôm nay/i)).toBeVisible();

    await page.getByRole('button', { name: /Ôn tập SRS/i }).click();
    await expect(page.getByText(/thẻ đến hạn/i)).toBeVisible();

    await page.getByRole('button', { name: /Luyện nói AI/i }).click();
    await expect(page.getByText(/Luyện phát âm cùng AI Coach/i)).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Bắt đầu ghi âm/i }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Chấm lại bản đã chỉnh sửa/i }),
    ).toBeVisible();

    await page.getByRole('button', { name: /Tiến độ & Hồ sơ/i }).click();
    await expect(page.getByText(uniqueEmail)).toBeVisible();
    await expect(page.getByText('B1', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Đổi mục tiêu & trình độ/i }),
    ).toBeVisible();

    await page.getByRole('button', { name: /Đăng xuất/i }).click();
    await expect(page.getByRole('button', { name: 'Đăng nhập', exact: true }).first()).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(serverErrors).toEqual([]);
  });
});
