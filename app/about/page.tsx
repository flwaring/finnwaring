import type { Metadata } from "next";
import { Site } from "../components/Site";

export const metadata: Metadata = {
  title: "About, Finn Waring",
  description:
    "Finn Waring is a London based photographer creating striking fashion imagery in and out of the studio, across film and digital.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <Site view="text" page="/about" aside={<p className="bar-role">Photographer, London</p>}>
      <div className="text-page">
        <h1 className="visually-hidden">About Finn Waring</h1>
        <p className="text-statement">
          Finn Waring, a London based photographer, draws on his talents with lighting and movement
          direction to create striking fashion imagery both in and out of the studio, and across
          film and&nbsp;digital.
        </p>
        <address className="text-links">
          <a href="mailto:info@finnwaring.com?subject=Hello%20Finn">info@finnwaring.com</a>
          <a
            href="https://www.instagram.com/finnwaring/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram, @finnwaring"
          >
            @finnwaring
          </a>
        </address>
      </div>
    </Site>
  );
}
