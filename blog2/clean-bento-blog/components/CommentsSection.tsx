'use client'

import { useState, useEffect, useCallback } from 'react'
import CommentForm from './CommentForm'
import CommentItem from './CommentItem'
import ReactionButtons from './ReactionButtons'
import { ErrorBoundary } from './ErrorBoundary'

interface Comment {
  id: number
  authorName: string
  authorEmail: string | null
  content: string
  createdAt: string
  replies?: Comment[]
  reactions?: Array<{ emoji: string; authorIdentifier: string }>
}

interface CommentsSectionProps {
  postId: number
  postSlug: string
}

export default function CommentsSection({ postId, postSlug }: CommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCommentForm, setShowCommentForm] = useState(false)

  const fetchComments = useCallback(async () => {
    try {
      setIsLoading(true)
      // Fetch comments - Next.js will deduplicate concurrent requests
      const response = await fetch(`/api/comments/${postSlug}`, {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        },
      })
      
      if (!response.ok) {
        throw new Error('Failed to fetch comments')
      }

      const data = await response.json()
      setComments(data)
      setError(null)
    } catch (err) {
      setError('Failed to load comments. Please try again later.')
      console.error('Error fetching comments:', err)
    } finally {
      setIsLoading(false)
    }
  }, [postSlug])

  useEffect(() => {
    fetchComments()
  }, [fetchComments])

  const handleCommentAdded = useCallback(() => {
    fetchComments()
  }, [fetchComments])

  return (
    <ErrorBoundary>
      <div className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-700">
      <div className="mb-8">
        <h2 className="text-2xl font-medium text-slate-900 dark:text-slate-100 mb-2">
          Comments
        </h2>
        <p className="text-slate-600 dark:text-slate-400">
          Share your thoughts and join the conversation
        </p>
      </div>

      {/* Post-level reactions */}
      <div className="mb-8">
        <ReactionButtons postId={postId} />
      </div>

      {/* Comment form */}
      {!showCommentForm ? (
        <button
          onClick={() => setShowCommentForm(true)}
          className="w-full md:w-auto px-6 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg font-medium hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors mb-8"
        >
          Write a comment
        </button>
      ) : (
        <div className="mb-8">
          <CommentForm
            postId={postId}
            onSuccess={handleCommentAdded}
            onCancel={() => setShowCommentForm(false)}
          />
        </div>
      )}

      {/* Comments list */}
      {isLoading ? (
        <div className="text-center py-8">
          <p className="text-slate-600 dark:text-slate-400">Loading comments...</p>
        </div>
      ) : error ? (
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-slate-600 dark:text-slate-400">No comments yet. Be the first to comment!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={postId}
              onCommentAdded={handleCommentAdded}
            />
          ))}
        </div>
      )}
      </div>
    </ErrorBoundary>
  )
}

