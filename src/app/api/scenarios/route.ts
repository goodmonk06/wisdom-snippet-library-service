import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { scenarioToResponse } from '@/lib/utils'
import { CreateScenarioRequest, ErrorResponse } from '@/types'

/**
 * GET /api/scenarios - List all scenarios
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')

    const scenarios = await prisma.usageScenario.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    })

    const total = await prisma.usageScenario.count()

    return NextResponse.json({
      data: scenarios.map(scenarioToResponse),
      total,
      limit,
      offset,
    })
  } catch (error: any) {
    console.error('Error fetching scenarios:', error)
    return NextResponse.json(
      { error: 'Failed to fetch scenarios', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}

/**
 * POST /api/scenarios - Create a new scenario
 */
export async function POST(request: NextRequest) {
  try {
    const body: CreateScenarioRequest = await request.json()

    // Validate required fields
    if (!body.key || !body.name || !body.descriptionMarkdown) {
      return NextResponse.json(
        { error: 'Missing required fields: key, name, descriptionMarkdown' } as ErrorResponse,
        { status: 400 }
      )
    }

    // Check if key already exists
    const existing = await prisma.usageScenario.findUnique({
      where: { key: body.key },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Scenario with this key already exists' } as ErrorResponse,
        { status: 409 }
      )
    }

    const scenario = await prisma.usageScenario.create({
      data: {
        key: body.key,
        name: body.name,
        descriptionMarkdown: body.descriptionMarkdown,
        contextHintsJson: JSON.stringify(body.contextHints || {}),
      },
    })

    return NextResponse.json(scenarioToResponse(scenario), { status: 201 })
  } catch (error: any) {
    console.error('Error creating scenario:', error)
    return NextResponse.json(
      { error: 'Failed to create scenario', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}
