import { CapacityPolicyMode } from '../config/api.config';

export function calculateOccupiedCapacity(
  primaryCount: number,
  companionCount: number,
  policy: CapacityPolicyMode,
): number {
  return policy === 'totalTravelers' ? primaryCount + companionCount : primaryCount;
}

export function calculateRemainingCapacity(
  allocatedCapacity: number,
  primaryCount: number,
  companionCount: number,
  policy: CapacityPolicyMode,
): number {
  const occupied = calculateOccupiedCapacity(primaryCount, companionCount, policy);
  return Math.max(0, allocatedCapacity - occupied);
}

export function calculateRequestedSeats(
  companionCount: number,
  policy: CapacityPolicyMode,
): number {
  return policy === 'totalTravelers' ? 1 + companionCount : 1;
}
