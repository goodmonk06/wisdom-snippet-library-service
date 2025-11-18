import { NextResponse } from 'next/server'
import { metrics } from '@/lib/metrics'

/**
 * GET /api/metrics - View current metrics
 */
export async function GET() {
  const allMetrics = metrics.getAllMetrics()

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    metrics: allMetrics,
  })
}
