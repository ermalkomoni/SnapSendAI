import type { ReactNode } from "react";
import { formatBytes } from "@/lib/fileEnvelope";
import { FileTypeIcon } from "@/components/icons";

interface FileCardProps {
  name: string;
  size: number;
  mime: string;
  /** blob: URL for a small inline thumbnail — only pass one for safe raster images. */
  thumbnailUrl?: string;
  /** Trailing control, e.g. a remove button. */
  action?: ReactNode;
}

/** A compact row describing one file: thumbnail or type icon, name, size and type. */
export function FileCard({ name, size, mime, thumbnailUrl, action }: FileCardProps) {
  const extension = name.includes(".") ? name.split(".").pop()!.toUpperCase().slice(0, 6) : null;

  return (
    <div className="flex items-center gap-3 rounded-[12px] border border-border-soft bg-inset p-2.5 pr-3">
      {thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- blob: URL, not optimizable
        <img
          src={thumbnailUrl}
          alt=""
          className="h-11 w-11 shrink-0 rounded-[9px] border border-border-soft object-cover"
        />
      ) : (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[9px] bg-gradient-to-br from-violet/25 to-cyan/15 text-violet ring-1 ring-inset ring-violet/25">
          <FileTypeIcon mime={mime} className="h-5 w-5" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-text" title={name}>
          {name}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-text-3">
          {extension && (
            <span className="rounded-[4px] bg-border-soft px-1.5 py-px text-[10px] tracking-wide text-text-2">
              {extension}
            </span>
          )}
          {formatBytes(size)}
        </p>
      </div>
      {action}
    </div>
  );
}
