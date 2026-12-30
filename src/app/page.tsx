import Folder from "@/components/Folder";
import { projects } from "@/content/projects";

export default function Home() {
  return (
    <>
      <div className="wrap pt-10 pb-12 sm:pt-16 sm:pb-16">
        <h1 className="max-w-[23ch] text-[clamp(2.1rem,5.4vw,4.25rem)] leading-[1.04] font-medium">
          I’m Jerry, a product designer who turns complex information into intuitive human experiences.
        </h1>
        <p className="mt-6 max-w-[56ch] text-soft">
          I’ve designed for healthcare, nonprofits and defense. I studied human-computer interaction and psychology at UC
          Irvine.
        </p>
      </div>

      <section aria-labelledby="work" className="wrap pb-20">
        <h2 id="work" className="sr-only">
          Selected work
        </h2>
        <ul className="drawer">
          {projects.map((p, i) => (
            <li key={p.slug}>
              <Folder project={p} tab={i / (projects.length - 1)} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
