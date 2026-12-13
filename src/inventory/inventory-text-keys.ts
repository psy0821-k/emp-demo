export type InventoryTextKey =
  | 'warehouseTitle' | 'warehouseCode' | 'warehouseName' | 'warehouseAdd' | 'locationName' | 'locationCondition' | 'locationAdd'
  | 'conditionAmbient' | 'conditionCold' | 'conditionFrozen' | 'close' | 'reopen' | 'inUse' | 'closed' | 'noLocations' | 'actionFailed'
  | 'stockTitle' | 'itemCode' | 'itemName' | 'lotNumber' | 'expiryDate' | 'warehouse' | 'location' | 'quantity' | 'safetyStock'
  | 'filterItem' | 'filterLot' | 'filterWarehouse' | 'filterAll' | 'filterExpiring' | 'filterShortage' | 'search'
  | 'badgeExpired' | 'badgeSoon' | 'badgeUnknown' | 'badgeShortage' | 'daysLeft' | 'empty'
  | 'receiveTitle' | 'item' | 'chooseItem' | 'manufactureDate' | 'partner' | 'partnerOptional' | 'reason' | 'receiveSubmit' | 'receiveDone' | 'busy'
  | 'chooseWarehouse' | 'chooseLocation'
  | 'errItem' | 'errLot' | 'errQuantity' | 'errExpiry' | 'errExpiryOrder' | 'errManufacture' | 'errWarehouse' | 'errPartner'
  | 'movementTitle' | 'movementType' | 'occurredAt' | 'actor' | 'typeReceive' | 'typeRelease' | 'typeTransfer' | 'typeAdjust'
  | 'loading' | 'loadFailed' | 'retry' | 'save'
  | 'orderTitle' | 'orderSubmit' | 'orderSaved' | 'orderCancel' | 'orderCancelDone' | 'orderNumber' | 'orderedAt' | 'supplierName' | 'receivedQuantity' | 'remainingQuantity' | 'orderStatus' | 'orderActions' | 'orderOpen' | 'orderDone' | 'orderCancelled' | 'receiveForOrder' | 'errSupplier'
  | 'reorderTitle' | 'reorderApprove' | 'reorderAvailable' | 'reorderPending' | 'reorderSuggested' | 'reorderEmpty'
  | 'releaseTitle' | 'releaseSubmit' | 'releaseDone' | 'stockLine' | 'chooseStock' | 'noStock' | 'recommendFirst' | 'warnNotFirst' | 'warnExpired' | 'transferTitle' | 'transferSubmit' | 'transferDone' | 'toWarehouse' | 'toLocation' | 'countTitle' | 'countSubmit' | 'countDone' | 'actualQuantity' | 'difference' | 'countReason' | 'safetyTitle' | 'safetyValue' | 'safetyDone' | 'errStock' | 'errExpired' | 'errOverStock' | 'errSameLocation' | 'errActual' | 'errNoDifference' | 'errCountReason' | 'errSafety'
  | 'salesOrderTitle' | 'salesSubmit' | 'salesSaved' | 'salesCancel' | 'salesCancelDone' | 'salesNumber' | 'salesDate' | 'customerName' | 'unitPrice' | 'shippedQuantity' | 'unshippedQuantity' | 'salesOpen' | 'salesDone' | 'badgeShortStock' | 'releaseForOrder' | 'errCustomer' | 'errPrice' | 'salesTitle' | 'salesFrom' | 'salesTo' | 'salesTotal' | 'shippedAt' | 'amount'

export type InventoryTextValues = { count?: number | undefined }

export type InventoryText = (key: InventoryTextKey, values?: InventoryTextValues) => string
