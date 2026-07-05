import { Nav } from "@/components/sections/Nav";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Builds } from "@/components/sections/Builds";
import { ProblemExamples } from "@/components/sections/ProblemExamples";
import { LabConsole } from "@/components/sections/LabConsole";
import { Process } from "@/components/sections/Process";
import { Portfolio } from "@/components/sections/Portfolio";
import { WhyLabMegu } from "@/components/sections/WhyLabMegu";
import { SubmitProblem } from "@/components/sections/SubmitProblem";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Manifesto />
        <Builds />
        <ProblemExamples />
        <LabConsole />
        <Process />
        <Portfolio />
        <WhyLabMegu />
        <SubmitProblem />
      </main>
      <Footer />
    </>
  );
}
