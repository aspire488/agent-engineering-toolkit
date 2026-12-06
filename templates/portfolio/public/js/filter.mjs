export const ALL = 'all';

export function allTags(projects) {
  return [...new Set(projects.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b));
}

export function filterProjects(projects, tag = ALL) {
  return tag === ALL ? projects : projects.filter((p) => p.tags.includes(tag));
}
