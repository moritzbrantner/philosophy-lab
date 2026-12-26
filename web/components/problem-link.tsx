"use client";

import type { ComponentProps } from "react";

import { type Selection, selectionQuery } from "@/lib/selection.ts";

/** A real link to a problem, so it can also open in a new tab. A plain click stays on the page. */
export function ProblemLink({
  selection,
  onOpen,
  ...props
}: ComponentProps<"a"> & { selection: Selection; onOpen(): void }) {
  return (
    <a
      {...props}
      href={selectionQuery(selection)}
      onClick={(event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
          return;
        }
        event.preventDefault();
        onOpen();
      }}
    />
  );
}
