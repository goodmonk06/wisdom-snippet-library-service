import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CreateMappingRequest, ErrorResponse } from '@/types'

/**
 * GET /api/mappings - List all mappings with optional filters
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const scenarioId = searchParams.get('scenarioId')
    const snippetId = searchParams.get('snippetId')
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: any = {}

    if (scenarioId) {
      where.usageScenarioId = scenarioId
    }

    if (snippetId) {
      where.snippetId = snippetId
    }

    const mappings = await prisma.scenarioSnippetMapping.findMany({
      where,
      include: {
        usageScenario: true,
        snippet: true,
      },
      orderBy: { weight: 'desc' },
      take: limit,
      skip: offset,
    })

    const total = await prisma.scenarioSnippetMapping.count({ where })

    return NextResponse.json({
      data: mappings.map((m) => ({
        id: m.id,
        usageScenarioId: m.usageScenarioId,
        snippetId: m.snippetId,
        weight: m.weight,
        createdAt: m.createdAt.toISOString(),
        scenario: {
          key: m.usageScenario.key,
          name: m.usageScenario.name,
        },
        snippet: {
          text: m.snippet.text,
          sourceType: m.snippet.sourceType,
        },
      })),
      total,
      limit,
      offset,
    })
  } catch (error: any) {
    console.error('Error fetching mappings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch mappings', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}

/**
 * POST /api/mappings - Create a new mapping
 */
export async function POST(request: NextRequest) {
  try {
    const body: CreateMappingRequest = await request.json()

    // Validate required fields
    if (!body.usageScenarioId || !body.snippetId) {
      return NextResponse.json(
        { error: 'Missing required fields: usageScenarioId, snippetId' } as ErrorResponse,
        { status: 400 }
      )
    }

    // Check if scenario exists
    const scenario = await prisma.usageScenario.findUnique({
      where: { id: body.usageScenarioId },
    })

    if (!scenario) {
      return NextResponse.json(
        { error: 'Usage scenario not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    // Check if snippet exists
    const snippet = await prisma.wisdomSnippet.findUnique({
      where: { id: body.snippetId },
    })

    if (!snippet) {
      return NextResponse.json(
        { error: 'Snippet not found' } as ErrorResponse,
        { status: 404 }
      )
    }

    // Check if mapping already exists
    const existing = await prisma.scenarioSnippetMapping.findUnique({
      where: {
        usageScenarioId_snippetId: {
          usageScenarioId: body.usageScenarioId,
          snippetId: body.snippetId,
        },
      },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Mapping already exists' } as ErrorResponse,
        { status: 409 }
      )
    }

    const mapping = await prisma.scenarioSnippetMapping.create({
      data: {
        usageScenarioId: body.usageScenarioId,
        snippetId: body.snippetId,
        weight: body.weight || 1.0,
      },
    })

    return NextResponse.json(
      {
        id: mapping.id,
        usageScenarioId: mapping.usageScenarioId,
        snippetId: mapping.snippetId,
        weight: mapping.weight,
        createdAt: mapping.createdAt.toISOString(),
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Error creating mapping:', error)
    return NextResponse.json(
      { error: 'Failed to create mapping', details: error.message } as ErrorResponse,
      { status: 500 }
    )
  }
}
