import { expect, test } from '@playwright/test'
import { loginAs, openMenu } from './login'

test('게시판에 쓴 글이 목록에 나온다', async ({ page }) => {
  await loginAs(page, 'STAFF')
  await openMenu(page, '결재·소통', '게시판')

  await page.getByLabel('제목').fill('E2E 공지')
  await page.getByLabel('내용').fill('화면 흐름 시험 글입니다.')
  await page.getByRole('button', { name: '저장' }).click()

  await expect(page.getByRole('link', { name: 'E2E 공지' })).toBeVisible()
})

test('올린 결재는 내가 올린 문서에 나온다', async ({ page }) => {
  await loginAs(page, 'STAFF')
  await openMenu(page, '결재·소통', '결재함')
  await page.getByRole('link', { name: '결재 작성' }).click()

  await page.getByLabel('제목').fill('E2E 결재')
  await page.getByLabel('내용').fill('화면 흐름 시험 문서입니다.')
  await page.getByLabel('1차 결재자').selectOption({ index: 1 })
  await page.getByRole('button', { name: '결재 올리기' }).click()
  await page.getByText('내가 올린 문서').click()

  await expect(page.getByText('E2E 결재')).toBeVisible()
})
