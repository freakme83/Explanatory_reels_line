/**
 * BAKİYE — filme özgü palet (sistem belirteçleri değişmez; bu film yalnızca kendi renklerini kullanır).
 *
 * Kırık beyaz/krem zemin · yeşil baskın vurgu · koyu orman yeşili derinlik ve gölge ·
 * kömür siyahı tipografi · soluk altın yalnızca para/değer için.
 */
export const pal = {
  paper: '#F3EEE3', // ana zemin (kırık beyaz)
  cream: '#E9DFCB', // sıcak krem: ikincil yüzeyler
  cup: '#FBF8F1', // yapılmamış kahve: boş bardak
  green: '#00754A', // baskın vurgu: servis edilen kahve, kart bandı
  forest: '#1F3D33', // derinlik: duvarın içi, binalar
  forestDeep: '#142921', // gölge, baskı kayması
  ink: '#1C1A18', // kömür: tipografi ve kontur
  gold: '#CDB173', // soluk altın: para
  goldPale: '#E6D6A8', // soluk altın, açık: yanan pencere
  goldDeep: '#A88B4E', // altın kontur/kenar
} as const;
