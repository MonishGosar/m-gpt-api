'use client'

import { useState, useMemo, memo } from 'react'
import CommentForm from './CommentForm'
import ReactionButtons from './ReactionButtons'

interface Comment {
  id: number
  authorName: string
  authorEmail: string | null
  content: string
  createdAt: string
  replies?: Comment[]
  reactions?: Array<{ emoji: string; authorIdentifier: string }>
}

interface CommentItemProps {
  comment: Comment
  postId: number
  onCommentAdded: () => void
  depth?: number
}

const CommentItem = memo(function CommentItem({ comment, postId, onCommentAdded, depth = 0 }: CommentItemProps) {
  const [showReplyForm, setShowReplyForm] = useState(false)
  const maxDepth = 2 // Limit nesting depth

  const formatDate = useMemo(() => {
    const date = new Date(comment.createdAt)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) return 'just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }, [comment.createdAt])

  return (
    <div className={`${depth > 0 ? 'ml-6 md:ml-8 mt-4' : ''}`}>
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-slate-300 dark:bg-slate-600 flex items-center justify-center">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {comment.authorName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {comment.authorName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatDate}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-3">
          <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">
            {comment.content}
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <ReactionButtons
            postId={postId}
            commentId={comment.id}
            initialReactions={comment.reactions || []}
          />
          
          {depth < maxDepth && (
            <button
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              {showReplyForm ? 'Cancel' : 'Reply'}
            </button>
          )}
        </div>

        {showReplyForm && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <CommentForm
              postId={postId}
              parentId={comment.id}
              onSuccess={() => {
                setShowReplyForm(false)
                onCommentAdded()
              }}
              onCancel={() => setShowReplyForm(false)}
              placeholder={`Reply to ${comment.authorName}...`}
            />
          </div>
        )}
      </div>

      {/* Render nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-4 space-y-4">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              onCommentAdded={onCommentAdded}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
})

export default CommentItem

