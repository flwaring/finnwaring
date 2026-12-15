import { createHash } from "node:crypto";
import { constants, existsSync } from "node:fs";
import { copyFile, mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const projectId = "brlfa9zo";
const dataset = "production";
const apiVersion = "2025-02-19";

const root = path.resolve(import.meta.dirname, "..");
const contentFolder = path.join(root, "app/content");
const photoFolder = path.join(root, "public/images/work");
const cacheFolder = path.join(root, ".next/cache/photos");

const fullEdge = 2400;
const variants = [
  { suffix: "-640", edge: 640, quality: 86 },
  { suffix: "-1200", edge: 1200, quality: 92 },
  { suffix: "", edge: fullEdge, quality: 95 },
];

const fallback = { edge: 1600, quality: 88 };

const photoFields = `title, crop, hotspot, "asset": asset->{ _id, url, originalFilename, "size": metadata.dimensions{ width, height } }`;

const query = `{
  "settings": *[_id == "settings"][0]{ role, email, instagram, description, shareImage{ ${photoFields} } },
  "statement": *[_id == "about"][0].statement,
  "home": *[_id == "home"][0].photos[defined(asset)]{ ${photoFields} },
  "categories": *[_type == "category"] | order(orderRank){ "key": _id, title },
  "projects": *[_type == "project" && defined(category) && count(photos[defined(asset)]) > 0] | order(orderRank){
    "key": _id,
    title,
    "detail": coalesce(detail, ""),
    "category": category._ref,
    "photos": photos[defined(asset)]{ ${photoFields} }
  }
}`;

const pause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function request(url, attempt = 1) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    return Buffer.from(await response.arrayBuffer());
  } catch (error) {
    if (attempt === 5) throw new Error(`Could not fetch ${url}`, { cause: error });
    await pause(1000 * attempt);
    return request(url, attempt + 1);
  }
}

async function fetchContent() {
  const url = new URL(
    `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}`,
  );
  url.searchParams.set("query", query);
  url.searchParams.set("perspective", "published");
  return JSON.parse(await request(url)).result;
}

function requireContent({ settings, statement, home, categories, projects }) {
  const missing = Object.entries({
    role: settings?.role,
    email: settings?.email,
    instagram: settings?.instagram,
    description: settings?.description,
    shareImage: settings?.shareImage?.asset,
    statement,
    home: home?.length,
    categories: categories?.length,
    projects: projects?.length,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missing.length > 0) throw new Error(`Sanity is missing: ${missing.join(", ")}`);
}

function croppedArea({ crop, asset: { size } }) {
  const { top = 0, right = 0, bottom = 0, left = 0 } = crop ?? {};
  return {
    cropped: top + right + bottom + left > 0,
    x: Math.round(size.width * left),
    y: Math.round(size.height * top),
    width: Math.round(size.width * (1 - left - right)),
    height: Math.round(size.height * (1 - top - bottom)),
  };
}

function transformUrl(photo, parameters) {
  const url = new URL(photo.asset.url);
  const { cropped, x, y, width, height } = croppedArea(photo);
  if (cropped) url.searchParams.set("rect", [x, y, width, height].join(","));
  Object.entries(parameters).forEach(([name, value]) => url.searchParams.set(name, value));
  return url.href;
}

const fingerprint = (value) => createHash("sha256").update(value).digest("hex").slice(0, 16);

const slugify = (filename) =>
  filename
    .replace(/\.[^.]+$/, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "photo";

function createSlugs() {
  const taken = new Set();
  return (filename) => {
    const base = slugify(filename);
    let slug = base;
    for (let copy = 2; taken.has(slug); copy += 1) slug = `${base}-${copy}`;
    taken.add(slug);
    return slug;
  };
}

const downloads = new Map();

function preparePhoto(photo) {
  const area = croppedArea(photo);
  const scale = Math.min(1, fullEdge / Math.max(area.width, area.height));
  const resized = (edge, quality, format = "webp") =>
    transformUrl(photo, { w: edge, h: edge, fit: "max", fm: format, q: quality });

  const image = fingerprint(variants.map(({ edge, quality }) => resized(edge, quality)).join());

  variants.forEach(({ suffix, edge, quality }) => {
    downloads.set(`${image}${suffix}.webp`, resized(edge, quality));
  });
  downloads.set(`${image}.jpg`, resized(fallback.edge, fallback.quality, "jpg"));

  return {
    image,
    width: Math.round(area.width * scale),
    height: Math.round(area.height * scale),
  };
}

function prepareShareImage(photo) {
  const { x = 0.5, y = 0.5 } = photo.hotspot ?? {};
  const url = transformUrl(photo, {
    w: 1200,
    h: 630,
    fit: "crop",
    crop: "focalpoint",
    "fp-x": x,
    "fp-y": y,
    fm: "jpg",
    q: 90,
  });
  const name = `share-${fingerprint(url)}.jpg`;
  downloads.set(name, url);
  return name;
}

function prepareWork({ home, categories, projects }) {
  const slugFor = createSlugs();
  const captions = new Map();

  const preparedProjects = projects.map(({ key, category, title, detail, photos }) => ({
    key,
    category,
    title,
    detail,
    frames: photos.map((photo) => {
      const caption = photo.title
        ? { title: photo.title, detail: title }
        : { title, detail };
      if (!captions.has(photo.asset._id)) captions.set(photo.asset._id, caption);
      return {
        ...preparePhoto(photo),
        slug: slugFor(photo.asset.originalFilename ?? "photo"),
        ...caption,
      };
    }),
  }));

  return {
    home: home.map((photo) => {
      const caption = captions.get(photo.asset._id) ?? { title: "", detail: "" };
      return {
        ...preparePhoto(photo),
        slug: slugify(photo.asset.originalFilename ?? "photo"),
        ...caption,
        ...(photo.title && { title: photo.title }),
      };
    }),
    categories: categories.filter(({ key }) => projects.some(({ category }) => category === key)),
    projects: preparedProjects,
  };
}

async function download([name, url]) {
  const cached = path.join(cacheFolder, name);
  if (!existsSync(cached)) {
    await writeFile(`${cached}.part`, await request(url));
    await rename(`${cached}.part`, cached);
  }
  const published = path.join(photoFolder, name);
  if (!existsSync(published)) await copyFile(cached, published, constants.COPYFILE_FICLONE);
}

async function downloadAll() {
  const queue = [...downloads];
  const worker = async () => {
    while (queue.length > 0) await download(queue.shift());
  };
  await Promise.all(Array.from({ length: 12 }, worker));
}

async function removeStale(folder) {
  const stale = (await readdir(folder)).filter((name) => !downloads.has(name));
  await Promise.all(stale.map((name) => rm(path.join(folder, name))));
}

const content = await fetchContent();
requireContent(content);

const work = prepareWork(content);
const { role, email, instagram, description, shareImage } = content.settings;
const settings = {
  role,
  email,
  instagram,
  description,
  statement: content.statement,
  shareImage: prepareShareImage(shareImage),
};

await Promise.all(
  [contentFolder, photoFolder, cacheFolder].map((folder) => mkdir(folder, { recursive: true })),
);
await downloadAll();
await Promise.all([photoFolder, cacheFolder].map(removeStale));
await writeFile(path.join(contentFolder, "work.json"), JSON.stringify(work));
await writeFile(path.join(contentFolder, "settings.json"), JSON.stringify(settings));

console.log(`Synced ${work.projects.length} projects and ${downloads.size} image files from Sanity`);
