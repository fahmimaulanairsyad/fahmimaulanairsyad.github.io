import HeroSection from "@/components/HeroSection";
import ProjectsSection from "@/components/ProjectsSection";
import EducationSection from "@/components/EducationSection";
import SkillsSection from "@/components/SkillsSection";
import AwardsSection from "@/components/AwardsSection";
import ActivitiesSection from "@/components/ActivitiesSection";
import ContactSection from "@/components/ContactSection";
import ScrollVoidCat from "@/components/ScrollVoidCat";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProjectsSection />
      <EducationSection />
      <SkillsSection />
      <AwardsSection />
      <ActivitiesSection />
      <ContactSection />
      <ScrollVoidCat />
    </>
  );
}
