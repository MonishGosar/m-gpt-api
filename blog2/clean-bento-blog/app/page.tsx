import { prisma } from '@/lib/db'
import BentoGrid from '@/components/BentoGrid'
import Image from 'next/image'

// Calculate read time efficiently (200 words/min, ~5 chars/word)
function calculateReadTime(contentLength: number): number {
  const wordsPerMinute = 200
  const charsPerWord = 5
  const words = contentLength / charsPerWord
  return Math.max(1, Math.ceil(words / wordsPerMinute))
}

export const revalidate = 60 // Revalidate every 60 seconds

export default async function HomePage() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
    select: { 
      slug: true, 
      title: true, 
      tldr: true, 
      createdAt: true, 
      tags: true, 
      content: true // Still needed for read time calculation
    },
  })
  
  // Map posts with pre-calculated read times
  const postsWithReadTime = posts.map(post => ({
    ...post,
    readTime: calculateReadTime(post.content.length)
  }))
  return (
    <div className="py-8">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-3 animate-fade-in">
          <Image 
            src="/icon.png" 
            alt="Monish Gosar" 
            width={48} 
            height={48} 
            className="rounded-xl shadow-sm transition-transform hover:scale-105 duration-200"
            priority
          />
          <h1 className="text-3xl font-medium text-slate-900 dark:text-white">Writing</h1>
        </div>
        <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl animate-fade-in-delay">
          Thoughts on artificial intelligence, machine learning systems, and the challenges of building 
          production-ready applications. Sharing lessons from research and engineering practice.
        </p>
      </div>
      <BentoGrid posts={postsWithReadTime} />
    </div>
  )
}
