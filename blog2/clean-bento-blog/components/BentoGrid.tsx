import Link from 'next/link'

export type BentoPost = {
  slug: string
  title: string
  tldr?: string | null
  createdAt: string | Date
  tags?: string | null
  content: string
  readTime?: number // Pre-calculated read time
}

// Calculate read time based on content length (fallback if not provided)
function calculateReadTime(content: string): number {
  const wordsPerMinute = 200;
  const charsPerWord = 5;
  const words = content.length / charsPerWord;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

export default function BentoGrid({ posts }: { posts: BentoPost[] }) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600 dark:text-slate-300">No posts yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Featured Article */}
      {posts.length > 0 && (() => {
        const featuredPost = posts[0];
        const featuredTags = featuredPost.tags ? JSON.parse(featuredPost.tags) : [];
        const readTime = featuredPost.readTime || calculateReadTime(featuredPost.content);
        
        return (
          <article className="group border border-slate-200 dark:border-slate-700 rounded-lg p-6 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-sm dark:bg-slate-800/50 transition-all duration-200 animate-slide-up">
            <Link href={`/blog/${featuredPost.slug}`} className="block transform group-hover:scale-[1.01] transition-transform duration-200">
              <div className="space-y-3">
                <div className="flex items-center space-x-4 text-sm text-slate-500 dark:text-slate-400">
                  <time className="flex items-center space-x-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>
                      {new Date(featuredPost.createdAt).toLocaleDateString('en-US', { 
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
                    <span>{readTime} min read</span>
                  </div>
                  <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded text-xs font-medium">
                    Featured
                  </span>
                </div>
                
                <h2 className="text-2xl font-medium text-slate-900 dark:text-white leading-tight group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors duration-200">
                  {featuredPost.title}
                </h2>
                
                {featuredPost.tldr && (
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {featuredPost.tldr}
                  </p>
                )}
                
                {featuredTags.length > 0 && (
                  <div className="flex items-center">
                    <div className="flex flex-wrap gap-2">
                      {featuredTags.slice(0, 3).map((tag: string, index: number) => (
                        <span 
                          key={tag} 
                          className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors duration-150"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex items-center text-slate-600 dark:text-slate-300 text-sm font-medium group-hover:text-slate-800 dark:group-hover:text-white transition-colors duration-200">
                  <span>Read full article</span>
                  <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          </article>
        );
      })()}

      {/* More Articles Section */}
      {posts.length > 1 && (
        <div className="animate-slide-up-delay">
          <h3 className="text-xl font-medium text-slate-900 dark:text-white mb-4">More Articles</h3>
          <div className="space-y-4">
            {posts.slice(1).map((post, index) => {
              const postTags = post.tags ? JSON.parse(post.tags) : [];
              const readTime = post.readTime || calculateReadTime(post.content);
              
              return (
                <article key={post.slug} className="group border-b border-slate-100 dark:border-slate-800 pb-4 last:border-b-0 last:pb-0 animate-fade-in-stagger" style={{ animationDelay: `${(index + 1) * 100}ms` }}>
                  <Link href={`/blog/${post.slug}`} className="block hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-4 px-4 py-3 rounded-lg transition-all duration-200 hover:shadow-sm">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-4 text-sm text-slate-500 dark:text-slate-400">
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
                          <span>{readTime} min read</span>
                        </div>
                      </div>
                      
                      <h3 className="text-lg font-medium text-slate-900 dark:text-white leading-tight group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors duration-200">
                        {post.title}
                      </h3>
                      
                      {post.tldr && (
                        <p className="text-slate-600 dark:text-slate-300 line-clamp-2">
                          {post.tldr}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between">
                        {postTags.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {postTags.slice(0, 2).map((tag: string, index: number) => (
                              <span 
                                key={tag} 
                                className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors duration-150"
                                style={{ animationDelay: `${index * 50}ms` }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div></div>
                        )}
                        <span className="text-slate-600 dark:text-slate-300 text-sm font-medium group-hover:text-slate-800 dark:group-hover:text-white transition-colors duration-200">
                          Read article
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  )
}
