import { calculateLengthCategory, snippetToResponse, scenarioToResponse } from '../utils'
import { WisdomSnippet, UsageScenario } from '@prisma/client'

describe('Utility Functions', () => {
  describe('calculateLengthCategory', () => {
    it('should return "short" for text < 100 chars', () => {
      const text = 'This is a short snippet.'
      expect(calculateLengthCategory(text)).toBe('short')
    })

    it('should return "medium" for text 100-300 chars', () => {
      const text = 'a'.repeat(150)
      expect(calculateLengthCategory(text)).toBe('medium')
    })

    it('should return "long" for text > 300 chars', () => {
      const text = 'a'.repeat(350)
      expect(calculateLengthCategory(text)).toBe('long')
    })

    it('should handle edge case at 99 chars', () => {
      const text = 'a'.repeat(99)
      expect(calculateLengthCategory(text)).toBe('short')
    })

    it('should handle edge case at 100 chars', () => {
      const text = 'a'.repeat(100)
      expect(calculateLengthCategory(text)).toBe('medium')
    })

    it('should handle edge case at 300 chars', () => {
      const text = 'a'.repeat(300)
      expect(calculateLengthCategory(text)).toBe('medium')
    })

    it('should handle edge case at 301 chars', () => {
      const text = 'a'.repeat(301)
      expect(calculateLengthCategory(text)).toBe('long')
    })
  })

  describe('snippetToResponse', () => {
    it('should transform WisdomSnippet to API response', () => {
      const mockSnippet: WisdomSnippet = {
        id: 'snippet1',
        communityId: 'community1',
        text: 'Test wisdom',
        sourceType: 'teacher',
        sourceRef: 'Test Teacher',
        themeTagsJson: JSON.stringify(['mindfulness', 'growth']),
        toneTagsJson: JSON.stringify(['encouraging']),
        lengthCategory: 'short',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      }

      const response = snippetToResponse(mockSnippet)

      expect(response).toEqual({
        id: 'snippet1',
        communityId: 'community1',
        text: 'Test wisdom',
        sourceType: 'teacher',
        sourceRef: 'Test Teacher',
        themeTags: ['mindfulness', 'growth'],
        toneTags: ['encouraging'],
        lengthCategory: 'short',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-02T00:00:00.000Z',
      })
    })

    it('should handle null communityId and sourceRef', () => {
      const mockSnippet: WisdomSnippet = {
        id: 'snippet1',
        communityId: null,
        text: 'Test wisdom',
        sourceType: 'external',
        sourceRef: null,
        themeTagsJson: JSON.stringify([]),
        toneTagsJson: JSON.stringify([]),
        lengthCategory: 'medium',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      }

      const response = snippetToResponse(mockSnippet)

      expect(response.communityId).toBeNull()
      expect(response.sourceRef).toBeNull()
      expect(response.themeTags).toEqual([])
      expect(response.toneTags).toEqual([])
    })
  })

  describe('scenarioToResponse', () => {
    it('should transform UsageScenario to API response', () => {
      const mockScenario: UsageScenario = {
        id: 'scenario1',
        key: 'test-scenario',
        name: 'Test Scenario',
        descriptionMarkdown: 'Test description',
        contextHintsJson: JSON.stringify({ theme: 'mindfulness' }),
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      }

      const response = scenarioToResponse(mockScenario)

      expect(response).toEqual({
        id: 'scenario1',
        key: 'test-scenario',
        name: 'Test Scenario',
        descriptionMarkdown: 'Test description',
        contextHints: { theme: 'mindfulness' },
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-02T00:00:00.000Z',
      })
    })

    it('should handle empty context hints', () => {
      const mockScenario: UsageScenario = {
        id: 'scenario1',
        key: 'test-scenario',
        name: 'Test Scenario',
        descriptionMarkdown: 'Test description',
        contextHintsJson: JSON.stringify({}),
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      }

      const response = scenarioToResponse(mockScenario)

      expect(response.contextHints).toEqual({})
    })
  })
})
