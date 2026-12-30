import Link from "next/link";
import { site } from "@/content/site";

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="wrap flex flex-col gap-10 py-14 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-[20ch] text-3xl leading-tight font-medium text-balance">I’m glad we crossed paths.</p>
        <div className="-mx-2 flex">
          <Link href="/contact" className="nav-link">Contact</Link>
          <a href={site.linkedin} className="nav-link">LinkedIn</a>
        </div>
      </div>
    </footer>
  );
}
