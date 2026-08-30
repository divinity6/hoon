import { HomeContact } from "./_components/HomeContact";
import { HomeHero } from "./_components/HomeHero";
import { HomeIntro } from "./_components/HomeIntro";

export default function HomePage() {
  return (
    <main>
      <HomeHero />
      <HomeIntro />
      <HomeContact />
    </main>
  );
}
