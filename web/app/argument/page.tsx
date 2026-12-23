import type { Metadata } from "next";

import { ArgumentExhibit } from "@/components/argument-exhibit";

export const metadata: Metadata = {
  title: "What an argument supports",
  description: "Reject a premise and see whether the argument still supports its conclusion.",
};

export default function Page() {
  return <ArgumentExhibit />;
}
