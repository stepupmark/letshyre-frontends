export function copyName(
  base: string,
  taken: readonly string[],
  suffix: string,
  limit: number
) {
  const names = new Set(taken.map((name) => name.trim().toLowerCase()))
  for (let n = 1; ; n++) {
    const tail = n === 1 ? ` ${suffix}` : ` ${suffix} ${n}`
    const name = `${base.slice(0, Math.max(0, limit - tail.length)).trimEnd()}${tail}`
    if (!names.has(name.toLowerCase())) return name
  }
}
