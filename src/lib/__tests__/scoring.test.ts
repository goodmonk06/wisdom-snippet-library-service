import { scoreSnippet, selectWeightedRandom } from '../scoring'
import { WisdomSnippet, ScenarioSnippetMapping } from '@prisma/client'

describe('Scoring Logic', () => {
  const mockSnippet: WisdomSnippet = {
    id: 'snippet1',
    communityId: null,
    text: 'Test wisdom snippet',
    sourceType: 'teacher',
    sourceRef: 'Test Teacher',
    themeTagsJson: JSON.stringify(['mindfulness', 'growth']),
    toneTagsJson: JSON.stringify(['encouraging', 'warm']),
    lengthCategory: 'short',
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const mockMapping: ScenarioSnippetMapping = {
    id: 'mapping1',
    usageScenarioId: 'scenario1',
    snippetId: 'snippet1',
    weight: 2.0,
    createdAt: new Date(),
  }

  describe('scoreSnippet', () => {
    it('should return base score of 1.0 with no filters or mappings', () => {
      const result = scoreSnippet(mockSnippet, {})
      expect(result.score).toBe(1.0)
      expect(result.snippet).toEqual(mockSnippet)
    })

    it('should apply scenario mapping weight', () => {
      const result = scoreSnippet(mockSnippet, {
        scenarioMappings: [mockMapping],
      })
      expect(result.score).toBe(2.0)
      expect(result.reason).toContain('scenario-weight:2')
    })

    it('should reduce score for snippets not mapped to scenario', () => {
      const result = scoreSnippet(mockSnippet, {
        scenarioMappings: [], // Empty mappings - snippet not mapped
      })
      expect(result.score).toBe(0.1)
      expect(result.reason).toContain('not-mapped-to-scenario')
    })

    it('should boost score for matching theme tag', () => {
      const result = scoreSnippet(mockSnippet, {
        themeFilter: 'mindfulness',
      })
      expect(result.score).toBe(2.0) // 1.0 * 2.0 boost
      expect(result.reason).toContain('theme-match:mindfulness')
    })

    it('should reduce score for non-matching theme tag', () => {
      const result = scoreSnippet(mockSnippet, {
        themeFilter: 'compassion', // Not in snippet's tags
      })
      expect(result.score).toBe(0.5) // 1.0 * 0.5 penalty
      expect(result.reason).toContain('theme-mismatch')
    })

    it('should boost score for matching tone tag', () => {
      const result = scoreSnippet(mockSnippet, {
        toneFilter: 'encouraging',
      })
      expect(result.score).toBe(2.0)
      expect(result.reason).toContain('tone-match:encouraging')
    })

    it('should reduce score for non-matching tone tag', () => {
      const result = scoreSnippet(mockSnippet, {
        toneFilter: 'serious',
      })
      expect(result.score).toBe(0.5)
      expect(result.reason).toContain('tone-mismatch')
    })

    it('should combine multiple scoring factors', () => {
      const result = scoreSnippet(mockSnippet, {
        scenarioMappings: [mockMapping], // 2.0x
        themeFilter: 'mindfulness', // 2.0x
        toneFilter: 'encouraging', // 2.0x
      })
      // 1.0 * 2.0 (scenario) * 2.0 (theme) * 2.0 (tone) = 8.0
      expect(result.score).toBe(8.0)
      expect(result.reason).toContain('scenario-weight:2')
      expect(result.reason).toContain('theme-match:mindfulness')
      expect(result.reason).toContain('tone-match:encouraging')
    })
  })

  describe('selectWeightedRandom', () => {
    it('should return null for empty array', () => {
      const result = selectWeightedRandom([])
      expect(result).toBeNull()
    })

    it('should return the only snippet when there is one', () => {
      const scoredSnippets = [
        {
          snippet: mockSnippet,
          score: 1.0,
          reason: 'test',
        },
      ]
      const result = selectWeightedRandom(scoredSnippets)
      expect(result).toEqual(scoredSnippets[0])
    })

    it('should select uniformly when all scores are 0', () => {
      const snippet2: WisdomSnippet = { ...mockSnippet, id: 'snippet2' }
      const scoredSnippets = [
        { snippet: mockSnippet, score: 0, reason: 'test1' },
        { snippet: snippet2, score: 0, reason: 'test2' },
      ]

      const result = selectWeightedRandom(scoredSnippets)
      expect(result).toBeDefined()
      expect([scoredSnippets[0], scoredSnippets[1]]).toContain(result)
    })

    it('should favor higher weighted snippets', () => {
      const snippet2: WisdomSnippet = { ...mockSnippet, id: 'snippet2' }
      const scoredSnippets = [
        { snippet: mockSnippet, score: 10.0, reason: 'high-score' },
        { snippet: snippet2, score: 0.1, reason: 'low-score' },
      ]

      // Run multiple times and count results
      const results: Record<string, number> = {}
      for (let i = 0; i < 1000; i++) {
        const result = selectWeightedRandom(scoredSnippets)
        if (result) {
          results[result.snippet.id] = (results[result.snippet.id] || 0) + 1
        }
      }

      // Snippet with higher score should be selected more often
      expect(results['snippet1']).toBeGreaterThan(results['snippet2'])
    })
  })
})
