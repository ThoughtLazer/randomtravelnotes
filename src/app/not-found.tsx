import Link from "next/link";
import { Layout } from "@/components/layout/layout";

export default function NotFound() {
  return (
    <Layout>
      <div className="max-w-xl mx-auto text-center py-20 space-y-4">
        <p className="text-6xl font-bold text-brand-700">404</p>
        <h1 className="text-2xl font-bold text-stone-900">Page not found</h1>
        <p className="text-stone-600">
          Looks like this page wandered off the map.
        </p>
        <Link
          href="/"
          className="inline-block mt-2 bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-lg transition-colors"
        >
          Back home
        </Link>
      </div>
    </Layout>
  );
}
