import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { snippetToResponse } from '@/lib/utils'
import { scoreSnippet, selectWeightedRandom } from '@/lib/scoring'
import { ErrorResponse } from '@/types'
import { LengthCategory } from '@prisma/client'

/**
 * GET /api/snippets/random - Get a random snippet with weighted scoring
 *
 * Query params:
 * - theme: Filter by theme tag
 * - tone: Filter by tone tag
 * - scenarioKey: Use scenario-based weighted selection
 * - communityId: Filter by community
 * - lengthCategory: Filter by length (short|medium|long)
 * - debug: Include scoring information in response
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const themeFilter = searchParams.get('theme')
    const toneFilter = searchParams.get('tone')
    const scenarioKey = searchParams.get('scenarioKey')
    const communityId = searchParams.get('communityId')
    const lengthCategory = searchParams.get('lengthCategory') as LengthCategory | null
    const debug = searchParams.get('debug') === 'true'

    // Build base filter
    const where: any = {}

    if (communityId) {
      where.communityId = communityId
    }

    if (lengthCategory) {
      where.lengthCategory = lengthCategory
    }

    // Fetch snippets
    let snippets = await prisma.wisdomSnippet.findMany({
      where,
    })

    if (snippets.length === 0) {
      return NextResponse.json(
        { error: 'No snippets found matching criteria' } as ErrorResponse,
        { status: 404 }
      )
    }

    // Apply theme/tone filters (soft filter via JSON)
    if (themeFilter || toneFilter) {
      snippets = snippets.filter((snippet) => {
        const themeTags: string[] = JSON.parse(snippet.themeTagsJson as string)
        const toneTags: string[] = JSON.parse(snippet.toneTagsJson as string)

        let matches = true

        if (themeFilter && !themeTags.includes(themeFilter)) {
          matches = false
        }

        if (toneFilter && !toneTags.includes(toneFilter)) {
          matches = false
        }

        return matches
      })

      if (snippets.length === 0) {
        return NextResponse.json(
          { error: 'No snippets found matching theme/tone filters' } as ErrorResponse,
          { status: 404 }
        )
      }
    }

    // Fetch scenario mappings if scenarioKey provided
    let scenarioMappings = undefined
    if (scenarioKey) {
      const scenario = await prisma.usageScenario.findUnique({
        where: { key: scenarioKey },
        include: {
          snippetMappings: true,
        },
      })

      if (scenario) {
        scenarioMappings = scenario.snippetMappings
      }
    }

    // Score all snippets
    const scoredSnippets = snippets.map((snippet) =>
      scoreSnippet(snippet, {
        scenarioMappings,
        themeFilter: themeFilter || undefined,
        toneFilter: toneFilter || undefined,
      })
    )

    // Select weighted random
    const selected = selectWeightedRandom(scoredSnippets)

    if (!selected) {
      return NextResponse.json(
        { error: 'Failed to select snippet' } as ErrorResponse,
        { status: 500 }
      )
    }

    const response: any = snippetToResponse(selected.snippet)

    if (debug) {
      response._debug = {
        score: selected.score,
        reason: selected.reason,
        totalCandidates: scoredSnippets.length,
        topScores: scoredSnippets
          .sort((a, b) => b.score - a.score)
          .slice(0, 5)
          .map((s) => ({
            id: s.snippet.id,
            score: s.score,
            reason: s.reason,
          })),
      }
    }

    return NextResponse.json(response)
  } catch (error: any) {
    console.error('Error fetching random snippet:', error)
    return NextResponse.json(
      { error: 'Failed to fetch random snippet', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}
