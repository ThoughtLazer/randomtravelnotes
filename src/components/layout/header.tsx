import Link from "next/link";
import { MdOutlineTravelExplore } from "react-icons/md";

export function Header() {
  return (
    <header className="border-b border-stone-200 bg-white/80 backdrop-blur">
      <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold text-brand-700 hover:text-brand-800 transition-colors"
        >
          <MdOutlineTravelExplore className="w-6 h-6" />
          Random Travel Notes
        </Link>

        <nav className="flex gap-6 text-sm sm:text-base">
          <Link href="/" className="text-stone-600 hover:text-brand-700 transition-colors">
            Home
          </Link>
          <Link href="/blog" className="text-stone-600 hover:text-brand-700 transition-colors">
            Notes
          </Link>
          <Link href="/about" className="text-stone-600 hover:text-brand-700 transition-colors">
            About
          </Link>
          <Link href="/contact" className="text-stone-600 hover:text-brand-700 transition-colors">
            Contact
          </Link>
        </nav>
      </div>
    </header>
  );
}
