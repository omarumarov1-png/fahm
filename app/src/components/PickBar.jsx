import { createPortal } from "react-dom";
import CopyBtn from "./CopyBtn";
import { t } from "../i18n";
// Bottom bar while verses are selected: how many, copy them, clear. Portalled to <body>:
// the reader page animates in with a transform, which would pin a fixed bar to the page instead of the screen.
export default function PickBar({ n, get, onClear }) {
  if (!n) return null;
  return createPortal(
    <div className="pick-bar" role="region" aria-label={t("pickedN")}>
      <span className="pick-n">{t("pickedN")}: <b>{n}</b></span>
      <CopyBtn get={get} className="pick-copy" />
      <button className="pick-x" onClick={onClear} aria-label={t("pickClear")}>✕</button>
    </div>,
    document.body
  );
}
