export default function PageHead({ title, note }: { title: string; note: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl">{title}</h1>
      <p className="mt-1.5 text-sm text-ink-600">{note}</p>
    </header>
  );
}
