import { ClipboardCheck, Code2, Headset, type LucideIcon } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { extras } from "@/data/portfolio";

const icons: LucideIcon[] = [ClipboardCheck, Headset, Code2];

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="mx-auto max-w-5xl scroll-mt-16 px-6 py-20">
      <SectionHeading id="services-title" title="What I can help with" intro="Testing and support are my main focus. Development is the skill that helps me understand the products I check." />
      <div className="grid gap-6 md:grid-cols-3">
        {extras.services.map((s, i) => {
          const Icon = icons[i];
          return (
            <article key={s.title} className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 transition-all hover:-translate-y-1 hover:border-emerald-500/60">
              <Icon className="text-emerald-400" size={28} />
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.text}</p>
              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-slate-400 marker:text-emerald-500">
                {s.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
