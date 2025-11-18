import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { collectionService } from '@/lib/services/collection-service'
import { handleApiError, withErrorHandler } from '@/lib/errors'

const createCollectionSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  communityId: z.string().optional(),
  isPublic: z.boolean().optional().default(false),
  isOrdered: z.boolean().optional().default(false),
  createdBy: z.string().optional(),
  metadata: z.record(z.any()).optional(),
})

/**
 * GET /api/collections - List collections
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const searchParams = request.nextUrl.searchParams

  const filters = {
    communityId: searchParams.get('communityId') || undefined,
    isPublic: searchParams.get('isPublic')
      ? searchParams.get('isPublic') === 'true'
      : undefined,
    createdBy: searchParams.get('createdBy') || undefined,
    limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50,
    offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0,
  }

  const result = await collectionService.listCollections(filters)

  return NextResponse.json(result)
}, '/api/collections')

/**
 * POST /api/collections - Create collection
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json()
  const validated = createCollectionSchema.parse(body)

  const collection = await collectionService.createCollection(validated)

  return NextResponse.json(collection, { status: 201 })
}, '/api/collections')
