import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap pt-10 pb-24 sm:pt-16">
      <h1 className="text-[clamp(2.1rem,5.4vw,4.25rem)] leading-[1.04] font-medium">This folder is empty.</h1>
      <p className="mt-6 text-soft">The page you’re looking for isn’t here.</p>
      <Link href="/work" className="mt-6 inline-block py-2 font-medium underline decoration-2 underline-offset-4">
        See all work
      </Link>
    </div>
  );
}
