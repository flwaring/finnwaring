import type { Metadata } from "next";
import { Archive } from "../components/Archive";

export const metadata: Metadata = {
  title: "Archive, Finn Waring",
  description:
    "Fashion, beauty, still life, commercial and travel photography by Finn Waring, London.",
  alternates: { canonical: "/archive" },
};

export default function ArchivePage() {
  return <Archive />;
}
