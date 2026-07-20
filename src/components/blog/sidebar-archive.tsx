import Link from "next/link";
import { TravelPost } from "@/lib/posts";

interface SidebarArchiveProps {
  posts: TravelPost[];
  currentYear?: number;
}

export function SidebarArchive({ posts, currentYear }: SidebarArchiveProps) {
  const years = [
    ...new Set(
      posts.map((post) => parseInt(post.year)).filter((year) => !isNaN(year))
    ),
  ].sort((a, b) => b - a);

  const categories = [...new Set(posts.map((post) => post.category))].sort();

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold mb-4 text-stone-900">Archives</h3>
        <div className="flex flex-col gap-2">
          <Link
            href="/blog"
            className={`${
              !currentYear
                ? "text-brand-700 font-semibold"
                : "text-stone-600 hover:text-brand-700"
            } transition-colors`}
          >
            All Notes
          </Link>
          {years.map((year) => (
            <Link
              key={year}
              href={`/blog/${year}`}
              className={`${
                currentYear === year
                  ? "text-brand-700 font-semibold"
                  : "text-stone-600 hover:text-brand-700"
              } transition-colors`}
            >
              {year}
            </Link>
          ))}
        </div>
      </div>

      {categories.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 text-stone-900">Regions</h3>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <span
                key={category}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-stone-700"
              >
                {category}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default SidebarArchive;
