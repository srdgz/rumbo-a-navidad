function params(): URLSearchParams {
  return new URLSearchParams(window.location.search);
}

export function isDevMode(): boolean {
  return import.meta.env.DEV || params().has("dev");
}

export function levelFromUrl(): number | null {
  const value = Number(params().get("nivel"));
  return Number.isInteger(value) && value > 0 ? value : null;
}
