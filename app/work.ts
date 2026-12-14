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
  category: string;
  title: string;
  detail: string;
  sequence: number[];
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

export const projects: Project[] = projectData.map(({ key, category, title, detail }) => ({
  key,
  category,
  title,
  detail,
  sequence: frames.flatMap((frame, position) => (frame.project === key ? [position] : [])),
}));

export const frontSequence = front.map((slug) =>
  frames.findIndex((frame) => frame.slug === slug),
);

export const describe = ({ title, detail }: Frame) => [title, detail].filter(Boolean).join(", ");
