const portraitTouch = "(orientation: portrait) and (pointer: coarse)";

export function isTouchDevice(): boolean {
  return window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
}

export function watchPortraitTouch(onChange: (portrait: boolean) => void): () => void {
  const query = window.matchMedia(portraitTouch);
  const notify = () => {
    onChange(query.matches);
  };
  notify();
  query.addEventListener("change", notify);
  return () => {
    query.removeEventListener("change", notify);
  };
}
