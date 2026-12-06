// Verse translation: bracketed words (Synodal's added words / variants) are shown softer, like italics in a printed Bible
export default function TrText({ text, n, className = "" }) {
  if (!text) return null;
  const parts = text.split(/(\[[^\]]*\])/g);
  return <span className={"trtext " + className}>{n != null && <sup className="vn">{n}</sup>}{parts.map((p, i) => p.startsWith("[") ? <span key={i} className="added">{p.slice(1, -1)}</span> : p)}</span>;
}
