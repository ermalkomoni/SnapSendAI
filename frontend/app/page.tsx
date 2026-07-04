import { CreateSecretForm } from "@/components/CreateSecretForm";
import { AmbientGlow } from "@/components/AmbientGlow";

export default function Home() {
  return (
    <div className="relative flex min-h-[calc(100vh-80px)] flex-col items-center justify-center gap-10 px-6 pb-20 pt-6 sm:pt-10">
      <AmbientGlow variant="violet" />
      <CreateSecretForm />
    </div>
  );
}
