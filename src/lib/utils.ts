import { LengthCategory } from '@prisma/client'
import { WisdomSnippet, UsageScenario } from '@prisma/client'
import { SnippetResponse, ScenarioResponse } from '@/types'

/**
 * Calculate length category based on text length
 */
export function calculateLengthCategory(text: string): LengthCategory {
  const length = text.length
  if (length < 100) return 'short'
  if (length <= 300) return 'medium'
  return 'long'
}

/**
 * Transform Prisma WisdomSnippet to API response
 */
export function snippetToResponse(snippet: WisdomSnippet): SnippetResponse {
  return {
    id: snippet.id,
    communityId: snippet.communityId,
    text: snippet.text,
    sourceType: snippet.sourceType,
    sourceRef: snippet.sourceRef,
    themeTags: JSON.parse(snippet.themeTagsJson as string),
    toneTags: JSON.parse(snippet.toneTagsJson as string),
    lengthCategory: snippet.lengthCategory,
    createdAt: snippet.createdAt.toISOString(),
    updatedAt: snippet.updatedAt.toISOString(),
  }
}

/**
 * Transform Prisma UsageScenario to API response
 */
export function scenarioToResponse(scenario: UsageScenario): ScenarioResponse {
  return {
    id: scenario.id,
    key: scenario.key,
    name: scenario.name,
    descriptionMarkdown: scenario.descriptionMarkdown,
    contextHints: JSON.parse(scenario.contextHintsJson as string),
    createdAt: scenario.createdAt.toISOString(),
    updatedAt: scenario.updatedAt.toISOString(),
  }
}

/**
 * Parse JSON field safely
 */
export function parseJsonField<T = any>(jsonString: string, defaultValue: T): T {
  try {
    return JSON.parse(jsonString)
  } catch {
    return defaultValue
  }
}
