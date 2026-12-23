import { describe, expect, test } from 'vitest'
import type { CountValues, ReceiveValues, ReleaseValues, Stock } from '../types/inventory-types'
import {
  expiryStatus,
  findCountError,
  findFirstExpiring,
  findReceiveError,
  findReleaseError,
  parseQuantity,
  parseSafetyStock,
} from './inventory-logic'

const TODAY = '2027-01-10'
const stock = (id: string, expiryDate: string, quantity: number) => ({ id, expiryDate, quantity }) as Stock

describe('재고 화면 규칙', () => {
  test('유효기간이 오늘이면 만료가 아니고, 어제면 만료다', () => {
    expect(expiryStatus(TODAY, TODAY)).toBe('soon')
    expect(expiryStatus('2027-01-09', TODAY)).toBe('expired')
    expect(expiryStatus('2027-02-30', TODAY)).toBe('unknown')
  })

  test('수량은 1 이상의 정수다', () => {
    expect(parseQuantity('3')).toBe(3)
    expect([parseQuantity('0'), parseQuantity('1.5'), parseQuantity('-1')]).toEqual([undefined, undefined, undefined])
  })

  test('안전재고는 비우면 해제, 0은 허용한다', () => {
    expect(parseSafetyStock('')).toBeNull()
    expect(parseSafetyStock('0')).toBe(0)
  })

  test('만료되지 않고 남아 있는 것 가운데 먼저 끝나는 재고를 고른다', () => {
    const stocks = [
      stock('old', '2027-01-01', 5),
      stock('empty', '2027-01-11', 0),
      stock('late', '2027-03-01', 1),
      stock('soon', '2027-02-01', 1),
    ]
    expect(findFirstExpiring(stocks, TODAY)?.id).toBe('soon')
  })

  test('만료된 재고는 출고 입력에서 거른다', () => {
    const values = { quantity: '1', partnerId: '' } as ReleaseValues
    expect(findReleaseError(values, stock('old', '2027-01-09', 5), TODAY)).toBe('errExpired')
  })

  test('유효기간이 제조일자보다 늦지 않으면 입고 입력에서 거른다', () => {
    const values = { itemId: 'i-1', lotNumber: 'L1', quantity: '1', manufactureDate: TODAY, expiryDate: TODAY } as ReceiveValues
    expect(findReceiveError(values)).toBe('errExpiryOrder')
  })

  test('실사 차이가 있으면 사유를 받는다', () => {
    const values = { actualQuantity: '3', reason: ' ' } as CountValues
    expect(findCountError(values, stock('s', '2027-03-01', 5))).toBe('errCountReason')
  })
})
