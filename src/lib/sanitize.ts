import sanitizeHtml from "sanitize-html";

const ALLOWED_ANNOUNCEMENT_TAGS = [
  "h1",
  "h2",
  "h3",
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "ol",
  "ul",
  "li",
  "span",
  "blockquote",
];

/**
 * Membersihkan HTML pengumuman dari potensi skrip berbahaya (Stored XSS)
 * sambil mempertahankan pemformatan dasar dari editor ReactQuill.
 */
export function sanitizeAnnouncementHtml(dirtyHtml: string): string {
  if (!dirtyHtml || typeof dirtyHtml !== "string") return "";

  return sanitizeHtml(dirtyHtml, {
    allowedTags: ALLOWED_ANNOUNCEMENT_TAGS,
    allowedAttributes: {
      "*": ["class"],
    },
    allowedClasses: {
      "*": ["ql-align-center", "ql-align-right", "ql-align-justify", "ql-indent-*"],
    },
    disallowedTagsMode: "discard",
    allowedSchemes: ["http", "https"],
  });
}
