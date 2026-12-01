export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function resist(value: number, min: number, max: number, resistance: number) {
  const edge = clamp(value, min, max);
  return edge + (value - edge) * resistance;
}
