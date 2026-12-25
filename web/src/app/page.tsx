import { siteConfig } from "@/lib/site-config";

export default function HomePage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
        {siteConfig.name}
      </h1>
      <p className="mt-4 max-w-xl text-base text-foreground/70 sm:text-lg">
        {siteConfig.description}
      </p>
    </section>
  );
}
