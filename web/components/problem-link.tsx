"use client";

import type { ComponentProps } from "react";

import { type Selection, selectionQuery } from "@/lib/selection.ts";

/**
 * A real link to a problem, so it can also open in a new tab. A plain click stays on the page.
 * Without `onOpen`, as in the prerendered page, a click loads the address like any link.
 */
export function ProblemLink({
  selection,
  onOpen,
  ...props
}: ComponentProps<"a"> & { selection: Selection; onOpen: (() => void) | undefined }) {
  return (
    <a
      {...props}
      href={selectionQuery(selection)}
      onClick={
        onOpen &&
        ((event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
            return;
          }
          event.preventDefault();
          onOpen();
        })
      }
    />
  );
}
