import Link from "next/link";
import { format } from "date-fns";
import { MdPlace } from "react-icons/md";
import { TravelPost } from "@/lib/posts";

interface NoteCardProps {
  post: TravelPost;
  variant?: "featured" | "grid";
}

// Deterministic fallback gradient for posts without a photo (keeps the build
// reproducible — no Math.random()).
const gradients = [
  "from-brand-600 to-brand-800",
  "from-teal-500 to-emerald-700",
  "from-cyan-600 to-brand-800",
];

export function NoteCard({ post, variant = "grid" }: NoteCardProps) {
  const postDate = new Date(post.date);
  const formattedDate = isNaN(postDate.getTime())
    ? ""
    : format(postDate, "MMMM yyyy");
  const featured = variant === "featured";

  const image = post.featuredImage ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={post.featuredImage}
      alt={post.title}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  ) : (
    <div
      className={`h-full w-full bg-gradient-to-br ${
        gradients[post.slug.length % gradients.length]
      } flex items-center justify-center`}
    >
      <span className="text-white/90 text-sm uppercase tracking-widest">
        {post.category}
      </span>
    </div>
  );

  return (
    <Link
      href={`/blog/posts/${post.slug}`}
      className={`group overflow-hidden rounded-2xl border border-stone-200 bg-white transition-shadow hover:shadow-lg ${
        featured ? "grid md:grid-cols-2" : "flex flex-col"
      }`}
    >
      <div className={`overflow-hidden ${featured ? "h-64 md:h-auto md:min-h-80" : "aspect-[4/3]"}`}>
        {image}
      </div>

      <div className={`flex flex-col ${featured ? "justify-center p-8" : "p-5"}`}>
        <div className="mb-2 flex items-center gap-3">
          <span className="inline-flex items-center rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-medium text-brand-800">
            {post.category}
          </span>
          {formattedDate && (
            <span className="text-xs text-stone-500">{formattedDate}</span>
          )}
        </div>

        {post.location && (
          <p className="mb-1 flex items-center gap-1 text-sm text-stone-500">
            <MdPlace className="h-4 w-4 text-brand-600" />
            {post.location}
          </p>
        )}

        <h3
          className={`font-bold text-stone-900 transition-colors group-hover:text-brand-700 ${
            featured ? "text-2xl md:text-3xl" : "text-lg"
          }`}
        >
          {post.title}
        </h3>

        {post.excerpt && (
          <p
            className={`mt-2 text-stone-600 ${
              featured ? "" : "text-sm line-clamp-2"
            }`}
          >
            {post.excerpt}
          </p>
        )}

        {featured && (
          <span className="mt-4 inline-block font-medium text-brand-700 group-hover:text-brand-800">
            Read the notes →
          </span>
        )}
      </div>
    </Link>
  );
}
