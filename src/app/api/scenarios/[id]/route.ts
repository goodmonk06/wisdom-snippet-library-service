import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { scenarioToResponse } from '@/lib/utils'
import { UpdateScenarioRequest, ErrorResponse } from '@/types'

/**
 * GET /api/scenarios/[id] - Get a single scenario by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const scenario = await prisma.usageScenario.findUnique({
      where: { id: params.id },
      include: {
        snippetMappings: {
          include: {
            snippet: true,
          },
          orderBy: { weight: 'desc' },
        },
      },
    })

    if (!scenario) {
      return NextResponse.json(
        { error: 'Scenario not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    return NextResponse.json({
      ...scenarioToResponse(scenario),
      mappings: scenario.snippetMappings.map((m) => ({
        id: m.id,
        snippetId: m.snippetId,
        weight: m.weight,
        snippet: {
          id: m.snippet.id,
          text: m.snippet.text,
          sourceType: m.snippet.sourceType,
        },
      })),
    })
  } catch (error: any) {
    console.error('Error fetching scenario:', error)
    return NextResponse.json(
      { error: 'Failed to fetch scenario', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}

/**
 * PUT /api/scenarios/[id] - Update a scenario
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: UpdateScenarioRequest = await request.json()

    // Check if scenario exists
    const existing = await prisma.usageScenario.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Scenario not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    // If updating key, check it doesn't conflict
    if (body.key && body.key !== existing.key) {
      const conflict = await prisma.usageScenario.findUnique({
        where: { key: body.key },
      })

      if (conflict) {
        return NextResponse.json(
          { error: 'Scenario with this key already exists' } as ErrorResponse,
          { status: 409 }
        )
      }
    }

    // Build update data
    const updateData: any = {}

    if (body.key !== undefined) updateData.key = body.key
    if (body.name !== undefined) updateData.name = body.name
    if (body.descriptionMarkdown !== undefined) updateData.descriptionMarkdown = body.descriptionMarkdown
    if (body.contextHints !== undefined) updateData.contextHintsJson = JSON.stringify(body.contextHints)

    const scenario = await prisma.usageScenario.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json(scenarioToResponse(scenario))
  } catch (error: any) {
    console.error('Error updating scenario:', error)
    return NextResponse.json(
      { error: 'Failed to update scenario', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/scenarios/[id] - Delete a scenario
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.usageScenario.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting scenario:', error)

    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Scenario not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to delete scenario', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}
