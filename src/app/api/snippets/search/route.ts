import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { snippetToResponse } from '@/lib/utils'
import { ErrorResponse } from '@/types'
import { LengthCategory } from '@prisma/client'

/**
 * GET /api/snippets/search - Search snippets by text query
 *
 * Query params:
 * - q: Search query (required)
 * - theme: Filter by theme tag
 * - tone: Filter by tone tag
 * - communityId: Filter by community
 * - lengthCategory: Filter by length (short|medium|long)
 * - limit: Max results (default: 20)
 * - offset: Pagination offset (default: 0)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')
    const themeFilter = searchParams.get('theme')
    const toneFilter = searchParams.get('tone')
    const communityId = searchParams.get('communityId')
    const lengthCategory = searchParams.get('lengthCategory') as LengthCategory | null
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    if (!query) {
      return NextResponse.json(
        { error: 'Missing required parameter: q' } as ErrorResponse,
        { status: 400 }
      )
    }

    // Build base filter
    const where: any = {
      text: {
        contains: query,
        mode: 'insensitive',
      },
    }

    if (communityId) {
      where.communityId = communityId
    }

    if (lengthCategory) {
      where.lengthCategory = lengthCategory
    }

    // Fetch snippets
    let snippets = await prisma.wisdomSnippet.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    })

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
    }

    const total = snippets.length

    return NextResponse.json({
      data: snippets.map(snippetToResponse),
      total,
      query,
      limit,
      offset,
    })
  } catch (error: any) {
    console.error('Error searching snippets:', error)
    return NextResponse.json(
      { error: 'Failed to search snippets', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}
