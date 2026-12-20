import {
  Bug,
  ClipboardCheck,
  Code2,
  Globe,
  Headset,
  Layers,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import type { ServiceIcon, ServiceItem } from "@/lib/types";

const iconMap: Record<ServiceIcon, LucideIcon> = {
  ClipboardCheck,
  Headset,
  Code2,
  ShieldCheck,
  Bug,
  Wrench,
  Layers,
  Globe,
};

export default function Services({
  services,
  title,
  intro,
}: {
  services: ServiceItem[];
  title: string;
  intro: string;
}) {
  return (
    <section id="services" aria-labelledby="services-title" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-20">
      <SectionHeading id="services-title" title={title} intro={intro} />
      <div className="grid gap-6 md:grid-cols-3">
        {services.map((s) => {
          const Icon = iconMap[s.icon] ?? ClipboardCheck;
          return (
            <article
              key={s.id}
              className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 transition-all hover:-translate-y-1 hover:border-emerald-500/60 hover:shadow-lg hover:shadow-emerald-500/5"
            >
              <div className="inline-flex rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-emerald-400">
                <Icon size={24} />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.text}</p>
              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-slate-400 marker:text-emerald-500">
                {s.points.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
