import Image from 'next/image'

export default function Article({ children }: { children: React.ReactNode }) {
  return (
    <article className="prose max-w-none prose-img:rounded-lg">
      {children}
    </article>
  )
}
