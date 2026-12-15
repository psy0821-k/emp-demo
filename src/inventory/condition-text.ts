import type { InventoryTextKey } from './inventory-text-keys'
import type { MovementType, StorageCondition } from '../types/inventory-types'

export const CONDITION_TEXT: Record<StorageCondition, InventoryTextKey> = {
  ambient: 'conditionAmbient',
  cold: 'conditionCold',
  frozen: 'conditionFrozen',
}

export const MOVEMENT_TEXT: Record<MovementType, InventoryTextKey> = {
  receive: 'typeReceive',
  release: 'typeRelease',
  transfer: 'typeTransfer',
  adjust: 'typeAdjust',
}
