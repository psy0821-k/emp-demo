/**
 * 브라우저 인쇄 창을 열어 PDF로 저장하게 한다. 저장될 파일 이름은 문서 제목을 따르므로
 * 인쇄하는 동안만 제목을 `fileName`으로 바꾸고, 끝나면 되돌린다
 */
export function printAsPdf(fileName: string): void {
  const originalTitle = document.title
  const restore = () => {
    document.title = originalTitle
    window.removeEventListener('afterprint', restore)
  }
  document.title = fileName
  window.addEventListener('afterprint', restore)
  window.print()
}
