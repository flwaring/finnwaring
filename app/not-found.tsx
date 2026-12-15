import type { Metadata } from "next";
import Link from "next/link";
import { Site } from "./components/Site";
import { role } from "./settings";

export const metadata: Metadata = {
  title: "Page not found, Finn Waring",
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <Site view="text" aside={<p className="bar-role">{role}</p>}>
      <div className="text-page">
        <h1 className="text-statement">This page doesn&rsquo;t exist.</h1>
        <p className="text-links">
          <Link href="/">Home</Link>
          <Link href="/archive">Archive</Link>
        </p>
      </div>
    </Site>
  );
}
