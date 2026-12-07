import { getCollection } from "astro:content";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const formatDate = (date: Date) => dateFormat.format(date);

/** Published posts, newest first. */
export const getPosts = async () => {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  return posts.toSorted((a, b) => b.data.date.getTime() - a.data.date.getTime());
};
