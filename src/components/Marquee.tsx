import type { SkillGroup } from "@/lib/types";

export default function Marquee({ skills }: { skills: SkillGroup[] }) {
  const items = skills.flatMap((g) => g.items.map((i) => i.name));
  if (items.length === 0) return null;
  return (
    <div className="marquee-wrap overflow-hidden border-y border-slate-800 bg-slate-900/40 py-4" aria-hidden="true">
      <div className="marquee flex w-max gap-10 text-lg font-semibold text-slate-500">
        {[...items, ...items].map((s, i) => (
          <span key={`${s}-${i}`} className="flex items-center gap-10 whitespace-nowrap">
            {s}
            <span className="text-emerald-500">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
