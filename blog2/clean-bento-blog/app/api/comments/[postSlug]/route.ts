import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const revalidate = 30 // Revalidate every 30 seconds

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ postSlug: string }> }
) {
  try {
    const { postSlug } = await params

    // Find post by slug
    const post = await prisma.post.findUnique({
      where: { slug: postSlug },
      select: { id: true }
    })

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    // Fetch all comments for this post (top-level only, replies are nested)
    // Optimized query with minimal field selection
    const comments = await prisma.comment.findMany({
      where: {
        postId: post.id,
        parentId: null // Only top-level comments
      },
      select: {
        id: true,
        authorName: true,
        authorEmail: true,
        content: true,
        createdAt: true,
        replies: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            authorName: true,
            authorEmail: true,
            content: true,
            createdAt: true,
            replies: {
              orderBy: { createdAt: 'asc' },
              select: {
                id: true,
                authorName: true,
                authorEmail: true,
                content: true,
                createdAt: true,
                reactions: {
                  select: {
                    emoji: true,
                    authorIdentifier: true
                  }
                }
              }
            },
            reactions: {
              select: {
                emoji: true,
                authorIdentifier: true
              }
            }
          }
        },
        reactions: {
          select: {
            emoji: true,
            authorIdentifier: true
          }
        }
      },
      orderBy: { createdAt: 'asc' },
      take: 100 // Limit to prevent excessive data transfer
    })

    return NextResponse.json(comments, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    })
  } catch (error) {
    console.error('Error fetching comments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    )
  }
}

