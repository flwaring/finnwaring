import work from "./work.json";

export type Category = {
  key: string;
  title: string;
};

export type Frame = {
  category: string;
  project: string;
  slug: string;
  title: string;
  detail: string;
  width: number;
  height: number;
};

export type Project = {
  key: string;
  title: string;
  detail: string;
  count: number;
};

type WorkData = {
  front: string[];
  categories: Category[];
  projects: {
    category: string;
    key: string;
    title: string;
    detail: string;
    frames: { slug: string; width: number; height: number; title?: string }[];
  }[];
};

const { front, categories, projects: projectData }: WorkData = work;

export { categories };

const variants = [
  { suffix: "-640", edge: 640 },
  { suffix: "-1200", edge: 1200 },
  { suffix: "", edge: 2400 },
];

export const photoUrl = (slug: string, suffix = "") => `/images/work/${slug}${suffix}.webp`;

export const photoSrcSet = ({ slug, width, height }: Frame) =>
  variants
    .map(({ suffix, edge }) => {
      const scale = Math.min(1, edge / Math.max(width, height));
      return `${photoUrl(slug, suffix)} ${Math.round(width * scale)}w`;
    })
    .join(", ");

export const frames: Frame[] = projectData.flatMap((project) =>
  project.frames.map((frame) => ({
    category: project.category,
    project: project.key,
    slug: frame.slug,
    title: frame.title ?? project.title,
    detail: frame.title ? project.title : project.detail,
    width: frame.width,
    height: frame.height,
  })),
);

export const projects: Record<string, Project> = Object.fromEntries(
  projectData.map(({ key, title, detail, frames: { length } }) => [
    key,
    { key, title, detail, count: length },
  ]),
);

export const frontSequence = front.map((slug) =>
  frames.findIndex((frame) => frame.slug === slug),
);

export const archiveSequence = frames.map((_, position) => position);

export const sequenceFor = (category: string | null) =>
  category === null
    ? archiveSequence
    : archiveSequence.filter((position) => frames[position].category === category);

export const describe = ({ title, detail }: Frame) => [title, detail].filter(Boolean).join(", ");
