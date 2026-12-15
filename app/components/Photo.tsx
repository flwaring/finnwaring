import type { ComponentProps } from "react";
import { fallbackUrl, photoSrcSet, photoUrl, type Frame } from "../work";

type PhotoProps = Omit<ComponentProps<"img">, "src" | "srcSet" | "width" | "height" | "style"> & {
  frame: Frame;
  sizes: string;
};

export const webpFallbackScript = `addEventListener("error",function(event){var image=event.target,fallback=image.dataset&&image.dataset.fallback;if(!fallback||image.getAttribute("src")===fallback)return;document.documentElement.dataset.webp="unsupported";image.removeAttribute("srcset");image.src=fallback},true)`;

export function Photo({ frame, sizes, alt, ...image }: PhotoProps) {
  return (
    <img
      {...image}
      suppressHydrationWarning
      data-fallback={fallbackUrl(frame)}
      src={photoUrl(frame)}
      srcSet={photoSrcSet(frame)}
      sizes={sizes}
      alt={alt}
      width={frame.width}
      height={frame.height}
      style={{
        aspectRatio: `${frame.width} / ${frame.height}`,
        viewTransitionName: "frame",
        backgroundImage: `url("${photoUrl(frame, "-640")}")`,
      }}
    />
  );
}

export function preloadPhoto(frame: Frame, sizes: string) {
  const image = new Image();
  image.decoding = "async";
  if (document.documentElement.dataset.webp === "unsupported") {
    image.src = fallbackUrl(frame);
    return;
  }
  image.sizes = sizes;
  image.srcset = photoSrcSet(frame);
}
