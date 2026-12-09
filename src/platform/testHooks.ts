export function publish(values: Readonly<Record<string, string | number | boolean>>): void {
  for (const [key, value] of Object.entries(values)) {
    document.body.dataset[key] = String(value);
  }
}
