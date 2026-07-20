import { AtAGlanceItem } from "@/lib/posts";

interface AtAGlanceProps {
  items: AtAGlanceItem[];
}

// A short scannable summary box shown at the top of a post (when I went, rough
// cost, worth-it verdict, etc.). Rendered only when a post supplies items.
export function AtAGlance({ items }: AtAGlanceProps) {
  if (!items.length) {
    return null;
  }

  return (
    <aside className="rounded-xl border border-brand-200 bg-brand-50 p-5">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-brand-800 mb-3">
        At a glance
      </h2>
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col">
            <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
              {item.label}
            </dt>
            <dd className="text-stone-800">{item.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
