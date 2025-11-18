import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateLengthCategory, snippetToResponse } from '@/lib/utils'
import { CreateSnippetRequest, ErrorResponse } from '@/types'

/**
 * GET /api/snippets - List all snippets with optional filters
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const communityId = searchParams.get('communityId')
    const sourceType = searchParams.get('sourceType')
    const lengthCategory = searchParams.get('lengthCategory')
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: any = {}

    if (communityId) {
      where.communityId = communityId
    }

    if (sourceType) {
      where.sourceType = sourceType
    }

    if (lengthCategory) {
      where.lengthCategory = lengthCategory
    }

    const snippets = await prisma.wisdomSnippet.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    })

    const total = await prisma.wisdomSnippet.count({ where })

    return NextResponse.json({
      data: snippets.map(snippetToResponse),
      total,
      limit,
      offset,
    })
  } catch (error: any) {
    console.error('Error fetching snippets:', error)
    return NextResponse.json(
      { error: 'Failed to fetch snippets', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}

/**
 * POST /api/snippets - Create a new snippet
 */
export async function POST(request: NextRequest) {
  try {
    const body: CreateSnippetRequest = await request.json()

    // Validate required fields
    if (!body.text || !body.sourceType) {
      return NextResponse.json(
        { error: 'Missing required fields: text, sourceType' } as ErrorResponse,
        { status: 400 }
      )
    }

    // Auto-calculate length category if not provided
    const lengthCategory = body.lengthCategory || calculateLengthCategory(body.text)

    const snippet = await prisma.wisdomSnippet.create({
      data: {
        communityId: body.communityId || null,
        text: body.text,
        sourceType: body.sourceType,
        sourceRef: body.sourceRef || null,
        themeTagsJson: JSON.stringify(body.themeTags || []),
        toneTagsJson: JSON.stringify(body.toneTags || []),
        lengthCategory,
      },
    })

    return NextResponse.json(snippetToResponse(snippet), { status: 201 })
  } catch (error: any) {
    console.error('Error creating snippet:', error)
    return NextResponse.json(
      { error: 'Failed to create snippet', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}
