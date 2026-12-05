import { Navigation } from "./components/Navigation";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Subsidiaries } from "./components/Subsidiaries";
import { Ecosystem } from "./components/Ecosystem";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { HtmlLangUpdater } from "./components/HtmlLangUpdater";

export default function Home() {
  return (
    <>
      <HtmlLangUpdater />
      <Navigation />
      <main>
        <Hero />
        <About />
        <Subsidiaries />
        <Ecosystem />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
