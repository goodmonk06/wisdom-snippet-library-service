import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withErrorHandler, NotFoundError } from '@/lib/errors'

/**
 * GET /api/analytics/snippets/[id] - Get snippet usage statistics
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  const searchParams = request.nextUrl.searchParams
  const days = parseInt(searchParams.get('days') || '30')
  const since = new Date()
  since.setDate(since.getDate() - days)

  const snippet = await prisma.wisdomSnippet.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      text: true,
      usageCount: true,
      viewCount: true,
      createdAt: true,
    },
  })

  if (!snippet) {
    throw new NotFoundError('Snippet', params.id)
  }

  const [usageLogs, scenarioBreakdown, reactionStats] = await Promise.all([
    prisma.snippetUsageLog.count({
      where: {
        snippetId: params.id,
        createdAt: { gte: since },
      },
    }),
    prisma.snippetUsageLog.groupBy({
      by: ['scenarioId'],
      where: {
        snippetId: params.id,
        createdAt: { gte: since },
        scenarioId: { not: null },
      },
      _count: true,
    }),
    prisma.snippetUsageLog.groupBy({
      by: ['userReaction'],
      where: {
        snippetId: params.id,
        createdAt: { gte: since },
        userReaction: { not: null },
      },
      _count: true,
    }),
  ])

  // Get scenario names
  const scenarioIds = scenarioBreakdown.map((s) => s.scenarioId).filter((id): id is string => id !== null)
  const scenarios = await prisma.usageScenario.findMany({
    where: { id: { in: scenarioIds } },
    select: { id: true, name: true },
  })

  const scenarioMap = new Map(scenarios.map((s) => [s.id, s.name]))

  return NextResponse.json({
    snippet: {
      id: snippet.id,
      textPreview: snippet.text.substring(0, 100) + '...',
      totalUsageCount: snippet.usageCount,
      totalViewCount: snippet.viewCount,
      createdAt: snippet.createdAt.toISOString(),
    },
    period: {
      days,
      since: since.toISOString(),
    },
    stats: {
      retrievals: usageLogs,
      byScenario: scenarioBreakdown.map((s) => ({
        scenarioName: s.scenarioId ? scenarioMap.get(s.scenarioId) : 'Unknown',
        count: s._count,
      })),
      reactions: reactionStats.map((r) => ({
        reaction: r.userReaction,
        count: r._count,
      })),
    },
  })
}, '/api/analytics/snippets/[id]')
