export interface PageSizeConfig {
  options: readonly number[]
  defaultSize: number
}

/** 페이지당 개수의 선택지와 기본값. 프로젝트에 맞게 바꾼다 */
export const PAGE_SIZE: PageSizeConfig = {
  options: [10, 20, 50],
  defaultSize: 10,
}
