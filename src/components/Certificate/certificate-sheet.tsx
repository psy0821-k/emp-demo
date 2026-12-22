import { formatDay } from '../../utils/format-region'
import { translateLabel } from '../../i18n/translate-label'
import type { Certificate } from '../../services/certificate-api'
import { useCertificateText } from '../../locales/certificate-text'

const PRINT_CLASS = 'certificate-print'
/** 인쇄할 때는 증명서만 남긴다 */
const PRINT_STYLE = `@media print {
  body * { visibility: hidden; }
  .${PRINT_CLASS}, .${PRINT_CLASS} * { visibility: visible; }
  .${PRINT_CLASS} { position: absolute; top: 0; left: 0; width: 100%; }
}`

const TITLE_KEYS = { employment: 'employment', career: 'career' } as const

/** 증명서 한 장. 브라우저 인쇄로 출력하거나 PDF로 저장한다 */
export function CertificateSheet({ certificate }: { certificate: Certificate }) {
  const text = useCertificateText()
  const period = `${formatDay(certificate.joinedAt)} ~ ${certificate.leftAt === null || certificate.leftAt === undefined ? text('present') : formatDay(certificate.leftAt)}`
  const rows = [
    [text('name'), certificate.employeeName],
    [text('department'), translateLabel(certificate.departmentName)],
    [text('position'), certificate.position],
    [text('period'), period],
    [text('purpose'), certificate.purpose],
  ] as const

  return (
    <>
      <style>{PRINT_STYLE}</style>
      <p>
        <button type="button" onClick={() => window.print()}>
          {text('print')}
        </button>
      </p>
      <article className={PRINT_CLASS} style={{ maxWidth: '40rem', textAlign: 'center' }}>
        <p style={{ textAlign: 'left' }}>{certificate.number}</p>
        <h3>{text(TITLE_KEYS[certificate.type])}</h3>
        <table style={{ margin: '0 auto', textAlign: 'left' }}>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{text(certificate.type === 'employment' ? 'confirmEmployment' : 'confirmCareer')}</p>
        <p>{formatDay(certificate.issuedAt)}</p>
        <p>
          <strong>{certificate.companyName}</strong>
        </p>
      </article>
    </>
  )
}
