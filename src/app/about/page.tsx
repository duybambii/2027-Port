import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "Jerry Nguyen studied human-computer interaction and psychology, and designs for people under pressure.",
};

const experience = [
  { name: "Community health nonprofit", role: "Lead Product Designer", when: "2025 to 2026" },
  { name: "RTX/Raytheon capstone", role: "Product Manager, Lead Product Designer", when: "2026" },
  { name: "Project Tomorrow", role: "UX Research Intern", when: "2026" },
  { name: "Figma", role: "Campus Leader", when: "2025 to 2026" },
  { name: "Collette’s Children’s Home", role: "Product Designer", when: "2024 to 2025" },
];

export default function AboutPage() {
  return (
    <div className="wrap pt-10 pb-24 sm:pt-16">
      <h1 className="max-w-[20ch] text-[clamp(2.1rem,5.4vw,4.25rem)] leading-[1.04] font-medium">
        I design for the moment people feel understood.
      </h1>

      <div className="case-row pt-14">
        <h2>How I got here</h2>
        <div className="flex max-w-[65ch] flex-col gap-4">
          <p>
            I started out in biology and art. I moved into design because I kept getting more curious about why people do
            what they do than what they’re made of.
          </p>
          <p>
            I graduated from UC Irvine in 2026 with degrees in Informatics, focused on human-computer interaction, and
            Psychological Science. Since then I’ve been learning to build what I design, starting with this site.
          </p>
          <p>Away from the screen I hike, draw and practice latte art.</p>
        </div>
      </div>

      <section className="case-row pt-14" aria-labelledby="experience">
        <h2 id="experience">Experience</h2>
        <ul>
          {experience.map((e) => (
            <li key={e.name} className="grid gap-x-6 border-b border-line py-4 first:pt-0 sm:grid-cols-[1fr_auto]">
              <span>
                <span className="block font-medium">{e.name}</span>
                <span className="text-soft">{e.role}</span>
              </span>
              <span className="text-soft">{e.when}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="case-row pt-14" aria-labelledby="community">
        <h2 id="community">Community</h2>
        <p className="max-w-[65ch]">
          As a Figma Campus Leader I taught design and prototyping to more than 100 students. I also ran workshops with
          Design at UCI and helped run a designathon for more than 300 people.
        </p>
      </section>
    </div>
  );
}
