import { CogIcon } from "@sanity/icons/Cog";
import { defineField, defineType } from "sanity";

export const settings = defineType({
  name: "settings",
  title: "Contact and settings",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({
      name: "role",
      title: "Line beside the logo",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "email",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "instagram",
      title: "Instagram username",
      type: "string",
      description: "Without the @.",
      validation: (rule) => rule.required().regex(/^[\w.]+$/, { name: "username" }),
    }),
    defineField({
      name: "description",
      title: "Search description",
      type: "text",
      rows: 3,
      description: "Shown in Google results and when the site is shared.",
      validation: (rule) => [rule.required(), rule.max(160).warning()],
    }),
    defineField({
      name: "shareImage",
      title: "Share image",
      type: "image",
      description: "Shown when the site is shared in messages and on social media.",
      options: { hotspot: true },
      validation: (rule) => rule.required().assetRequired(),
    }),
  ],
  preview: { prepare: () => ({ title: "Contact and settings" }) },
});
