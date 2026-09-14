import { HomeContact } from "./_components/HomeContact";
import { HomeExperience } from "./_components/HomeExperience";
import { HomeHero } from "./_components/HomeHero";
import { HomeIntro } from "./_components/HomeIntro";

export default function HomePage() {
  return (
    <main>
      <HomeHero />
      <HomeIntro />
      <HomeExperience />
      <HomeContact />
    </main>
  );
}
