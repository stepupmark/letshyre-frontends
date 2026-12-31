/** Highest score first; roles the API sent no score for go last. */
export function topRoles<T extends { avg_score: number | null }>(
  roles: T[],
  limit: number
) {
  return roles
    .toSorted((a, b) => (b.avg_score ?? -1) - (a.avg_score ?? -1))
    .slice(0, limit)
}
