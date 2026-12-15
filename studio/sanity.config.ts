import { media } from "sanity-plugin-media";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./environment";
import { schemaTypes, singletons } from "./schema";
import { projectInCategory, structure } from "./structure";

const singletonActions = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig({
  title: "Finn Waring",
  projectId,
  dataset,
  plugins: [structureTool({ title: "Website", structure }), media()],
  schema: {
    types: schemaTypes,
    templates: (templates) => [
      ...templates.filter(({ schemaType }) => !singletons.has(schemaType)),
      {
        id: projectInCategory,
        title: "Project in category",
        schemaType: "project",
        parameters: [{ name: "category", type: "string" }],
        value: ({ category }: { category: string }) => ({
          category: { _type: "reference", _ref: category },
        }),
      },
    ],
  },
  document: {
    actions: (actions, { schemaType }) =>
      singletons.has(schemaType)
        ? actions.filter(({ action }) => action && singletonActions.has(action))
        : actions,
    newDocumentOptions: (options) =>
      options.filter(({ templateId }) => templateId !== projectInCategory),
  },
});
