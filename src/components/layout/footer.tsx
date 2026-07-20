import Link from "next/link";
import { siteConfig } from "@/lib/siteConfig";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-stone-200 bg-white py-6">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row gap-3 justify-between items-center">
        <p className="text-stone-500 text-sm">
          © {currentYear}{" "}
          <Link href="/about/" className="hover:text-brand-700 transition-colors">
            Random Travel Notes
          </Link>
          . Notes from the road.
        </p>
        <div className="flex gap-4 text-sm">
          <Link href="/blog" className="text-stone-500 hover:text-brand-700 transition-colors">
            All Notes
          </Link>
          <a
            href={`mailto:${siteConfig.author.email}`}
            className="text-stone-500 hover:text-brand-700 transition-colors"
          >
            Email
          </a>
        </div>
      </div>
    </footer>
  );
}
