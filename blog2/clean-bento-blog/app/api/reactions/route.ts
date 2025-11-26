import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { headers } from 'next/headers'
import crypto from 'crypto'

// Helper to get author identifier from request (IP hash)
function getAuthorIdentifier(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'unknown'
  return crypto.createHash('sha256').update(ip).digest('hex').substring(0, 16)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { postId, commentId, emoji } = body

    // Validation
    if (!postId || !emoji) {
      return NextResponse.json(
        { error: 'Missing required fields: postId and emoji are required' },
        { status: 400 }
      )
    }

    // Validate emoji (should be a single emoji character)
    if (emoji.length > 2) {
      return NextResponse.json(
        { error: 'Invalid emoji' },
        { status: 400 }
      )
    }

    // Verify post exists
    const post = await prisma.post.findUnique({
      where: { id: parseInt(postId) },
      select: { id: true }
    })

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    // If commentId is provided, verify comment exists and belongs to same post
    if (commentId) {
      const comment = await prisma.comment.findUnique({
        where: { id: parseInt(commentId) },
        select: { id: true, postId: true }
      })

      if (!comment || comment.postId !== parseInt(postId)) {
        return NextResponse.json(
          { error: 'Comment not found or does not belong to this post' },
          { status: 400 }
        )
      }
    }

    const authorIdentifier = getAuthorIdentifier(request)

    // Check if reaction already exists
    const existingReaction = await prisma.reaction.findFirst({
      where: {
        postId: parseInt(postId),
        commentId: commentId ? parseInt(commentId) : null,
        emoji,
        authorIdentifier
      }
    })

    if (existingReaction) {
      // Remove reaction (toggle off)
      await prisma.reaction.delete({
        where: { id: existingReaction.id }
      })

      return NextResponse.json({ action: 'removed' })
    } else {
      // Add reaction
      const reaction = await prisma.reaction.create({
        data: {
          postId: parseInt(postId),
          commentId: commentId ? parseInt(commentId) : null,
          emoji,
          authorIdentifier
        }
      })

      return NextResponse.json({ action: 'added', reaction })
    }
  } catch (error: any) {
    // Handle unique constraint violation (race condition)
    if (error.code === 'P2002') {
      return NextResponse.json({ action: 'removed' })
    }
    console.error('Error toggling reaction:', error)
    return NextResponse.json(
      { error: 'Failed to toggle reaction' },
      { status: 500 }
    )
  }
}

