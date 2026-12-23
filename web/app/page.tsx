import type { Metadata } from "next";

import { Problems } from "@/components/problems";

export const metadata: Metadata = {
  title: "Classic problems",
  description: "Answer a classic philosophical problem and see what your answer commits you to.",
};

export default function Page() {
  return <Problems />;
}
