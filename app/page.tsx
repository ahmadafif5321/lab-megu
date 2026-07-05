import { Nav } from "@/components/sections/Nav";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="min-h-screen grid-overlay glow-field flex items-center px-8">
        <h1 className="font-display text-6xl font-semibold">Lab Megu</h1>
      </main>
      <Footer />
    </>
  );
}
