/**
 * BAKİYE — bardak geometrisi (saf fonksiyonlar, ekran koordinatlarında)
 *
 * Filmin tek sembolü: kapaklı, markasız karton bardak (önden). Kesik çizgili boş bardak = parası ödenmiş ama
 * henüz yapılmamış kahve. Çok sayıda bardak tek bir yol dizgesinde birleştirilir (binlerce bardak, iki SVG yolu).
 * Ayrıntı düzeyi bardağın EKRANDAKİ genişliğinden türetilir: küçüldükçe kapak ayrıntısı ve kesik çizgi kendiliğinden
 * sadeleşir (opaklıkla açılıp kapanan katman yok).
 */
const f1 = (n: number) => n.toFixed(1);

/** Bardak yüksekliği / genişliği. */
export const CUP_H = 1.3;

/** Gövde: üstten alta daralan yamuk. (cx, top) = kapağın üst ortası; w = ağız genişliği (ekran px). */
export const bodyPath = (cx: number, top: number, w: number) => {
  const y0 = top + 0.22 * w;
  const y1 = top + CUP_H * w;
  return `M${f1(cx - 0.45 * w)} ${f1(y0)}L${f1(cx + 0.45 * w)} ${f1(y0)}L${f1(cx + 0.32 * w)} ${f1(y1)}L${f1(cx - 0.32 * w)} ${f1(y1)}Z`;
};

/** Kapak: kenar bandı + basık kubbe. Ekranda 7 px'ten küçük bardakta çizilmez (ayrıntı düzeyi). */
export const lidPath = (cx: number, top: number, w: number) => {
  if (w < 7) return '';
  const r = 0.035 * w;
  const a = top + 0.12 * w;
  const b = top + 0.22 * w;
  const band =
    `M${f1(cx - 0.5 * w + r)} ${f1(a)}L${f1(cx + 0.5 * w - r)} ${f1(a)}Q${f1(cx + 0.5 * w)} ${f1(a)} ${f1(cx + 0.5 * w)} ${f1(a + r)}` +
    `L${f1(cx + 0.5 * w)} ${f1(b - r)}Q${f1(cx + 0.5 * w)} ${f1(b)} ${f1(cx + 0.5 * w - r)} ${f1(b)}L${f1(cx - 0.5 * w + r)} ${f1(b)}` +
    `Q${f1(cx - 0.5 * w)} ${f1(b)} ${f1(cx - 0.5 * w)} ${f1(b - r)}L${f1(cx - 0.5 * w)} ${f1(a + r)}Q${f1(cx - 0.5 * w)} ${f1(a)} ${f1(cx - 0.5 * w + r)} ${f1(a)}Z`;
  const dome = `M${f1(cx - 0.44 * w)} ${f1(a)}Q${f1(cx - 0.4 * w)} ${f1(top)} ${f1(cx - 0.22 * w)} ${f1(top)}L${f1(cx + 0.22 * w)} ${f1(top)}Q${f1(cx + 0.4 * w)} ${f1(top)} ${f1(cx + 0.44 * w)} ${f1(a)}Z`;
  return band + dome;
};

/** Kılıf bandı (gövdenin ortası). */
export const sleevePath = (cx: number, top: number, w: number) => {
  if (w < 12) return '';
  const ya = top + 0.6 * w;
  const yb = top + 0.95 * w;
  const hw = (y: number) => 0.45 * w - ((y - (top + 0.22 * w)) / ((CUP_H - 0.22) * w)) * 0.13 * w;
  return `M${f1(cx - hw(ya))} ${f1(ya)}L${f1(cx + hw(ya))} ${f1(ya)}L${f1(cx + hw(yb))} ${f1(yb)}L${f1(cx - hw(yb))} ${f1(yb)}Z`;
};

export const cupPath = (cx: number, top: number, w: number) => lidPath(cx, top, w) + bodyPath(cx, top, w);

/** Ekran genişliğinden çizgi kalınlığı ve kesik çizgi deseni. */
export const strokeFor = (w: number) => {
  // büyük bardakta kontur yavaşça kalınlaşır (yakın planda da mürekkep çizgisi okunur)
  const sw = w < 100 ? Math.max(0.5, w * 0.045) : Math.min(11, 4.5 + (w - 100) * 0.012);
  // küçük bardakta kesik çizgi seçilemez; desen sürekli çizgiye yaklaşır
  const dash = w < 9 ? undefined : `${f1(Math.max(2.5, w * 0.085))} ${f1(Math.max(2, w * 0.06))}`;
  return {sw, dash};
};

/** Hediye kartı (para yükleme): yuvarlatılmış dikdörtgen; ekran px. */
export const cardPath = (cx: number, cy: number, w: number, rot: number) => {
  const h = w * 0.63;
  const r = w * 0.07;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const pt = (x: number, y: number) => `${f1(cx + x * c - y * s)} ${f1(cy + x * s + y * c)}`;
  const hw = w / 2;
  const hh = h / 2;
  return (
    `M${pt(-hw + r, -hh)}L${pt(hw - r, -hh)}Q${pt(hw, -hh)} ${pt(hw, -hh + r)}L${pt(hw, hh - r)}Q${pt(hw, hh)} ${pt(hw - r, hh)}` +
    `L${pt(-hw + r, hh)}Q${pt(-hw, hh)} ${pt(-hw, hh - r)}L${pt(-hw, -hh + r)}Q${pt(-hw, -hh)} ${pt(-hw + r, -hh)}Z`
  );
};

/** Kartın yeşil bandı. */
export const cardBandPath = (cx: number, cy: number, w: number, rot: number) => {
  const h = w * 0.63;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const pt = (x: number, y: number) => `${f1(cx + x * c - y * s)} ${f1(cy + x * s + y * c)}`;
  const hw = w / 2;
  const y0 = -h * 0.2;
  const y1 = h * 0.02;
  return `M${pt(-hw, y0)}L${pt(hw, y0)}L${pt(hw, y1)}L${pt(-hw, y1)}Z`;
};
