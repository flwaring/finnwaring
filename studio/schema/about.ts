import { UserIcon } from "@sanity/icons/User";
import { defineField, defineType } from "sanity";

export const about = defineType({
  name: "about",
  title: "About",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({
      name: "statement",
      title: "Statement",
      type: "text",
      rows: 6,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { prepare: () => ({ title: "About" }) },
});
