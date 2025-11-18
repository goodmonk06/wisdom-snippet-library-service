import { NextRequest, NextResponse } from 'next/server'
import { collectionService } from '@/lib/services/collection-service'
import { withErrorHandler, NotFoundError } from '@/lib/errors'
import { snippetToResponse } from '@/lib/utils'

/**
 * GET /api/collections/[id]/random - Get random snippet from collection
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  const snippet = await collectionService.getRandomSnippetFromCollection(params.id)

  if (!snippet) {
    throw new NotFoundError('No snippets in collection')
  }

  return NextResponse.json(snippetToResponse(snippet))
}, '/api/collections/[id]/random')
