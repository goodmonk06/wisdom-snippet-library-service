import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Wisdom Snippet Library',
  description: 'A library of wisdom snippets for contextual recommendations',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-gray-50">
          <nav className="bg-white shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16">
                <div className="flex space-x-8">
                  <a href="/" className="flex items-center px-3 py-2 text-gray-900 font-semibold">
                    Wisdom Library
                  </a>
                  <a href="/snippets" className="flex items-center px-3 py-2 text-gray-700 hover:text-gray-900">
                    Snippets
                  </a>
                  <a href="/scenarios" className="flex items-center px-3 py-2 text-gray-700 hover:text-gray-900">
                    Scenarios
                  </a>
                </div>
              </div>
            </div>
          </nav>
          <main>{children}</main>
        </div>
      </body>
    </html>
  )
}
