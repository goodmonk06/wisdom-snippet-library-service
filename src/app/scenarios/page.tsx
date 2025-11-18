'use client'

import { useEffect, useState } from 'react'
import { ScenarioResponse } from '@/types'

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState<ScenarioResponse[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchScenarios()
  }, [])

  const fetchScenarios = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/scenarios')
      const data = await response.json()
      setScenarios(data.data || [])
    } catch (error) {
      console.error('Error fetching scenarios:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Usage Scenarios</h1>
        <p className="text-gray-600 mb-6">
          Scenarios define contexts where wisdom snippets are used, such as post-ritual DMs,
          daily reminders, or content generation.
        </p>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading scenarios...</p>
          </div>
        ) : scenarios.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <p className="text-gray-600">No scenarios found. Add some to get started!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {scenarios.map((scenario) => (
              <div key={scenario.id} className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-gray-900 mb-1">
                      {scenario.name}
                    </h2>
                    <code className="text-sm bg-gray-100 text-gray-700 px-2 py-1 rounded">
                      {scenario.key}
                    </code>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(scenario.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div
                  className="prose prose-sm max-w-none mb-4"
                  dangerouslySetInnerHTML={{
                    __html: scenario.descriptionMarkdown.replace(/\n/g, '<br />'),
                  }}
                />

                {Object.keys(scenario.contextHints).length > 0 && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-md">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">
                      Context Hints
                    </h3>
                    <div className="space-y-1">
                      {Object.entries(scenario.contextHints).map(([key, value]) => (
                        <div key={key} className="text-sm">
                          <span className="font-medium text-gray-700">{key}:</span>{' '}
                          <span className="text-gray-600">
                            {typeof value === 'object'
                              ? JSON.stringify(value)
                              : String(value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <a
                    href={`/api/snippets/random?scenarioKey=${scenario.key}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Test API: Get random snippet for this scenario →
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 text-center text-sm text-gray-600">
          Showing {scenarios.length} scenario{scenarios.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  )
}
