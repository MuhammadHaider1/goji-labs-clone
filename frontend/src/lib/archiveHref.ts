export function archiveHref(section: "/blog" | "/guides", category = "", page = 1, search = "") {
  const base = category ? `${section}/category/${category}` : section;
  const path = page > 1 ? `${base}/page/${page}` : base;
  return search ? `${path}?${new URLSearchParams({ s: search })}` : path;
}
