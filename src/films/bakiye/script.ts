/**
 * BAKİYE · İŞARET LİSTESİ (GEÇİCİ)
 *
 * Bu aşamada yalnızca üç kritik sahnenin stil kareleri vardır. Zaman çizelgesi, işaretler ve dış ses satırları
 * onaylı kayıt geldikten sonra kayıttan türetilir (AGENTS.md, adım 4–6). Aşağıdaki süreler yalnızca önizleme içindir.
 */
import type {Cue, FilmSpec, Voice} from '../../system/principles';
import {S1, S2, S3} from './scenes';

/** Kilitli dış ses metni (kullanıcı onaylı; kelime değiştirilmez). */
export const SCRIPT = [
  'Tuhaf ama gerçek: Starbucks, müşterilerine henüz servis etmediği yaklaşık 1,7 milyar dolarlık ürün borçlu.',
  'Nasıl mı?',
  'Milyonlarca insan Starbucks kartına para yüklüyor. Birileri kahvesini alırken, başkaları yeniden para yüklüyor.',
  'Böylece Starbucks, müşterilerinden sürekli bir finansman kaynağı sağlıyor.',
  'Üstelik şirket, hiç kullanılmayacağı öngörülen kart bakiyelerinden 2026 yılında 222 milyon dolar gelir elde etti.',
  "Manhattan'da yaklaşık 175 daire satın almaya yetecek kadar para!",
  'Modern kapitalizmde şirketler sadece tüketimimizden değil, tüketme ihtimalimizden bile para kazanabiliyor.',
] as const;

/** Önizleme: üç sahne art arda (kayıt gelince gerçek zaman çizelgesiyle değişir). */
export const B = {
  opening: {start: 0, end: S1.total},
  system: {start: S1.total, end: S1.total + S2.total},
  manhattan: {start: S1.total + S2.total, end: S1.total + S2.total + S3.total},
  total: S1.total + S2.total + S3.total,
};

export const cues: Cue[] = [];
export const voice: Voice[] = [];
export const spec: FilmSpec = {totalFrames: B.total, minSeconds: 28, maxSeconds: 35};
export const allText: {role: 'statement' | 'word' | 'figure' | 'shout' | 'unit'; text: string}[] = [
  {role: 'statement', text: 'Tuhaf ama *gerçek*.'},
  {role: 'figure', text: '1,7'},
  {role: 'figure', text: '175'},
  {role: 'unit', text: 'henüz servis edilmemiş ürün'},
];
