import SiteHeader from "@/components/SiteHeader";
import HeroStage from "@/components/HeroStage";
import WorkShowcase from "@/components/WorkShowcase";
import ExperienceLedger from "@/components/ExperienceLedger";
import EditorialFooter from "@/components/EditorialFooter";
import CursorCrewBuilder from "@/components/CursorCrewBuilder";

export default function Home() {
  return (
    <>
      <a href="#work" className="sr-only">
        Skip to selected work
      </a>
      <CursorCrewBuilder />
      <SiteHeader />
      <main>
        <HeroStage />
        <WorkShowcase />
        <ExperienceLedger />
      </main>
      <EditorialFooter />
    </>
  );
}
