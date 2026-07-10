import { PillNav } from "@/components/navigation/PillNav";
import { CinematicHero } from "@/components/hero/CinematicHero";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { LabConsole } from "@/components/sections/LabConsole";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { CapabilitiesSection } from "@/components/sections/CapabilitiesSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <PillNav />
      <main id="main-content">
        <CinematicHero />
        <ServicesSection />
        <LabConsole />
        <SelectedWorkSection />
        <ProcessSection />
        <CapabilitiesSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
