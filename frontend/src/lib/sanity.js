import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';

export const sanityClient = createClient({
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || '3k3989v2',
  dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
  apiVersion: import.meta.env.VITE_SANITY_API_VERSION || '2025-02-19',
  useCdn: false, // Set to false so newly published articles appear immediately without CDN cache delay
});

const builder = createImageUrlBuilder(sanityClient);

export const urlFor = (source) => {
  if (!source?.asset?._ref && !source?.asset?._id && !source?.asset?.url) {
    return null;
  }
  return builder.image(source);
};

const POST_CARD_FIELDS = `
  _id,
  title,
  "slug": slug.current,
  publishedAt,
  excerpt,
  readingTime,
  tags,
  featuredImage,
  "author": author->{ name, image },
  "categories": categories[]->{ _id, title, "slug": slug.current }
`;

const POST_DETAIL_FIELDS = `
  ${POST_CARD_FIELDS},
  body,
  openGraphImage,
  "authorBio": author->bio
`;

function normalizeSlugValue(value) {
  return String(value || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .trim()
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();
}

export function getAllPosts() {
  return sanityClient.fetch(
    `*[_type == "post" && defined(slug.current)] | order(publishedAt desc) { ${POST_CARD_FIELDS} }`
  );
}

export function getLatestPosts(limit = 4) {
  return sanityClient.fetch(
    `*[_type == "post" && defined(slug.current)] | order(publishedAt desc)[0...$limit] { ${POST_CARD_FIELDS} }`,
    { limit }
  );
}

export async function getPostBySlug(slug) {
  const cleanSlug = decodeURIComponent(String(slug || '')).trim();
  const normalizedTarget = normalizeSlugValue(cleanSlug);

  // 1. Direct exact / case-insensitive GROQ match
  const exactMatch = await sanityClient.fetch(
    `*[_type == "post" && (slug.current == $slug || lower(slug.current) == lower($slug))][0] {
      ${POST_DETAIL_FIELDS}
    }`,
    { slug: cleanSlug }
  );
  if (exactMatch) return exactMatch;

  // 2. Fallback: match trimmed/normalized slugs (handles trailing spaces, slashes, Unicode dashes, or zero-width chars)
  const candidates = await sanityClient.fetch(
    `*[_type == "post" && defined(slug.current)]{ _id, title, "slug": slug.current }`
  );
  const matched = (candidates || []).find(
    (item) => normalizeSlugValue(item?.slug) === normalizedTarget
  );
  if (!matched?._id) return null;

  return sanityClient.fetch(
    `*[_type == "post" && _id == $id][0] { ${POST_DETAIL_FIELDS} }`,
    { id: matched._id }
  );
}

export function getRelatedPosts(currentSlug, limit = 3) {
  return sanityClient.fetch(
    `*[_type == "post" && defined(slug.current) && slug.current != $currentSlug] | order(publishedAt desc)[0...$limit] {
      ${POST_CARD_FIELDS}
    }`,
    { currentSlug, limit }
  );
}
