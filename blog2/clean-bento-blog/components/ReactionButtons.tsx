'use client'

import { useState, useEffect, useCallback, memo } from 'react'

interface ReactionButtonsProps {
  postId: number
  commentId?: number
  initialReactions?: Array<{ emoji: string; authorIdentifier: string }>
}

const AVAILABLE_EMOJIS = ['👍', '❤️', '🔥'] // 2-3 emojis as requested

const ReactionButtons = memo(function ReactionButtons({ postId, commentId, initialReactions = [] }: ReactionButtonsProps) {
  const [reactionCounts, setReactionCounts] = useState<Record<string, number>>({})
  const [userReactions, setUserReactions] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(false)

  // Initialize reaction counts from initialReactions prop
  useEffect(() => {
    const counts: Record<string, number> = {}
    AVAILABLE_EMOJIS.forEach(emoji => {
      counts[emoji] = 0
    })
    
    initialReactions.forEach(reaction => {
      if (AVAILABLE_EMOJIS.includes(reaction.emoji)) {
        counts[reaction.emoji] = (counts[reaction.emoji] || 0) + 1
      }
    })
    
    setReactionCounts(counts)
  }, [initialReactions])

  const handleReaction = useCallback(async (emoji: string) => {
    if (isLoading) return

    setIsLoading(true)
    const wasReacted = userReactions.has(emoji)

    // Optimistic update
    const newUserReactions = new Set(userReactions)
    const newReactionCounts = { ...reactionCounts }

    if (wasReacted) {
      newUserReactions.delete(emoji)
      newReactionCounts[emoji] = Math.max(0, (newReactionCounts[emoji] || 0) - 1)
    } else {
      newUserReactions.add(emoji)
      newReactionCounts[emoji] = (newReactionCounts[emoji] || 0) + 1
    }

    setUserReactions(newUserReactions)
    setReactionCounts(newReactionCounts)

    try {
      const response = await fetch('/api/reactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          postId,
          commentId: commentId || null,
          emoji,
        }),
      })

      if (!response.ok) {
        // Revert optimistic update on error
        setUserReactions(userReactions)
        setReactionCounts(reactionCounts)
        throw new Error('Failed to toggle reaction')
      }

      const data = await response.json()
      
      // Update counts based on server response if needed
      if (data.action === 'removed' && !wasReacted) {
        // Server says removed but we thought it was added - revert
        setUserReactions(userReactions)
        setReactionCounts(reactionCounts)
      } else if (data.action === 'added' && wasReacted) {
        // Server says added but we thought it was removed - revert
        setUserReactions(userReactions)
        setReactionCounts(reactionCounts)
      }
    } catch (error) {
      // Revert optimistic update on error
      setUserReactions(userReactions)
      setReactionCounts(reactionCounts)
      console.error('Error toggling reaction:', error)
    } finally {
      setIsLoading(false)
    }
  }, [postId, commentId, isLoading, userReactions, reactionCounts])

  return (
    <div className="flex items-center space-x-2">
      {AVAILABLE_EMOJIS.map((emoji) => {
        const count = reactionCounts[emoji] || 0
        const isReacted = userReactions.has(emoji)
        
        return (
          <button
            key={emoji}
            onClick={() => handleReaction(emoji)}
            disabled={isLoading}
            className={`flex items-center space-x-1 px-2 py-1 rounded-full text-sm transition-all duration-200 ${
              isReacted
                ? 'bg-blue-100 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 scale-105'
                : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 border border-transparent hover:scale-105'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            title={`${emoji} ${count > 0 ? count : ''}`}
          >
            <span className="text-base">{emoji}</span>
            {count > 0 && (
              <span className={`text-xs font-medium ${isReacted ? 'text-blue-700 dark:text-blue-300' : 'text-slate-600 dark:text-slate-400'}`}>
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
})

export default ReactionButtons

