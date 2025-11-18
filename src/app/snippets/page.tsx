'use client'

import { useEffect, useState } from 'react'
import { SnippetResponse } from '@/types'

export default function SnippetsPage() {
  const [snippets, setSnippets] = useState<SnippetResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    sourceType: '',
    lengthCategory: '',
    limit: 50,
  })

  useEffect(() => {
    fetchSnippets()
  }, [filters])

  const fetchSnippets = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.sourceType) params.set('sourceType', filters.sourceType)
      if (filters.lengthCategory) params.set('lengthCategory', filters.lengthCategory)
      params.set('limit', filters.limit.toString())

      const response = await fetch(`/api/snippets?${params}`)
      const data = await response.json()
      setSnippets(data.data || [])
    } catch (error) {
      console.error('Error fetching snippets:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Wisdom Snippets</h1>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source Type
              </label>
              <select
                value={filters.sourceType}
                onChange={(e) => setFilters({ ...filters, sourceType: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="">All</option>
                <option value="teacher">Teacher</option>
                <option value="member">Member</option>
                <option value="external">External</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Length Category
              </label>
              <select
                value={filters.lengthCategory}
                onChange={(e) => setFilters({ ...filters, lengthCategory: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="">All</option>
                <option value="short">Short (&lt; 100 chars)</option>
                <option value="medium">Medium (100-300 chars)</option>
                <option value="long">Long (&gt; 300 chars)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Limit
              </label>
              <select
                value={filters.limit}
                onChange={(e) => setFilters({ ...filters, limit: parseInt(e.target.value) })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="20">20</option>
                <option value="50">50</option>
                <option value="100">100</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading snippets...</p>
          </div>
        ) : snippets.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <p className="text-gray-600">No snippets found. Add some to get started!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {snippets.map((snippet) => (
              <div key={snippet.id} className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-2">
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      {snippet.sourceType}
                    </span>
                    <span className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                      {snippet.lengthCategory}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(snippet.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-gray-900 mb-3 text-lg">{snippet.text}</p>

                {snippet.themeTags.length > 0 && (
                  <div className="flex gap-2 flex-wrap mb-2">
                    <span className="text-xs font-semibold text-gray-600">Themes:</span>
                    {snippet.themeTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {snippet.toneTags.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-gray-600">Tones:</span>
                    {snippet.toneTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {snippet.sourceRef && (
                  <div className="mt-3 text-sm text-gray-500">
                    Source: {snippet.sourceRef}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 text-center text-sm text-gray-600">
          Showing {snippets.length} snippet{snippets.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  )
}
