import type { ExperimentAssignment, ExperimentName, ExperimentVariant } from './types'
import { getExperimentConfig } from './experiments.config'
import { track } from '@/tracking'

const STORAGE_KEY = 'mesa247_experiments'

function getStoredAssignments(): Record<ExperimentName, ExperimentAssignment> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored) as Record<ExperimentName, ExperimentAssignment>
    }
  } catch {
    console.warn('Failed to parse experiment assignments from localStorage')
  }
  return {} as Record<ExperimentName, ExperimentAssignment>
}

function storeAssignment(assignment: ExperimentAssignment) {
  try {
    const assignments = getStoredAssignments()
    assignments[assignment.experiment] = assignment
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments))
  } catch {
    console.warn('Failed to store experiment assignment')
  }
}

export function getVariant(experimentName: ExperimentName): ExperimentVariant {
  const assignments = getStoredAssignments()

  if (assignments[experimentName]) {
    return assignments[experimentName].variant
  }

  const config = getExperimentConfig(experimentName)
  if (!config) {
    return 'A'
  }

  const randomIndex = Math.floor(Math.random() * config.variants.length)
  const variant = config.variants[randomIndex]

  const assignment: ExperimentAssignment = {
    experiment: experimentName,
    variant,
    assignedAt: Date.now(),
  }

  storeAssignment(assignment)

  track('ExperimentExposed', {
    experiment: experimentName,
    variant,
  })

  return variant
}

export function clearExperiments() {
  localStorage.removeItem(STORAGE_KEY)
}
