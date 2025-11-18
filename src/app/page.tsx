export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Wisdom Snippet Library
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          A curated library of wisdom snippets for contextual recommendations
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-12">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4">Snippets</h2>
            <p className="text-gray-600 mb-4">
              Browse and manage short pieces of wisdom, quotes, and teachings.
              Filter by theme, tone, and usage context.
            </p>
            <a
              href="/snippets"
              className="inline-block bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
            >
              View Snippets
            </a>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4">Scenarios</h2>
            <p className="text-gray-600 mb-4">
              Define usage contexts where snippets are used, such as
              post-ritual DMs or daily reminders.
            </p>
            <a
              href="/scenarios"
              className="inline-block bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700"
            >
              View Scenarios
            </a>
          </div>
        </div>

        <div className="mt-16 max-w-3xl mx-auto">
          <h3 className="text-2xl font-semibold mb-4">API Endpoints</h3>
          <div className="bg-white p-6 rounded-lg shadow-md text-left">
            <div className="space-y-4">
              <div>
                <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                  GET /api/snippets/random?theme=...&tone=...&scenarioKey=...
                </code>
                <p className="text-gray-600 mt-2 text-sm">
                  Get a random snippet with weighted scoring based on filters
                </p>
              </div>
              <div>
                <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                  GET /api/snippets/search?q=...&limit=...
                </code>
                <p className="text-gray-600 mt-2 text-sm">
                  Search snippets by text query
                </p>
              </div>
              <div>
                <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                  GET /api/snippets
                </code>
                <p className="text-gray-600 mt-2 text-sm">
                  List all snippets with pagination
                </p>
              </div>
              <div>
                <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                  GET /api/scenarios
                </code>
                <p className="text-gray-600 mt-2 text-sm">
                  List all usage scenarios
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
