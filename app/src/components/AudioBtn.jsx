import { useState } from "react";
import { play } from "../audio";
export default function AudioBtn({ url, label, big }) {
  const [on, setOn] = useState(false);
  if (!url) return null;
  return (
    <button className={"audio" + (on ? " on" : "") + (big ? " big" : "")} aria-label={label || "play"}
      onClick={(e) => { e.stopPropagation(); const started = play(url, () => setOn(false)); setOn(started); }}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">{on
        ? <path d="M7 6h3v12H7zM14 6h3v12h-3z" fill="currentColor" />
        : <path d="M5 9v6h4l5 4V5L9 9H5zm11.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" fill="currentColor" />}</svg>
      {label && <span>{label}</span>}
    </button>
  );
}
