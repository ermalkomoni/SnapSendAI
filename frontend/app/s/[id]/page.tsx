interface ViewSecretPageProps {
  params: Promise<{ id: string }>;
}

export default async function ViewSecretPage({ params }: ViewSecretPageProps) {
  const { id } = await params;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 py-16 text-foreground">
      <h1 className="text-2xl font-semibold tracking-tight">View secret</h1>
      <p className="text-foreground/60">Secret id: {id}</p>
      <p className="max-w-md text-center text-sm text-foreground/50">
        Decryption and view flow land in Phase F4.
      </p>
    </div>
  );
}
