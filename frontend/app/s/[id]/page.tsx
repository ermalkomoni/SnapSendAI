import { ViewSecret } from "@/components/ViewSecret";

interface ViewSecretPageProps {
  params: Promise<{ id: string }>;
}

export default async function ViewSecretPage({ params }: ViewSecretPageProps) {
  const { id } = await params;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-6 py-16 text-foreground">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">SnapSend</h1>
      </div>

      <ViewSecret id={id} />
    </div>
  );
}
