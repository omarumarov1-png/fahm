// Hand-drawn SVG ornaments in the spirit of mushaf illumination (all original geometry).
const toAr = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
export { toAr };

// 8-pointed star (khatam): two squares rotated 45°, double gold outline
export function Star8({ size = 46, fill = "var(--star-fill)", stroke = "var(--gold)", children, className = "" }) {
  const c = 50, r = 46, s = r * 0.7071;
  const sq = (rot) => <rect x={c - s} y={c - s} width={s * 2} height={s * 2} transform={`rotate(${rot} ${c} ${c})`} />;
  return (
    <span className={"star8 " + className} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
        <g fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round">{sq(0)}{sq(45)}</g>
        <g fill="none" stroke={stroke} strokeWidth="1.2" opacity=".55" transform="translate(50 50) scale(.78) translate(-50 -50)">{sq(0)}{sq(45)}</g>
      </svg>
      <span className="star8-in">{children}</span>
    </span>
  );
}

// 16-petal rosette (shamsa) — sits behind the progress ring on Home
export function Rosette({ size = 236 }) {
  const petals = [...Array(16).keys()].map((i) => {
    const a = (i * 360) / 16;
    return <path key={i} d="M100 22 C 108 44, 108 56, 100 70 C 92 56, 92 44, 100 22 Z" transform={`rotate(${a} 100 100)`} />;
  });
  const dots = [...Array(32).keys()].map((i) => { const a = (i * Math.PI * 2) / 32; return <circle key={i} cx={100 + 94 * Math.cos(a)} cy={100 + 94 * Math.sin(a)} r="1.8" />; });
  return (
    <svg className="rosette" viewBox="0 0 200 200" width={size} height={size} aria-hidden="true">
      <g className="ros-petals">{petals}</g>
      <circle cx="100" cy="100" r="86" className="ros-line" />
      <circle cx="100" cy="100" r="90" className="ros-line thin" />
      <g className="ros-dots">{dots}</g>
    </svg>
  );
}

// Cartouche banner for surah titles (like the illuminated header of a mushaf page)
export function SurahBanner({ ar, sub, num }) {
  return (
    <div className="banner">
      <svg viewBox="0 0 600 110" preserveAspectRatio="none" aria-hidden="true" className="banner-bg">
        <defs>
          <pattern id="bn-pat" width="22" height="22" patternUnits="userSpaceOnUse">
            <path d="M11 1 L13.5 8.5 L21 11 L13.5 13.5 L11 21 L8.5 13.5 L1 11 L8.5 8.5 Z" fill="none" stroke="var(--gold)" strokeWidth=".8" opacity=".55" />
          </pattern>
        </defs>
        <path d="M60 8 H540 Q562 8 572 30 L592 55 L572 80 Q562 102 540 102 H60 Q38 102 28 80 L8 55 L28 30 Q38 8 60 8 Z" fill="var(--banner)" stroke="var(--gold)" strokeWidth="3" />
        <path d="M66 18 H534 Q550 18 558 34 L574 55 L558 76 Q550 92 534 92 H66 Q50 92 42 76 L26 55 L42 34 Q50 18 66 18 Z" fill="url(#bn-pat)" stroke="var(--gold)" strokeWidth="1.2" />
        <rect x="118" y="26" width="364" height="58" rx="29" fill="var(--banner-in)" stroke="var(--gold)" strokeWidth="1.5" />
      </svg>
      <div className="banner-text"><span className="ar banner-ar" dir="rtl" lang="ar">{ar}</span></div>
      {num != null && <Star8 size={40} className="banner-num">{toAr(num)}</Star8>}
      {sub && <span className="banner-sub">{sub}</span>}
    </div>
  );
}

// thin gold divider with a central star
export function Divider() {
  return (
    <div className="divider" aria-hidden="true">
      <span /><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2 L14.6 9.4 L22 12 L14.6 14.6 L12 22 L9.4 14.6 L2 12 L9.4 9.4 Z" fill="var(--gold)" /></svg><span />
    </div>
  );
}

// end-of-ayah medallion with Eastern Arabic numerals
export function AyahEnd({ n, onPick, picked }) {
  const Tag = onPick ? "button" : "span";
  const extra = onPick ? { type: "button", "aria-pressed": !!picked, onClick: (e) => { e.stopPropagation(); onPick(n); } } : {};
  return (
    <Tag className={"ayah-end" + (onPick ? " pick" : "") + (picked ? " on" : "")} aria-label={`ayah ${n}`} {...extra}>
      <svg viewBox="0 0 40 40" width="1.55em" height="1.55em" aria-hidden="true">
        <circle cx="20" cy="20" r="17" fill="var(--end-fill)" stroke="var(--gold)" strokeWidth="2" />
        <circle cx="20" cy="20" r="13.5" fill="none" stroke="var(--gold)" strokeWidth=".8" />
        {[...Array(8).keys()].map((i) => <circle key={i} cx={20 + 17 * Math.cos((i * Math.PI) / 4)} cy={20 + 17 * Math.sin((i * Math.PI) / 4)} r="1.6" fill="var(--gold)" />)}
      </svg>
      <span className="ayah-end-n">{toAr(n)}</span>
    </Tag>
  );
}
