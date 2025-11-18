import { logger } from './logger'

/**
 * Simple metrics tracking system
 * In production, this could be replaced with Prometheus, Datadog, etc.
 */

interface MetricEntry {
  name: string
  value: number
  labels?: Record<string, string>
  timestamp: Date
}

class MetricsCollector {
  private counters: Map<string, number> = new Map()
  private histograms: Map<string, number[]> = new Map()
  private gauges: Map<string, number> = new Map()

  /**
   * Increment a counter
   */
  incrementCounter(name: string, value: number = 1, labels?: Record<string, string>) {
    const key = this.buildKey(name, labels)
    const current = this.counters.get(key) || 0
    this.counters.set(key, current + value)

    logger.debug({ metric: name, value, labels }, 'Counter incremented')
  }

  /**
   * Record a value in a histogram (e.g., response times)
   */
  recordHistogram(name: string, value: number, labels?: Record<string, string>) {
    const key = this.buildKey(name, labels)
    const values = this.histograms.get(key) || []
    values.push(value)
    this.histograms.set(key, values)

    logger.debug({ metric: name, value, labels }, 'Histogram value recorded')
  }

  /**
   * Set a gauge value (e.g., current connections)
   */
  setGauge(name: string, value: number, labels?: Record<string, string>) {
    const key = this.buildKey(name, labels)
    this.gauges.set(key, value)

    logger.debug({ metric: name, value, labels }, 'Gauge set')
  }

  /**
   * Get counter value
   */
  getCounter(name: string, labels?: Record<string, string>): number {
    const key = this.buildKey(name, labels)
    return this.counters.get(key) || 0
  }

  /**
   * Get histogram statistics
   */
  getHistogramStats(
    name: string,
    labels?: Record<string, string>
  ): { count: number; min: number; max: number; avg: number; p50: number; p95: number; p99: number } | null {
    const key = this.buildKey(name, labels)
    const values = this.histograms.get(key)

    if (!values || values.length === 0) return null

    const sorted = [...values].sort((a, b) => a - b)
    const count = sorted.length
    const sum = sorted.reduce((a, b) => a + b, 0)

    return {
      count,
      min: sorted[0],
      max: sorted[count - 1],
      avg: sum / count,
      p50: this.percentile(sorted, 0.5),
      p95: this.percentile(sorted, 0.95),
      p99: this.percentile(sorted, 0.99),
    }
  }

  /**
   * Get gauge value
   */
  getGauge(name: string, labels?: Record<string, string>): number | null {
    const key = this.buildKey(name, labels)
    return this.gauges.get(key) ?? null
  }

  /**
   * Get all metrics
   */
  getAllMetrics() {
    return {
      counters: Array.from(this.counters.entries()).map(([key, value]) => ({
        key,
        value,
      })),
      histograms: Array.from(this.histograms.entries()).map(([key, values]) => ({
        key,
        stats: this.getHistogramStats(key),
      })),
      gauges: Array.from(this.gauges.entries()).map(([key, value]) => ({
        key,
        value,
      })),
    }
  }

  /**
   * Reset all metrics
   */
  reset() {
    this.counters.clear()
    this.histograms.clear()
    this.gauges.clear()
  }

  private buildKey(name: string, labels?: Record<string, string>): string {
    if (!labels || Object.keys(labels).length === 0) {
      return name
    }

    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}:${value}`)
      .join(',')

    return `${name}{${labelStr}}`
  }

  private percentile(sorted: number[], p: number): number {
    const index = Math.ceil(sorted.length * p) - 1
    return sorted[Math.max(0, index)]
  }
}

// Singleton instance
export const metrics = new MetricsCollector()

// Convenience functions
export const trackApiRequest = (method: string, endpoint: string) => {
  metrics.incrementCounter('api_requests_total', 1, { method, endpoint })
}

export const trackApiResponse = (
  method: string,
  endpoint: string,
  status: number,
  duration: number
) => {
  metrics.incrementCounter('api_responses_total', 1, { method, endpoint, status: String(status) })
  metrics.recordHistogram('api_response_duration_ms', duration, { method, endpoint })
}

export const trackSnippetRetrieval = (scenarioKey?: string, hasFilters: boolean = false) => {
  metrics.incrementCounter('snippets_retrieved_total', 1, {
    scenario: scenarioKey || 'none',
    filtered: String(hasFilters),
  })
}

export const trackSnippetCreated = (sourceType: string) => {
  metrics.incrementCounter('snippets_created_total', 1, { source_type: sourceType })
}

export const trackScenarioUsage = (scenarioKey: string) => {
  metrics.incrementCounter('scenario_usage_total', 1, { scenario: scenarioKey })
}
