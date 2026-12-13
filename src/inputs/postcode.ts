/** 카카오 우편번호 서비스. 키 없이 쓰며, 검색을 열 때만 스크립트를 불러온다 */
const SCRIPT_URL = 'https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'

interface PostcodeData {
  zonecode: string
  roadAddress: string
  jibunAddress: string
}

type PostcodeConstructor = new (options: { oncomplete: (data: PostcodeData) => void }) => { open: () => void }

const readPostcode = () => (window as Window & { daum?: { Postcode?: PostcodeConstructor } }).daum?.Postcode

function loadScript(): Promise<PostcodeConstructor> {
  const loaded = readPostcode()
  if (loaded !== undefined) return Promise.resolve(loaded)
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    // 실패한 태그는 지워서 다시 누르면 새로 불러온다
    const fail = () => {
      script.remove()
      reject(new Error('우편번호 서비스를 불러오지 못했습니다.'))
    }
    script.src = SCRIPT_URL
    script.async = true
    script.onerror = fail
    script.onload = () => {
      const postcode = readPostcode()
      if (postcode === undefined) fail()
      else resolve(postcode)
    }
    document.head.append(script)
  })
}

/** 검색 창을 열고, 고르면 "(우편번호) 주소"를 넘긴다 */
export async function openAddressSearch(onPick: (address: string) => void): Promise<void> {
  const Postcode = await loadScript()
  new Postcode({
    oncomplete: ({ zonecode, roadAddress, jibunAddress }) => onPick(`(${zonecode}) ${roadAddress || jibunAddress}`),
  }).open()
}
