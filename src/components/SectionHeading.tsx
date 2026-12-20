export default function SectionHeading({ id, title, intro }: { id: string; title: string; intro?: string }) {
  return (
    <div className="mb-10">
      <h2 id={id} className="text-3xl font-bold tracking-tight">
        {title}
        <span className="text-emerald-400">.</span>
      </h2>
      {intro && <p className="mt-3 max-w-2xl leading-relaxed text-slate-400">{intro}</p>}
    </div>
  );
}
