import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { collectionService } from '@/lib/services/collection-service'
import { withErrorHandler } from '@/lib/errors'

const addSnippetsSchema = z.object({
  snippetIds: z.array(z.string()).min(1),
  maintainOrder: z.boolean().optional().default(false),
})

const removeSnippetSchema = z.object({
  snippetId: z.string(),
})

/**
 * POST /api/collections/[id]/snippets - Add snippets to collection
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  const body = await request.json()
  const validated = addSnippetsSchema.parse(body)

  const result = await collectionService.addSnippetsToCollection({
    collectionId: params.id,
    ...validated,
  })

  return NextResponse.json({ added: result.count }, { status: 201 })
}, '/api/collections/[id]/snippets')

/**
 * DELETE /api/collections/[id]/snippets - Remove snippet from collection
 */
export const DELETE = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  const body = await request.json()
  const validated = removeSnippetSchema.parse(body)

  await collectionService.removeSnippetFromCollection(params.id, validated.snippetId)

  return NextResponse.json({ success: true })
}, '/api/collections/[id]/snippets')
