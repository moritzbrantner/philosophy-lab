import type { Metadata } from "next";

import { Problems } from "@/components/problems";

export const metadata: Metadata = {
  // The home page does not get the title template of the layout beside it.
  title: { absolute: "Classic problems · Philosophy Lab" },
  description: "Answer a classic philosophical problem and see what your answer commits you to.",
};

export default function Page() {
  return <Problems />;
}
