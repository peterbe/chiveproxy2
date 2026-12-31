import { serveStatic } from "@hono/bun";
import * as cheerio from "cheerio";
import { Hono } from "hono";
import { etag } from "hono/etag";
import { logger } from "hono/logger";
import { wrapCard, wrapPicture } from "./wrapImageUrl";

import type { ServerCard, ServerCards } from "./types";

const API_TARGET = process.env.VITE_API_TARGET ?? "https://chive.peterbe.com";
const PORT = process.env.PORT ?? 3000;

const HTML_FILE = Bun.file("./dist/index.html");
const INDEX_HTML = await HTML_FILE.text();

const app = new Hono();
app.use(logger());
app.use(etag());

app.get("/api/cards/", async (c) => {
  let url = `${API_TARGET}/api/cards/`;

  const search = c.req.query("search");
  if (search) {
    url += `?${new URLSearchParams({ search })}`;
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Failed to fetch cards");
  }
  const data = (await response.json()) as ServerCards;
  for (const card of data.cards) {
    wrapCard(card);
  }
  return c.json(data);
});

app.get("/api/cards/:uri/", async (c) => {
  const uri = c.req.param("uri");
  const response = await fetch(`${API_TARGET}/api/cards/${uri}/`);
  if (!response.ok) {
    if (response.status === 404) {
      return c.text("Card not found", 404);
    }
    throw new Error("Failed to fetch cards");
  }
  const data = (await response.json()) as ServerCard;
  for (const picture of data.pictures) {
    wrapPicture(picture);
  }
  return c.json(data);
});

app.get("/api/pictures/search", async (c) => {
  const response = await fetch(`${API_TARGET}/api/pictures/search?query=${c.req.query("query")}`);
  if (!response.ok) {
    throw new Error("Failed to fetch cards");
  }
  const data = (await response.json()) as ServerCard;
  for (const picture of data.pictures) {
    wrapPicture(picture);
  }
  return c.json(data);
});

app.post("/api/events", async (c) => {
  return c.json({ ok: true });
});

function renderPage({
  title,
  image,
  description,
}: {
  title: string;
  image?: string;
  description?: string;
}): string {
  // Clone so we don't mutate the shared template
  const $ = cheerio.load(INDEX_HTML);

  if (title) {
    $("title").text(title);
    setMetaProperty($, "og:title", title);
  }
  if (image) {
    setMetaProperty($, "og:image", image);
  }
  if (description) {
    setMetaProperty($, "og:description", description);
  }

  return $.html();
}

function setMetaProperty($: cheerio.CheerioAPI, property: string, content: string) {
  const selector = `meta[property='${property}']`;
  if ($(selector).length === 0) {
    $("head").append($("<meta>").attr("property", property));
  }
  $(selector).attr("content", content);
}

app.get("/:cardid{[0-9]+}", async (c) => {
  const cardId = c.req.param("cardid");
  const response = await fetch(`${API_TARGET}/api/cards/${cardId}/`);
  if (!response.ok) {
    if (response.status === 404) {
      return c.text("Card not found", 404);
    }
    throw new Error("Failed to fetch cards");
  }
  const data = (await response.json()) as ServerCard;
  if (data.img) {
    wrapCard(data as ServerCard & { img: string });
  }
  for (const picture of data.pictures) {
    wrapPicture(picture);
  }
  const title = data.text;
  const image = data.img;
  return c.html(renderPage({ title, image }));
});

app.get("/:cardid{[0-9]+}/:pictureId{[0-9]+}", async (c) => {
  const cardId = c.req.param("cardid");
  const pictureId = c.req.param("pictureId");
  const response = await fetch(`${API_TARGET}/api/cards/${cardId}/`);
  if (!response.ok) {
    if (response.status === 404) {
      return c.text("Card not found", 404);
    }
    throw new Error("Failed to fetch cards");
  }
  const data = (await response.json()) as ServerCard;
  if (data.img) {
    wrapCard(data as ServerCard & { img: string });
  }
  for (const picture of data.pictures) {
    wrapPicture(picture);
  }
  const picture = data.pictures.find((picture) => picture.id === Number(pictureId));
  const title = data.text;
  const image = picture ? picture.img : data.img;
  const description = picture?.transcript ? picture.transcript : undefined;
  return c.html(renderPage({ title, image, description }));
});

app.get("/search", async (c) => {
  let title = "Search";
  const searchOn = c.req.query("s");
  if (searchOn === "pictures") {
    // Handle pictures
    title = "Search Pictures";
  }
  const searchQuery = c.req.query("q");
  if (searchQuery) {
    title += `: ${searchQuery}`;
  }
  return c.html(renderPage({ title }));
});

app.use("/*", serveStatic({ root: "./dist" }));

export default {
  port: PORT,
  fetch: app.fetch,
};
