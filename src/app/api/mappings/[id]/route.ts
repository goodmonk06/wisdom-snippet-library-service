import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ErrorResponse } from '@/types'

/**
 * GET /api/mappings/[id] - Get a single mapping by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const mapping = await prisma.scenarioSnippetMapping.findUnique({
      where: { id: params.id },
      include: {
        usageScenario: true,
        snippet: true,
      },
    })

    if (!mapping) {
      return NextResponse.json(
        { error: 'Mapping not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    return NextResponse.json({
      id: mapping.id,
      usageScenarioId: mapping.usageScenarioId,
      snippetId: mapping.snippetId,
      weight: mapping.weight,
      createdAt: mapping.createdAt.toISOString(),
      scenario: {
        key: mapping.usageScenario.key,
        name: mapping.usageScenario.name,
      },
      snippet: {
        text: mapping.snippet.text,
        sourceType: mapping.snippet.sourceType,
      },
    })
  } catch (error: any) {
    console.error('Error fetching mapping:', error)
    return NextResponse.json(
      { error: 'Failed to fetch mapping', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}

/**
 * PUT /api/mappings/[id] - Update a mapping's weight
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()

    if (typeof body.weight !== 'number') {
      return NextResponse.json(
        { error: 'Invalid weight value' } as ErrorResponse,
        { status: 400 }
      )
    }

    const mapping = await prisma.scenarioSnippetMapping.update({
      where: { id: params.id },
      data: { weight: body.weight },
    })

    return NextResponse.json({
      id: mapping.id,
      usageScenarioId: mapping.usageScenarioId,
      snippetId: mapping.snippetId,
      weight: mapping.weight,
      createdAt: mapping.createdAt.toISOString(),
    })
  } catch (error: any) {
    console.error('Error updating mapping:', error)

    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Mapping not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update mapping', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/mappings/[id] - Delete a mapping
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.scenarioSnippetMapping.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting mapping:', error)

    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Mapping not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to delete mapping', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}
