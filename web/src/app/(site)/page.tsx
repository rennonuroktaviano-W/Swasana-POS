import { Hero } from "@/components/site/hero";
import { HowToOrder } from "@/components/site/how-to-order";
import { Marquee } from "@/components/site/marquee";
import { MenuGallery } from "@/components/site/menu-gallery";
import { SiteHeader } from "@/components/site/site-header";
import { Story } from "@/components/site/story";
import { Visit } from "@/components/site/visit";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Marquee />
        <Story />
        <MenuGallery />
        <HowToOrder />
      </main>
      <Visit />
    </>
  );
}
