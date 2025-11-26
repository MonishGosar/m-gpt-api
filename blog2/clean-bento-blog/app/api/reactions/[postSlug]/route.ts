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

    // Fetch all reactions for this post
    const reactions = await prisma.reaction.findMany({
      where: {
        postId: post.id
      },
      select: {
        id: true,
        commentId: true,
        emoji: true,
        authorIdentifier: true
      }
    })

    // Group reactions by emoji and commentId
    const groupedReactions: Record<string, Record<string, number>> = {}
    
    reactions.forEach(reaction => {
      const key = reaction.commentId?.toString() || 'post'
      if (!groupedReactions[reaction.emoji]) {
        groupedReactions[reaction.emoji] = {}
      }
      if (!groupedReactions[reaction.emoji][key]) {
        groupedReactions[reaction.emoji][key] = 0
      }
      groupedReactions[reaction.emoji][key]++
    })

    return NextResponse.json(groupedReactions, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    })
  } catch (error) {
    console.error('Error fetching reactions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch reactions' },
      { status: 500 }
    )
  }
}

