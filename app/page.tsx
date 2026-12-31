import HeroSection from "@/components/HeroSection";
import ProjectsSection from "@/components/ProjectsSection";
import EducationSection from "@/components/EducationSection";
import SkillsSection from "@/components/SkillsSection";
import AwardsSection from "@/components/AwardsSection";
import ActivitiesSection from "@/components/ActivitiesSection";
import ContactSection from "@/components/ContactSection";
import RoamingVoidCat from "@/components/RoamingVoidCat";
import ScrollMotionController from "@/components/ScrollMotionController";

export default function HomePage() {
  return (
    <>
      <ScrollMotionController />
      <HeroSection />
      <ProjectsSection />
      <EducationSection />
      <SkillsSection />
      <AwardsSection />
      <ActivitiesSection />
      <ContactSection />
      <RoamingVoidCat />
    </>
  );
}
