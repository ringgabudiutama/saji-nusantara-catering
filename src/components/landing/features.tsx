import { ikonAtau } from "@/lib/icons";

export type FeatureData = { id: string; icon: string; title: string; description: string };

export default function Features({ items }: { items: FeatureData[] }) {
  if (items.length === 0) return null;
  return (
    <section className="wrap grid gap-x-6 gap-y-8 pt-16 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((f) => {
        const Icon = ikonAtau(f.icon);
        return (
          <article key={f.id} className="flex gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-50"><Icon className="size-6 text-brand-600" /></span>
            <div>
              <h3 className="text-base font-bold tracking-normal">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-400">{f.description}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}
