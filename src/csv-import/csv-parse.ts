/** 모든 칸이 비어 있는 행(빈 줄, 엑셀이 남기는 `,,,` 줄) */
export const isBlankRecord = (record: readonly string[]): boolean => record.every((cell) => cell.trim() === '')
