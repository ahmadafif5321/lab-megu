import { Nav } from "@/components/sections/Nav";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Builds } from "@/components/sections/Builds";
import { ProblemExamples } from "@/components/sections/ProblemExamples";
import { WhyLabMegu } from "@/components/sections/WhyLabMegu";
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
        <WhyLabMegu />
      </main>
      <Footer />
    </>
  );
}
