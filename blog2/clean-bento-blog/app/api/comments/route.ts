import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { postId, parentId, authorName, authorEmail, content } = body

    // Validation
    if (!postId || !authorName || !content) {
      return NextResponse.json(
        { error: 'Missing required fields: postId, authorName, and content are required' },
        { status: 400 }
      )
    }

    if (content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Content cannot be empty' },
        { status: 400 }
      )
    }

    if (content.length > 5000) {
      return NextResponse.json(
        { error: 'Content is too long (max 5000 characters)' },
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

    // If parentId is provided, verify parent comment exists and belongs to same post
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parseInt(parentId) },
        select: { id: true, postId: true }
      })

      if (!parentComment || parentComment.postId !== parseInt(postId)) {
        return NextResponse.json(
          { error: 'Parent comment not found or does not belong to this post' },
          { status: 400 }
        )
      }
    }

    // Create comment
    const comment = await prisma.comment.create({
      data: {
        postId: parseInt(postId),
        parentId: parentId ? parseInt(parentId) : null,
        authorName: authorName.trim(),
        authorEmail: authorEmail ? authorEmail.trim() : null,
        content: content.trim()
      },
      include: {
        replies: {
          orderBy: { createdAt: 'asc' }
        },
        reactions: {
          select: {
            emoji: true,
            authorIdentifier: true
          }
        }
      }
    })

    return NextResponse.json(comment, { status: 201 })
  } catch (error) {
    console.error('Error creating comment:', error)
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    )
  }
}

