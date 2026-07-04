import { FlameIcon } from "@/components/icons";

/** Warm-toned notice shown on the final view of a secret, reinforcing that it's already gone. */
export function BurnNotice() {
  return (
    <div className="rounded-btn border border-ember-1/30 bg-gradient-to-br from-ember-1/10 via-ember-1/5 to-ember-2/5 p-4">
      <div className="flex gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-icon bg-ember-1/15 text-ember-1">
          <FlameIcon />
        </span>
        <div>
          <p className="font-semibold text-ember-1">Final view — this secret has been destroyed</p>
          <p className="mt-1 text-sm text-text-2">
            It was deleted from the server the moment it loaded. Refreshing won&apos;t bring it
            back, so copy it now if you need it.
          </p>
        </div>
      </div>
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-border-soft">
        <div className="h-full w-[8%] rounded-full bg-gradient-to-r from-ember-1 to-ember-2" />
      </div>
    </div>
  );
}
