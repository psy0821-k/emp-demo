import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { z } from 'zod'
import type { HttpClient } from '../../types/api-types'
import { useHomeCardsText } from './home-cards-text'

/** 서버 경로. 서버가 다르면 여기서 바꾼다 */
export const DASHBOARD_CARDS_PATH = '/dashboard/cards'

const cardsSchema = z.object({
  items: z.array(
    z.object({
      id: z.enum([
        'approvalTodo',
        'todayAppointment',
        'lowStock',
        'brokenAsset',
        'openRepair',
        'overdueCheck',
        'followUp',
        'supplyWaiting',
        'expiringContract',
        'overdueFacility',
      ]),
      count: z.number().int().nonnegative(),
      route: z.string(),
      // 앱 안의 주소만 연다
      link: z.string().regex(/^\/(?!\/)/),
    }),
  ),
})

interface DashboardCardsProps {
  client: HttpClient
  /** 이 화면의 조회 권한이 있는지. 없는 카드는 숨긴다(서버도 권한으로 걸러야 한다) */
  canSee: (route: string) => boolean
}

/** 홈의 할 일 카드. 누르면 해당 화면으로 간다 */
export function DashboardCards({ client, canSee }: DashboardCardsProps) {
  const text = useHomeCardsText()
  const cards = useQuery({
    queryKey: ['dashboard-cards'],
    queryFn: async ({ signal }) => cardsSchema.parse(await client.get(DASHBOARD_CARDS_PATH, { signal })),
    // 다른 화면에서 처리하고 돌아오면 다시 센다
    staleTime: 0,
  })
  const items = cards.data?.items.filter((card) => canSee(card.route)) ?? []

  return (
    <section aria-labelledby="dashboard-cards-title">
      <h1 id="dashboard-cards-title">{text('title')}</h1>
      {cards.isPending && <p role="status">{text('loading')}</p>}
      {cards.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={() => void cards.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {cards.isSuccess && items.length === 0 && <p>{text('empty')}</p>}
      <ul className="emp-todo-list">
        {items.map((card) => (
          <li key={card.id}>
            {/* 처리할 것이 있는 카드만 눈에 띄게 한다 */}
            <Link to={card.link} className={card.count > 0 ? 'emp-todo emp-todo--waiting' : 'emp-todo'}>
              <span className="emp-todo-label">{text(card.id)}</span>
              <strong className="emp-todo-count">{card.count}</strong>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
