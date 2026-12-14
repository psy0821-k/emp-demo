import { listApprovals } from './approval-logic'
import { loadApprovalState } from './approval-store'
import { loadInvState } from './inv-handler-utils'
import { loadAssets } from './asset-store'
import { loadMaintenance } from './maintenance-handlers'
import { loadSupply } from './supply-handlers'
import { loadContracts } from './contract-handlers'
import { contractStatus } from './contract-logic'
import type { DashboardCard } from './dashboard-card'

/** 담은 기능의 자료에서 카드의 건수를 센다 */
export function dashboardCards(userId: string): DashboardCard[] {
  return [
    { id: 'approvalTodo', count: listApprovals(loadApprovalState(), userId, 'todo').totalCount, route: '/approvals', link: '/approvals' },
    {
      id: 'lowStock',
      count: Object.entries(loadInvState().safety).filter(
        ([itemId, safety]) =>
          loadInvState()
            .stocks.filter((row) => row.itemId === itemId)
            .reduce((sum, row) => sum + row.quantity, 0) < safety,
      ).length,
      route: '/inventory/stocks',
      link: '/inventory/stocks?shortage=true',
    },
    { id: 'brokenAsset', count: loadAssets().assets.filter((row) => row.status === 'broken').length, route: '/assets', link: '/assets' },
    {
      id: 'openRepair',
      count: loadMaintenance().requests.filter((row) => row.status !== 'done').length,
      route: '/maintenance',
      link: '/maintenance',
    },
    {
      id: 'overdueCheck',
      count: loadMaintenance().plans.filter((row) => row.nextDate < new Date().toLocaleDateString('sv-SE')).length,
      route: '/maintenance-checks',
      link: '/maintenance-checks',
    },
    {
      id: 'supplyWaiting',
      count: loadSupply().items.filter((row) => row.status === 'requested').length,
      route: '/supplies',
      link: '/supplies',
    },
    {
      id: 'expiringContract',
      count: loadContracts().contracts.filter((row) => contractStatus(row, new Date().toLocaleDateString('sv-SE')) === 'expiring').length,
      route: '/contracts',
      link: '/contracts',
    },
  ]
}
