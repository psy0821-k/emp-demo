import { expect, test } from '@playwright/test'
import { loginAs, submitLogin } from './login'

test('틀린 비밀번호는 안내를 보여 주고 로그인 화면에 남는다', async ({ page }) => {
  await submitLogin(page, 'STAFF', 'wrong-pass-1')

  await expect(page.getByRole('alert')).toContainText('아이디 또는 비밀번호를 확인해 주세요.')
  await expect(page.getByLabel('아이디')).toBeVisible()
})

test('로그인하지 않고 업무 화면을 열면 로그인 화면이 뜬다', async ({ page }) => {
  await page.goto('/board')

  await expect(page.getByRole('button', { name: '로그인', exact: true })).toBeVisible()
})

/** 직원과 관리자를 함께 확인해야 메뉴가 접혀 있어서 안 보이는 경우와 구분된다 */
for (const { loginId, count } of [
  { loginId: 'ADMIN', count: 1 },
  { loginId: 'STAFF', count: 0 },
]) {
  test(`${loginId} 메뉴의 감사 로그는 ${count}개다`, async ({ page }) => {
    await loginAs(page, loginId)
    const menu = page.getByRole('navigation', { name: '주 메뉴' })
    await expect(menu.getByRole('button', { name: '결재·소통' })).toBeVisible()

    const adminGroup = menu.getByRole('button', { name: '관리', exact: true })
    if ((await adminGroup.count()) > 0) await adminGroup.click()

    await expect(menu.getByRole('link', { name: '감사 로그' })).toHaveCount(count)
  })
}
