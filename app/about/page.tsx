import type { Metadata } from "next";
import { Site } from "../components/Site";
import { email, emailLink, instagram, instagramLink, role, statement } from "../settings";

export const metadata: Metadata = {
  title: "About, Finn Waring",
  description:
    "Finn Waring is a London based photographer creating striking fashion imagery in and out of the studio, across film and digital.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <Site view="text" page="/about" aside={<p className="bar-role">{role}</p>}>
      <div className="text-page">
        <h1 className="visually-hidden">About Finn Waring</h1>
        <p className="text-statement">
          {statement}
        </p>
        <address className="text-links">
          <a href={emailLink}>{email}</a>
          <a
            href={instagramLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram, @${instagram}`}
          >
            @{instagram}
          </a>
        </address>
      </div>
    </Site>
  );
}
