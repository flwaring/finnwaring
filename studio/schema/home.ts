import { HomeIcon } from "@sanity/icons/Home";
import { defineType } from "sanity";
import { photosField } from "./photo";

export const home = defineType({
  name: "home",
  title: "Homepage",
  type: "document",
  icon: HomeIcon,
  fields: [
    photosField(
      "Drag to reorder. The first photo opens the site. Captions come from the project that contains the same photo, unless you write one here.",
    ),
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});
