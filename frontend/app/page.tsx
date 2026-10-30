import { CreateSecretForm } from "@/components/CreateSecretForm";
import { AmbientGlow } from "@/components/AmbientGlow";
import { FeatureShowcase } from "@/components/FeatureShowcase";
import { PaperPlaneFlight } from "@/components/PaperPlaneFlight";
import { ChevronDownIcon } from "@/components/icons";

export default function Home() {
  return (
    <>
      {/* First screen: just the hero and the form, with a cue that there's more below. */}
      <section
        id="create"
        className="relative flex min-h-[calc(100svh-72px)] scroll-mt-20 flex-col items-center justify-center gap-6 px-6 pb-6 pt-2 sm:pt-4"
      >
        <AmbientGlow variant="violet" />
        <PaperPlaneFlight />
        <CreateSecretForm />
        <a
          href="#features"
          className="group mt-2 flex flex-col items-center gap-1 text-xs text-text-3 transition-colors hover:text-text-2"
        >
          How it stays private
          <ChevronDownIcon className="h-4 w-4 animate-bounce group-hover:text-violet motion-reduce:animate-none" />
        </a>
      </section>

      <FeatureShowcase />
    </>
  );
}
