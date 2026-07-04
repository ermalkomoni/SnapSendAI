import { ViewSecret } from "@/components/ViewSecret";

interface ViewSecretPageProps {
  params: Promise<{ id: string }>;
}

export default async function ViewSecretPage({ params }: ViewSecretPageProps) {
  const { id } = await params;

  return (
    <div className="flex min-h-[calc(100vh-80px)] flex-col items-center justify-center">
      <ViewSecret id={id} />
    </div>
  );
}
