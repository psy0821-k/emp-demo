import { expect, type Page } from '@playwright/test'

/** 목 서버의 시험 계정 비밀번호(CLAUDE.md에 적힌 공개 값) */
export const MOCK_PASSWORD = 'Admin1234!'

export async function submitLogin(page: Page, loginId: string, password: string) {
  await page.goto('/')
  await page.getByLabel('아이디').fill(loginId)
  await page.getByLabel('비밀번호', { exact: true }).fill(password)
  await page.getByRole('button', { name: '로그인', exact: true }).click()
}

export async function loginAs(page: Page, loginId: string) {
  await submitLogin(page, loginId, MOCK_PASSWORD)
  await expect(page.getByLabel('아이디')).toBeHidden()
}

/** 접힌 메뉴 묶음을 열고 화면으로 옮긴다. 주소를 직접 열면 다시 불러오면서 목 서버 상태가 사라진다 */
export async function openMenu(page: Page, group: string, name: string) {
  const menu = page.getByRole('navigation', { name: '주 메뉴' })
  await menu.getByRole('button', { name: group }).click()
  await menu.getByRole('link', { name }).click()
}
