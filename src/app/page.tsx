import type { Metadata } from "next";
import Link from "next/link";
import { MdOutlineTravelExplore } from "react-icons/md";
import { Layout } from "@/components/layout/layout";
import { NoteCard } from "@/components/home/note-card";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/lib/siteConfig";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Random Travel Notes: A travel journal from around the world",
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  const posts = getAllPosts();
  const [featured, ...rest] = posts;

  return (
    <Layout>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: siteConfig.title,
          description: siteConfig.description,
          url: siteConfig.url,
          author: {
            "@type": "Person",
            "@id": siteConfig.author.id,
            name: siteConfig.author.name,
            url: siteConfig.author.url,
            image: siteConfig.author.image,
            sameAs: siteConfig.author.sameAs,
          },
        }}
      />

      <div className="space-y-16">
        {/* Hero */}
        <section className="pt-6 text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
            <MdOutlineTravelExplore className="h-4 w-4" />
            27 countries and territories
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
            Notes from the road
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-stone-600">
            Travel notes from Sherif Alghali, a record of where I&apos;ve been
            and what I found. I hit the famous places and sights, and every now
            and then I wander off the beaten path, and I share it here to help
            with your own travels.
          </p>
        </section>

        {/* Featured + latest notes */}
        {featured && (
          <section className="space-y-8">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-widest text-stone-500">
                Latest note
              </h2>
              <Link
                href="/blog"
                className="text-sm font-medium text-brand-700 hover:text-brand-800"
              >
                All notes →
              </Link>
            </div>

            <NoteCard post={featured} variant="featured" />

            {rest.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((post) => (
                  <NoteCard key={post.slug} post={post} />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Mission */}
        <section className="border-t border-stone-200 pt-10 text-center">
          <p className="mx-auto max-w-2xl text-lg text-stone-600">
            Random Travel Notes is a collection of stories from old adventures,
            places I haven&apos;t shared before, and new journeys as they happen.
            It is my way of keeping a record of where I&apos;ve been, and
            hopefully helping travelers of all types along the way.
          </p>
          <Link
            href="/about"
            className="mt-4 inline-block font-medium text-brand-700 hover:text-brand-800"
          >
            More about this site →
          </Link>
        </section>
      </div>
    </Layout>
  );
}
