import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { snippetToResponse } from '@/lib/utils'
import { UpdateSnippetRequest, ErrorResponse } from '@/types'

/**
 * GET /api/snippets/[id] - Get a single snippet by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const snippet = await prisma.wisdomSnippet.findUnique({
      where: { id: params.id },
    })

    if (!snippet) {
      return NextResponse.json(
        { error: 'Snippet not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    return NextResponse.json(snippetToResponse(snippet))
  } catch (error: any) {
    console.error('Error fetching snippet:', error)
    return NextResponse.json(
      { error: 'Failed to fetch snippet', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}

/**
 * PUT /api/snippets/[id] - Update a snippet
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: UpdateSnippetRequest = await request.json()

    // Check if snippet exists
    const existing = await prisma.wisdomSnippet.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Snippet not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    // Build update data
    const updateData: any = {}

    if (body.communityId !== undefined) updateData.communityId = body.communityId
    if (body.text !== undefined) updateData.text = body.text
    if (body.sourceType !== undefined) updateData.sourceType = body.sourceType
    if (body.sourceRef !== undefined) updateData.sourceRef = body.sourceRef
    if (body.themeTags !== undefined) updateData.themeTagsJson = JSON.stringify(body.themeTags)
    if (body.toneTags !== undefined) updateData.toneTagsJson = JSON.stringify(body.toneTags)
    if (body.lengthCategory !== undefined) updateData.lengthCategory = body.lengthCategory

    const snippet = await prisma.wisdomSnippet.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json(snippetToResponse(snippet))
  } catch (error: any) {
    console.error('Error updating snippet:', error)
    return NextResponse.json(
      { error: 'Failed to update snippet', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/snippets/[id] - Delete a snippet
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.wisdomSnippet.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting snippet:', error)

    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Snippet not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to delete snippet', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}
