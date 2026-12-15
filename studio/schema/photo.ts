import { ImageIcon } from "@sanity/icons/Image";
import { defineArrayMember, defineField, defineType } from "sanity";
import { BatchPhotoInput } from "../components/BatchPhotoInput";

export const photo = defineType({
  name: "photo",
  title: "Photo",
  type: "image",
  icon: ImageIcon,
  options: { hotspot: true },
  fields: [
    defineField({
      name: "title",
      title: "Caption",
      type: "string",
      description: "Optional. Leave empty to use the project's title.",
    }),
  ],
  validation: (rule) => rule.required().assetRequired(),
  preview: {
    select: { title: "title", filename: "asset.originalFilename", media: "asset" },
    prepare: ({ title, filename, media }) => ({ title: title || filename || "Photo", media }),
  },
});

export const photosField = (description: string) =>
  defineField({
    name: "photos",
    title: "Photos",
    type: "array",
    description,
    of: [defineArrayMember({ type: "photo" })],
    options: { layout: "grid" },
    components: { input: BatchPhotoInput },
    validation: (rule) => rule.required().min(1),
  });
