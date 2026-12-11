import industryLabels from "../industryLabels.json";
import catalog from "./caseStudyArchive.json";

export const archiveStudies = catalog.studies;
export type ArchiveStudy = (typeof archiveStudies)[number];
export type Facet = "industry" | "service";
export type ArchiveFilters = Record<Facet | "search", string>;
export const emptyFilters: ArchiveFilters = { industry: "", service: "", search: "" };
export const options: Record<Facet, Record<string, string>> = {
  industry: industryLabels,
  service: catalog.services,
};

export function readFilters(params: Record<string, string | string[] | undefined>): ArchiveFilters {
  const value = (key: string) => {
    const input = params[key];
    return (Array.isArray(input) ? input[0] : input)?.trim() ?? "";
  };
  const industry = value("cs_industry") || value("industry");
  const service = value("cs_service") || value("service");
  return {
    industry: Object.hasOwn(options.industry, industry) ? industry : "",
    service: Object.hasOwn(options.service, service) ? service : "",
    search: value("cs_search") || value("search") || value("s"),
  };
}

function normalize(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const searchable = new Map(archiveStudies.map((study) => [study.href, normalize([
  study.label, study.description,
  ...study.industries.map((key) => options.industry[key]), ...study.services.map((key) => options.service[key]),
  ...study.tags.map((tag) => tag.label),
].join(" "))]));

export async function searchStudyText(query: string): Promise<string[]> {
  const search = normalize(query);
  if (!search) return [];
  // Load the article copy only on a text search. Category filters need just the catalog.
  const { default: text } = await import("./caseStudySearch.json");
  return Object.entries(text).filter(([, body]) => body.includes(search)).map(([href]) => href);
}

function countOptions(counts: Record<string, number>, keys: string[]) {
  counts[""]++;
  for (const key of keys) counts[key] = (counts[key] ?? 0) + 1;
}

export function filterArchive(filters: ArchiveFilters, textMatches: readonly string[]) {
  const counts: Record<Facet, Record<string, number>> = { industry: { "": 0 }, service: { "": 0 } };
  const search = normalize(filters.search);
  const results = archiveStudies.filter((study) => {
    const industryMatches = !filters.industry || study.industries.includes(filters.industry);
    const serviceMatches = !filters.service || study.services.includes(filters.service);
    if (serviceMatches) countOptions(counts.industry, study.industries);
    if (industryMatches) countOptions(counts.service, study.services);
    const text = searchable.get(study.href) ?? "";
    return industryMatches && serviceMatches && (text.includes(search) || textMatches.includes(study.href));
  });
  if (filters.industry || filters.service || filters.search) results.sort((a, b) => a.filterOrder - b.filterOrder);
  return { results, counts };
}
