import Arabic from "./Arabic";
// a word written from its morphological segments, one segment highlighted in gold
export default function SegWord({ segs, hi, size = 2.6 }) {
  return <Arabic size={size} className="segword">{segs.map((s, i) => <span key={i} className={i === hi ? "seg-hi" : ""}>{s}</span>)}</Arabic>;
}
