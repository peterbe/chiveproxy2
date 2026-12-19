import { useEffect } from "react";

const PROPERTIES = ["og:title", "og:image"] as const;

function setMeta(property: string, content: string) {
  let meta = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("property", property);
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", content);
}

function removeMeta() {
  for (const property of PROPERTIES) {
    for (const meta of document.head.querySelectorAll(`meta[property="${property}"]`)) {
      meta.remove();
    }
  }
}

/**
 * Injects `og:title` and `og:image` meta tags into `<head>` when both
 * `title` and `image` are truthy. Removes them otherwise, and on unmount.
 */
export function useOpenGraphData({
  title,
  image,
}: {
  title: string | undefined;
  image: string | undefined;
}) {
  useEffect(() => {
    if (title && image) {
      setMeta("og:title", title);
      setMeta("og:image", image);
    } else {
      removeMeta();
    }

    return () => {
      removeMeta();
    };
  }, [title, image]);
}
