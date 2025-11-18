import { WisdomSnippet, ScenarioSnippetMapping } from '@prisma/client'

export interface ScoredSnippet {
  snippet: WisdomSnippet
  score: number
  reason: string
}

export interface ScoringOptions {
  scenarioMappings?: ScenarioSnippetMapping[]
  themeFilter?: string
  toneFilter?: string
}

/**
 * Score a snippet based on scenario mappings and tag matches
 */
export function scoreSnippet(
  snippet: WisdomSnippet,
  options: ScoringOptions
): ScoredSnippet {
  let score = 1.0
  const reasons: string[] = []

  // Parse tags
  const themeTags: string[] = JSON.parse(snippet.themeTagsJson as string)
  const toneTags: string[] = JSON.parse(snippet.toneTagsJson as string)

  // Check scenario mapping weight
  if (options.scenarioMappings) {
    const mapping = options.scenarioMappings.find((m) => m.snippetId === snippet.id)
    if (mapping) {
      score *= mapping.weight
      reasons.push(`scenario-weight:${mapping.weight}`)
    } else {
      // Snippet not mapped to this scenario - lower score significantly
      score *= 0.1
      reasons.push('not-mapped-to-scenario')
    }
  }

  // Boost score if theme matches
  if (options.themeFilter) {
    if (themeTags.includes(options.themeFilter)) {
      score *= 2.0
      reasons.push(`theme-match:${options.themeFilter}`)
    } else {
      score *= 0.5
      reasons.push('theme-mismatch')
    }
  }

  // Boost score if tone matches
  if (options.toneFilter) {
    if (toneTags.includes(options.toneFilter)) {
      score *= 2.0
      reasons.push(`tone-match:${options.toneFilter}`)
    } else {
      score *= 0.5
      reasons.push('tone-mismatch')
    }
  }

  return {
    snippet,
    score,
    reason: reasons.join(', '),
  }
}

/**
 * Select a random snippet using weighted random selection
 */
export function selectWeightedRandom(scoredSnippets: ScoredSnippet[]): ScoredSnippet | null {
  if (scoredSnippets.length === 0) return null

  // Calculate total weight
  const totalWeight = scoredSnippets.reduce((sum, s) => sum + s.score, 0)

  if (totalWeight === 0) {
    // If all weights are 0, select uniformly random
    return scoredSnippets[Math.floor(Math.random() * scoredSnippets.length)]
  }

  // Select based on weight
  let random = Math.random() * totalWeight
  for (const scored of scoredSnippets) {
    random -= scored.score
    if (random <= 0) {
      return scored
    }
  }

  // Fallback (shouldn't happen)
  return scoredSnippets[scoredSnippets.length - 1]
}
