import { notFound } from "next/navigation";
import { Layout } from "@/components/layout/layout";
import { PostPreview } from "@/components/blog/post-preview";
import { SidebarArchive } from "@/components/blog/sidebar-archive";
import { getAllPosts, getPostsByYear, getAvailableYears } from "@/lib/posts";

interface YearArchivePageProps {
  params: Promise<{ year: string }>;
}

export async function generateStaticParams() {
  return getAvailableYears().map((year) => ({ year: year.toString() }));
}

export async function generateMetadata({ params }: YearArchivePageProps) {
  const { year } = await params;
  const posts = getPostsByYear(parseInt(year));

  if (posts.length === 0) {
    return { title: "Year Not Found" };
  }

  return {
    title: `${year} Notes`,
    description: `Travel notes from ${year}. ${posts.length} ${
      posts.length === 1 ? "note" : "notes"
    }.`,
    alternates: {
      canonical: `/blog/${year}/`,
    },
  };
}

export default async function YearArchivePage({ params }: YearArchivePageProps) {
  const { year } = await params;
  const yearNumber = parseInt(year);
  const posts = getPostsByYear(yearNumber);
  const allPosts = getAllPosts();

  if (posts.length === 0) {
    notFound();
  }

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-10">
        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-stone-900">{year} Notes</h1>
            <p className="text-stone-600">
              {posts.length} {posts.length === 1 ? "note" : "notes"} from {year}
            </p>
          </div>

          <div className="space-y-6">
            {posts.map((post) => (
              <PostPreview key={post.slug} post={post} />
            ))}
          </div>
        </div>

        <aside className="w-full lg:w-64 lg:flex-shrink-0">
          <SidebarArchive posts={allPosts} currentYear={yearNumber} />
        </aside>
      </div>
    </Layout>
  );
}
