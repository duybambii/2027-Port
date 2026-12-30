import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import Image from "next/image";
import Clip from "@/components/Clip";
import Folder from "@/components/Folder";
import ProjectArt from "@/components/ProjectArt";
import { projects } from "@/content/projects";

// One page is built for every entry in src/content/projects.ts
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const i = projects.findIndex((p) => p.slug === slug);
  if (i === -1) notFound();
  const project = projects[i];
  const next = projects[(i + 1) % projects.length];

  return (
    <article>
      <ViewTransition name={`folder-${project.slug}`} share="folder" default="none">
        <header style={{ background: project.color, color: project.ink }}>
          <div className="wrap grid items-center gap-10 py-12 md:grid-cols-[1.1fr_1fr] md:py-20">
            <div>
              <h1 className="text-[clamp(2.4rem,5.4vw,4.25rem)] leading-[1.02] font-medium">{project.title}</h1>
              <p className="mt-5 max-w-[34ch] text-xl leading-snug sm:text-2xl">{project.summary}</p>
            </div>
            <ProjectArt art={project.art} className="w-full" />
          </div>
        </header>
      </ViewTransition>

      <div className="wrap">
        <dl className="grid gap-x-8 gap-y-6 border-b border-line py-10 sm:grid-cols-2 lg:grid-cols-4">
          {project.facts.map((f) => (
            <div key={f.label}>
              <dt className="text-soft">{f.label}</dt>
              <dd className="font-medium">{f.detail}</dd>
            </div>
          ))}
        </dl>

        {project.results && (
          <section aria-labelledby="results" className="case-row pt-14">
            <h2 id="results">What changed</h2>
            <dl>
              {project.results.map((r) => (
                <div
                  key={r.label}
                  className="grid gap-x-6 border-b border-line py-4 first:pt-0 sm:grid-cols-[1fr_1fr] sm:items-baseline"
                >
                  <dt>{r.label}</dt>
                  <dd>
                    <span className="block text-2xl font-medium">{r.value}</span>
                    <span className="text-soft">{r.note}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {project.sections.map((s) => (
          <section key={s.heading} className="case-row pt-14">
            <h2>{s.heading}</h2>
            <div className="flex max-w-[65ch] flex-col gap-4">
              {s.text.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {s.list && (
                <ul className="list-disc space-y-2 pl-5">
                  {s.list.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
            </div>
            {s.media && (
              <figure className="pt-4 md:col-span-2">
                {s.media.src.endsWith(".mp4") ? (
                  <Clip media={s.media} />
                ) : (
                  <Image
                    src={s.media.src}
                    alt={s.media.alt}
                    width={s.media.width}
                    height={s.media.height}
                    sizes="(min-width: 76rem) 70rem, 92vw"
                    className="media"
                  />
                )}
                {s.media.caption && <figcaption className="pt-3 text-[0.9375rem] text-soft">{s.media.caption}</figcaption>}
              </figure>
            )}
          </section>
        ))}

        {project.link && (
          <p className="case-row pt-10">
            <a href={project.link.href} className="font-medium underline decoration-2 underline-offset-4 md:col-start-2">
              {project.link.label}
            </a>
          </p>
        )}

        <section aria-labelledby="next" className="pt-24 pb-20">
          <h2 id="next" className="mb-12 text-2xl font-medium">
            Next project
          </h2>
          <Folder project={next} />
        </section>
      </div>
    </article>
  );
}
