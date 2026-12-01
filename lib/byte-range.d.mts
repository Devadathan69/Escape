export function parseByteRange(
  header: string | undefined | null,
  size: number,
): { start: number; end: number } | null | undefined
