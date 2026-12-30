import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Work",
  description: "Case studies in healthcare, nonprofit, 3D and consumer product design.",
};

export default function WorkPage() {
  return (
    <div className="wrap pt-10 pb-24 sm:pt-16">
      <h1 className="text-[clamp(2.1rem,5.4vw,4.25rem)] leading-[1.04] font-medium">Work</h1>
      <ul className="mt-12 border-t border-line">
        {projects.map((p) => (
          <li key={p.slug} className="border-b border-line">
            <Link href={`/work/${p.slug}`} className="group grid gap-x-8 gap-y-1 py-6 md:grid-cols-[1fr_1.4fr_auto]">
              <span className="flex items-center gap-4 text-2xl font-medium">
                <span aria-hidden className="h-6 w-8 shrink-0 rounded-[4px]" style={{ background: p.color }} />
                <span className="decoration-2 underline-offset-4 group-hover:underline">{p.title}</span>
              </span>
              <span className="text-soft">{p.summary}</span>
              <span className="text-soft md:w-60 md:text-right">
                {p.type}, {p.year}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
