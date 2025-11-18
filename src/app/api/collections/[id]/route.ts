import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { collectionService } from '@/lib/services/collection-service'
import { withErrorHandler, NotFoundError } from '@/lib/errors'

const updateCollectionSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  isPublic: z.boolean().optional(),
  isOrdered: z.boolean().optional(),
  metadata: z.record(z.any()).optional(),
})

/**
 * GET /api/collections/[id] - Get collection
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  const searchParams = request.nextUrl.searchParams
  const includeSnippets = searchParams.get('includeSnippets') !== 'false'

  const collection = await collectionService.getCollectionById(params.id, includeSnippets)

  if (!collection) {
    throw new NotFoundError('Collection', params.id)
  }

  return NextResponse.json(collection)
}, '/api/collections/[id]')

/**
 * PUT /api/collections/[id] - Update collection
 */
export const PUT = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  const body = await request.json()
  const validated = updateCollectionSchema.parse(body)

  const collection = await collectionService.updateCollection(params.id, validated)

  return NextResponse.json(collection)
}, '/api/collections/[id]')

/**
 * DELETE /api/collections/[id] - Delete collection
 */
export const DELETE = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  await collectionService.deleteCollection(params.id)

  return NextResponse.json({ success: true })
}, '/api/collections/[id]')
