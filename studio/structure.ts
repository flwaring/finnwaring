import type { ComponentType } from "react";
import { AddIcon } from "@sanity/icons/Add";
import { CogIcon } from "@sanity/icons/Cog";
import { HomeIcon } from "@sanity/icons/Home";
import { ImagesIcon } from "@sanity/icons/Images";
import { TagIcon } from "@sanity/icons/Tag";
import { UserIcon } from "@sanity/icons/User";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import type { StructureResolver } from "sanity/structure";
import { apiVersion } from "./environment";

export const projectInCategory = "project-in-category";

export const structure: StructureResolver = (S, context) => {
  const singleton = (type: string, title: string, icon: ComponentType) =>
    S.listItem()
      .id(type)
      .title(title)
      .icon(icon)
      .child(S.document().schemaType(type).documentId(type).title(title));

  const projectsByCategory = async () => {
    const categories = await context
      .getClient({ apiVersion })
      .fetch<{ _id: string; title: string }[]>(
        `*[_type == "category" && !(_id in path("drafts.**"))] | order(orderRank) { _id, title }`,
      );

    return S.list()
      .id("projects")
      .title("Projects")
      .items(
        categories.map(({ _id, title }) =>
          orderableDocumentListDeskItem({
            type: "project",
            id: `projects-${_id}`,
            title,
            icon: ImagesIcon,
            filter: "category._ref == $category",
            params: { category: _id },
            createIntent: false,
            menuItems: [
              S.menuItem()
                .title("New project")
                .icon(AddIcon)
                .showAsAction(true)
                .intent({
                  type: "create",
                  params: [{ type: "project", template: projectInCategory }, { category: _id }],
                })
                .serialize() as never,
            ],
            S,
            context,
          }),
        ),
      );
  };

  return S.list()
    .title("Website")
    .items([
      singleton("home", "Homepage", HomeIcon),
      S.listItem().id("projects").title("Projects").icon(ImagesIcon).child(projectsByCategory),
      orderableDocumentListDeskItem({
        type: "category",
        title: "Categories",
        icon: TagIcon,
        S,
        context,
      }),
      S.divider(),
      singleton("about", "About", UserIcon),
      singleton("settings", "Contact and settings", CogIcon),
    ]);
};
