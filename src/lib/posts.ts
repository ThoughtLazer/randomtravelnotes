import fs from "fs";
import path from "path";
import matter from "gray-matter";

const postsDirectory = path.join(process.cwd(), "src/content/posts");

export interface AtAGlanceItem {
  label: string;
  value: string;
}

export interface TravelPost {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  featuredImage?: string;
  location?: string;
  tags: string[];
  category: string;
  year: string;
  // Optional scannable summary rendered as a box at the top of the post.
  atAGlance: AtAGlanceItem[];
}

export function getAllPostSlugs(): string[] {
  const fileNames = fs.readdirSync(postsDirectory);
  return fileNames
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.replace(/\.md$/, ""));
}

export function getPostBySlug(slug: string): TravelPost | null {
  const fullPath = path.join(postsDirectory, `${slug}.md`);

  try {
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    const postDate = new Date(data.date);
    if (isNaN(postDate.getTime())) {
      console.warn(`Invalid date in post ${slug}: ${data.date}`);
      return null;
    }
    const year = postDate.getFullYear().toString();

    if (!data.title) {
      console.warn(`Missing title in post ${slug}`);
      return null;
    }

    return {
      slug,
      title: data.title,
      date: data.date || "",
      excerpt: data.excerpt || "",
      content,
      featuredImage: data.featuredImage || data.featured_image,
      location: data.location || "",
      tags: Array.isArray(data.tags) ? data.tags : [],
      category: data.category || "Travel",
      year,
      atAGlance: Array.isArray(data.atAGlance)
        ? data.atAGlance.filter(
            (item: unknown): item is AtAGlanceItem =>
              typeof item === "object" &&
              item !== null &&
              "label" in item &&
              "value" in item
          )
        : [],
    };
  } catch (error) {
    console.error(`Error reading post ${slug}:`, error);
    return null;
  }
}

export function getAllPosts(): TravelPost[] {
  return getAllPostSlugs()
    .map((slug) => getPostBySlug(slug))
    .filter((post): post is TravelPost => post !== null)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostsByYear(year: number): TravelPost[] {
  return getAllPosts().filter((post) => parseInt(post.year) === year);
}

export function getNewestPosts(count = 3): TravelPost[] {
  return getAllPosts().slice(0, count);
}

export function getAvailableYears(): number[] {
  const years = [...new Set(getAllPosts().map((post) => parseInt(post.year)))];
  return years.sort((a, b) => b - a);
}
