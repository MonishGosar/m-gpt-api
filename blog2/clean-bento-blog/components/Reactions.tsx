'use client'

import { useState } from 'react'

interface ReactionCounts {
  smile: number
  fire: number
  lightbulb: number
  heart: number
}

export default function Reactions() {
  const [reactions, setReactions] = useState<ReactionCounts>({
    smile: 0,
    fire: 17,
    lightbulb: 1,
    heart: 8,
  })
  
  const [userReactions, setUserReactions] = useState<Set<keyof ReactionCounts>>(new Set())
  
  const handleReaction = (type: keyof ReactionCounts) => {
    const newUserReactions = new Set(userReactions)
    const newReactions = { ...reactions }
    
    if (userReactions.has(type)) {
      // Remove reaction
      newUserReactions.delete(type)
      newReactions[type] = Math.max(0, newReactions[type] - 1)
    } else {
      // Add reaction
      newUserReactions.add(type)
      newReactions[type] = newReactions[type] + 1
    }
    
    setUserReactions(newUserReactions)
    setReactions(newReactions)
  }
  
  const totalReactions = Object.values(reactions).reduce((sum, count) => sum + count, 0)
  
  const reactionData = [
    { type: 'smile' as const, emoji: '😊', count: reactions.smile },
    { type: 'fire' as const, emoji: '🔥', count: reactions.fire },
    { type: 'lightbulb' as const, emoji: '💡', count: reactions.lightbulb },
    { type: 'heart' as const, emoji: '❤️', count: reactions.heart },
  ]
  
  return (
    <div className="mt-16 pt-8 border-t border-slate-200">
      <div className="text-center">
        <h3 className="text-xl font-medium text-slate-900 mb-6">Share Your Thoughts</h3>
        <div className="mb-8">
          <p className="text-slate-600 font-medium mb-4">{totalReactions} reader {totalReactions === 1 ? 'reaction' : 'reactions'}</p>
          <div className="flex items-center justify-center space-x-4">
            {reactionData.map(({ type, emoji, count }) => (
              <button
                key={type}
                onClick={() => handleReaction(type)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-200 ${
                  userReactions.has(type)
                    ? 'bg-blue-100 border-2 border-blue-300 text-blue-700 scale-105'
                    : 'bg-slate-100 hover:bg-slate-200 border-2 border-transparent hover:scale-105'
                }`}
              >
                <span className="text-lg">{emoji}</span>
                <span className="text-sm font-medium text-slate-600">{count}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
