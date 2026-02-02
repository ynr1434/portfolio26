import { HeroStickers } from "@/app/components/HeroStickers";
import { ProjectsSection } from "@/app/components/ProjectsSection";

export default function Page() {
  return (
    <main className="bg-black">
      <HeroStickers />
      <ProjectsSection />
    </main>
  );
}
