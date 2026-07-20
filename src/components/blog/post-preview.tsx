import Link from "next/link";
import { format } from "date-fns";
import { MdPlace } from "react-icons/md";
import { TravelPost } from "@/lib/posts";

interface PostPreviewProps {
  post: TravelPost;
}

export function PostPreview({ post }: PostPreviewProps) {
  const postDate = new Date(post.date);
  const formattedDate = isNaN(postDate.getTime())
    ? ""
    : format(postDate, "MMMM d, yyyy");

  return (
    <article className="p-6 bg-white rounded-xl border border-stone-200 hover:shadow-md hover:border-brand-200 transition-all duration-200">
      <div className="flex justify-between items-start mb-3 gap-3">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-100 text-brand-800">
          {post.category}
        </span>
        <span className="text-sm text-stone-500 whitespace-nowrap">
          {formattedDate}
        </span>
      </div>

      <h3 className="text-xl font-semibold mb-2">
        <Link
          href={`/blog/posts/${post.slug}`}
          className="text-stone-900 hover:text-brand-700 transition-colors"
        >
          {post.title}
        </Link>
      </h3>

      {post.location && (
        <p className="flex items-center gap-1 text-sm text-stone-500 mb-3">
          <MdPlace className="w-4 h-4 text-brand-600" />
          {post.location}
        </p>
      )}

      {post.excerpt && (
        <p className="text-stone-600 mb-4">{post.excerpt}</p>
      )}

      {post.tags.length > 0 && (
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
      )}
    </article>
  );
}
