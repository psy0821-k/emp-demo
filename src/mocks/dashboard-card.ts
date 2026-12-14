/** 대시보드 카드 하나 */
export interface DashboardCard {
  id:
    | 'approvalTodo'
    | 'todayAppointment'
    | 'lowStock'
    | 'brokenAsset'
    | 'openRepair'
    | 'overdueCheck'
    | 'followUp'
    | 'supplyWaiting'
    | 'expiringContract'
    | 'overdueFacility'
  count: number
  /** 이 카드를 보려면 조회 권한이 있어야 하는 화면 */
  route: string
  /** 눌렀을 때 갈 주소 */
  link: string
}
