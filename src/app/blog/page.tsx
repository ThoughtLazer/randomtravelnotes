import type { Metadata } from "next";
import { Layout } from "@/components/layout/layout";
import { PostPreview } from "@/components/blog/post-preview";
import { SidebarArchive } from "@/components/blog/sidebar-archive";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "All Notes",
  description:
    "Every travel note: city guides, food, culture, and practical tips from around the world.",
  alternates: {
    canonical: "/blog/",
  },
};

export default function BlogIndex() {
  const posts = getAllPosts();

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-10">
        <div className="flex-1 space-y-8">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-stone-900">Travel Notes</h1>
            <p className="text-stone-600">
              {posts.length} {posts.length === 1 ? "note" : "notes"} from the road.
            </p>
          </div>

          <div className="space-y-6">
            {posts.map((post) => (
              <PostPreview key={post.slug} post={post} />
            ))}
          </div>
        </div>

        <aside className="w-full lg:w-64 lg:flex-shrink-0">
          <SidebarArchive posts={posts} />
        </aside>
      </div>
    </Layout>
  );
}
