import type { Metadata } from "next";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact", description: "How to reach Jerry Nguyen." };

const linkClass = "inline-block py-2 text-2xl font-medium underline decoration-2 underline-offset-8 sm:text-3xl";

export default function ContactPage() {
  return (
    <div className="wrap pt-10 pb-24 sm:pt-16">
      <h1 className="max-w-[18ch] text-[clamp(2.1rem,5.4vw,4.25rem)] leading-[1.04] font-medium">
        Tell me what you’re working on.
      </h1>
      <p className="mt-6 max-w-[56ch] text-soft">I’m looking for product design and design engineering roles.</p>
      <ul className="mt-10">
        {site.email && (
          <li>
            <a href={`mailto:${site.email}`} className={linkClass}>
              {site.email}
            </a>
          </li>
        )}
        <li>
          <a href={site.linkedin} className={linkClass}>
            Message me on LinkedIn
          </a>
        </li>
      </ul>
    </div>
  );
}
