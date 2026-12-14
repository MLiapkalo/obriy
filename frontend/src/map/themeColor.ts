// MapLibre's paint properties accept neither CSS variables nor oklch(), so the browser converts the token to rgb.
export function themeColor(token: `--${string}`): string {
  const context = document.createElement('canvas').getContext('2d')!;
  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(token);
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${red}, ${green}, ${blue})`;
}
