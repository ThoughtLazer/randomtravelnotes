import { notFound } from "next/navigation";
import { MdCalendarToday, MdPlace } from "react-icons/md";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { format } from "date-fns";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { Layout } from "@/components/layout/layout";
import { AtAGlance } from "@/components/blog/at-a-glance";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/lib/siteConfig";

// Markdown image syntax pointing at an .mp4 renders as a video player.
const markdownComponents: Components = {
  img: ({ src, alt }) =>
    typeof src === "string" && src.endsWith(".mp4") ? (
      <video
        src={src}
        aria-label={alt}
        controls
        muted
        playsInline
        preload="metadata"
        className="mx-auto max-h-[70vh] rounded-lg"
      />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt ?? ""} />
    ),
};

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: "Note Not Found" };
  }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: `/blog/posts/${slug}/`,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: new Date(post.date).toISOString(),
      authors: [siteConfig.author.name],
      ...(post.featuredImage && { images: [post.featuredImage] }),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      ...(post.featuredImage && { images: [post.featuredImage] }),
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const postDate = new Date(post.date);
  const formattedDate = isNaN(postDate.getTime())
    ? ""
    : format(postDate, "MMMM d, yyyy");

  return (
    <Layout>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt,
          image: post.featuredImage || undefined,
          datePublished: new Date(post.date).toISOString(),
          dateModified: new Date(post.date).toISOString(),
          author: {
            "@type": "Person",
            "@id": siteConfig.author.id,
            name: siteConfig.author.name,
            url: `${siteConfig.url}/about/`,
            image: siteConfig.author.image,
            sameAs: siteConfig.author.sameAs,
          },
          publisher: {
            "@type": "Person",
            name: siteConfig.author.name,
            url: siteConfig.url,
          },
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `${siteConfig.url}/blog/posts/${slug}/`,
          },
          keywords: post.tags.join(", "),
          articleSection: post.category,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteConfig.url}/` },
            { "@type": "ListItem", position: 2, name: "Notes", item: `${siteConfig.url}/blog/` },
            {
              "@type": "ListItem",
              position: 3,
              name: post.title,
              item: `${siteConfig.url}/blog/posts/${slug}/`,
            },
          ],
        }}
      />

      <article className="max-w-3xl mx-auto space-y-6">
        {post.featuredImage && (
          <div className="relative w-full h-96 rounded-xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.featuredImage}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <header className="space-y-4">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-100 text-brand-800">
            {post.category}
          </span>

          <h1 className="text-4xl font-bold text-stone-900">{post.title}</h1>

          <div className="flex flex-wrap gap-4 text-stone-500 text-sm">
            <span>
              By{" "}
              <a
                href="/about/"
                rel="author"
                className="font-medium text-brand-700 hover:text-brand-800"
              >
                {siteConfig.author.name}
              </a>
            </span>
            {post.location && (
              <span className="flex items-center gap-1">
                <MdPlace className="text-brand-600" />
                {post.location}
              </span>
            )}
            {formattedDate && (
              <span className="flex items-center gap-1">
                <MdCalendarToday />
                {formattedDate}
              </span>
            )}
          </div>

          {post.excerpt && (
            <p className="text-lg text-stone-600 italic">{post.excerpt}</p>
          )}
        </header>

        <AtAGlance items={post.atAGlance} />

        <div className="prose prose-lg max-w-none prose-stone prose-headings:font-bold prose-h2:text-2xl prose-h2:border-b prose-h2:border-brand-200 prose-h2:pb-2 prose-a:text-brand-700 hover:prose-a:text-brand-800 prose-img:rounded-lg">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
            components={markdownComponents}
          >
            {post.content}
          </ReactMarkdown>
        </div>

        {post.tags.length > 0 && (
          <div className="pt-4 border-t border-stone-200">
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2 py-1 rounded text-xs font-medium border border-stone-200 text-stone-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </article>
    </Layout>
  );
}
