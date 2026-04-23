import { Field, FieldStage, FieldStatus } from "./types";
import { differenceInDays } from "date-fns";

/**
 * Compute field status based on: stage, planting date, and current time
 * 
 * Status Logic:
 * - "Completed": Field is in Harvested stage
 * - "At Risk": Field is in Growing stage AND more than 120 days since planting (slow progress)
 * - "Active": All other cases (Planted, Growing within timeline, Ready)
 */
export function computeFieldStatus(field: Omit<Field, "status">): FieldStatus {
  const { currentStage, plantingDate } = field;

  // Completed: Harvested
  if (currentStage === "Harvested") {
    return "Completed";
  }

  // At Risk: Growing stage + slow progress (>120 days without advancing)
  if (currentStage === "Growing") {
    const daysSincePlanting = differenceInDays(new Date(), plantingDate);
    if (daysSincePlanting > 120) {
      return "At Risk";
    }
  }

  // Active: default for other stages
  return "Active";
}

/**
 * Get color for status display
 */
export function getStatusColor(status: FieldStatus): string {
  switch (status) {
    case "Active":
      return "bg-green-100 text-green-800";
    case "At Risk":
      return "bg-yellow-100 text-yellow-800";
    case "Completed":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

/**
 * Get stage progression
 */
export function getNextStage(currentStage: FieldStage): FieldStage | null {
  const progression: Record<FieldStage, FieldStage | null> = {
    Planted: "Growing",
    Growing: "Ready",
    Ready: "Harvested",
    Harvested: null,
  };
  return progression[currentStage];
}
