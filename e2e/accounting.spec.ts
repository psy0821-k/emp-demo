import { expect, test } from '@playwright/test'
import { loginAs, openMenu } from './login'

test('급여 마감 전표가 시산표에 보이고, 차대가 맞는 전표만 저장한다', async ({ page }) => {
  await loginAs(page, 'ADMIN')
  await openMenu(page, '관리', '회계 원장')

  // 시험 데이터로 마감한 지난 달의 급여 전표가 이월돼 있다
  await expect(page.getByRole('button', { name: '미지급급여' })).toBeVisible()

  const form = page.getByRole('form', { name: '전표 작성' })
  await form.getByLabel('날짜').fill(new Date().toISOString().slice(0, 10))
  await form.getByLabel('적요').fill('E2E 소모품')
  await form.getByLabel('계정과목 1').selectOption('520')
  await form.getByLabel('차변 1').fill('30000')
  await form.getByLabel('계정과목 2').selectOption('102')
  await expect(form.getByRole('button', { name: '전표 저장' })).toBeDisabled()
  await form.getByLabel('대변 2').fill('30000')
  await form.getByRole('button', { name: '전표 저장' }).click()

  await expect(page.getByRole('cell', { name: 'E2E 소모품' })).toBeVisible()
  await page.getByRole('button', { name: '재료비' }).click()
  await expect(page.getByText('계정별 원장 · 재료비')).toBeVisible()
  await page.screenshot({ path: 'test-results/accounting.png', fullPage: true })
})
