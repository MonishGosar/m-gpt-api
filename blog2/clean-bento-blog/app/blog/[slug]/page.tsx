import { prisma } from '@/lib/db'
import Article from '@/components/Article'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import type { Metadata } from 'next'
import dynamic from 'next/dynamic'
import { ErrorBoundary } from '@/components/ErrorBoundary'

// Lazy load CommentsSection to improve initial page load
const CommentsSection = dynamic(() => import('@/components/CommentsSection'), {
  loading: () => (
    <div className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-700">
      <div className="text-center py-8">
        <p className="text-slate-600 dark:text-slate-400">Loading comments...</p>
      </div>
    </div>
  ),
  ssr: true,
})

export const revalidate = 3600 // Revalidate every hour

export async function generateStaticParams() {
  const posts = await prisma.post.findMany({ 
    where: { published: true },
    select: { slug: true } 
  })
  return posts.map(p => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  // Optimize: only fetch fields needed for metadata
  const post = await prisma.post.findUnique({ 
    where: { slug },
    select: {
      title: true,
      tldr: true,
      createdAt: true,
      updatedAt: true,
      published: true
    }
  })
  
  if (!post || !post.published) {
    return {
      title: 'Post Not Found',
    }
  }

  const description = post.tldr || `Read ${post.title} on Monish Gosar's blog`

  return {
    title: `${post.title} | Monish Gosar`,
    description,
    openGraph: {
      title: post.title,
      description,
      type: 'article',
      publishedTime: post.createdAt.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
    },
    twitter: {
      card: 'summary',
      title: post.title,
      description,
    },
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await prisma.post.findUnique({ 
    where: { slug },
    select: {
      id: true,
      title: true,
      tldr: true,
      content: true,
      tags: true,
      createdAt: true,
      published: true,
    }
  })
  if (!post || !post.published) return notFound()
  
  const tags = post.tags ? JSON.parse(post.tags) : []

  return (
    <div className="max-w-3xl mx-auto py-12">
      <header className="mb-12">
        <div className="flex items-center space-x-4 text-sm text-slate-500 dark:text-slate-400 mb-6">
          <time className="flex items-center space-x-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>
              {new Date(post.createdAt).toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
          </time>
          <div className="flex items-center space-x-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>10 min read</span>
          </div>
        </div>
        
        <h1 className="text-3xl font-medium text-slate-900 dark:text-white leading-tight mb-8">
          {post.title}
        </h1>
        
        {post.tldr && (
          <div className="mb-8">
            <p className="text-lg text-slate-600 dark:text-slate-300 leading-normal">
              {post.tldr}
            </p>
          </div>
        )}
        
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {tags.map((tag: string) => (
              <span 
                key={tag} 
                className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1 rounded text-sm font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>
      
      <Article>
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]} 
          rehypePlugins={[rehypeSlug, [rehypeAutolinkHeadings, { behavior: 'wrap' }]]}
        >
          {post.content}
        </ReactMarkdown>
      </Article>

      <ErrorBoundary>
        <Suspense fallback={
          <div className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-700">
            <div className="text-center py-8">
              <p className="text-slate-600 dark:text-slate-400">Loading comments...</p>
            </div>
          </div>
        }>
          <CommentsSection postId={post.id} postSlug={slug} />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}
