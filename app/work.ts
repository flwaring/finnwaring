import work from "./content/work.json";

export type Category = {
  key: string;
  title: string;
};

export type Frame = {
  image: string;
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
  frames: Frame[];
};

type Work = {
  home: Frame[];
  categories: Category[];
  projects: Project[];
};

export const { home, categories, projects }: Work = work;

const variants = [
  { suffix: "-640", edge: 640 },
  { suffix: "-1200", edge: 1200 },
  { suffix: "", edge: 2400 },
];

export const photoUrl = ({ image }: Frame, suffix = "") => `/images/work/${image}${suffix}.webp`;

export const fallbackUrl = ({ image }: Frame) => `/images/work/${image}.jpg`;

export const photoSrcSet = (frame: Frame) =>
  variants
    .map(({ suffix, edge }) => {
      const scale = Math.min(1, edge / Math.max(frame.width, frame.height));
      return `${photoUrl(frame, suffix)} ${Math.round(frame.width * scale)}w`;
    })
    .join(", ");

export const describe = ({ title, detail }: Frame) => [title, detail].filter(Boolean).join(", ");
