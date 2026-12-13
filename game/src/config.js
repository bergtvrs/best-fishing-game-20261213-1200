// SENJA TIDE — every tuning number in one place: the twelve species of the
// Nusantara dusk pier, the three tackle-shop upgrade ladders, the baits, the
// daily target, and the fight physics the tension meter is built from.

export const VIEW = { w: 1280, h: 800, horizon: 452, pierX: 300, pierY: 452 };
export const DAY = { startHour: 6, endHour: 19, secondsPerHour: 55, targetValue: 2400000 };
export const ECONOMY = { startMoney: 120000, sellAllBonus: 0.05 };

// price is rupiah per kilogram; weight range in kg; pull = fight strength 1..10;
// color paints the fish body; zone = how far out it bites (0 near, 1 far).
export const SPECIES = [
  { id: 'selar',    name: 'Selar Kuning',      rarity: 'Umum',       color: '#ffd94d', belly: '#fff3c4', minKg: 0.2, maxKg: 0.8,  price: 28000,  pull: 1.2, zone: 0.15, len: 46 },
  { id: 'kembung',  name: 'Kembung',           rarity: 'Umum',       color: '#7fd4c1', belly: '#e6fff6', minKg: 0.3, maxKg: 1.1,  price: 34000,  pull: 1.6, zone: 0.25, len: 54 },
  { id: 'baronang', name: 'Baronang',          rarity: 'Umum',       color: '#b8c94e', belly: '#f2f7d8', minKg: 0.4, maxKg: 1.4,  price: 46000,  pull: 2.0, zone: 0.35, len: 60 },
  { id: 'tongkol',  name: 'Tongkol',           rarity: 'Biasa',      color: '#4e7fd9', belly: '#dbe9ff', minKg: 0.8, maxKg: 2.6,  price: 58000,  pull: 3.0, zone: 0.5,  len: 78 },
  { id: 'kakap',    name: 'Kakap Merah',       rarity: 'Biasa',      color: '#e4572e', belly: '#ffd9c9', minKg: 1.0, maxKg: 3.8,  price: 92000,  pull: 3.8, zone: 0.55, len: 88 },
  { id: 'kerapu',   name: 'Kerapu Macan',      rarity: 'Langka',     color: '#8a5a2b', belly: '#e8cf9f', minKg: 1.2, maxKg: 4.5,  price: 145000, pull: 4.6, zone: 0.6,  len: 92 },
  { id: 'tenggiri', name: 'Tenggiri',          rarity: 'Langka',     color: '#9fb7c9', belly: '#ffffff', minKg: 1.5, maxKg: 5.5,  price: 118000, pull: 5.2, zone: 0.7,  len: 110 },
  { id: 'bawal',    name: 'Bawal Putih',       rarity: 'Langka',     color: '#cfd8dc', belly: '#ffffff', minKg: 0.9, maxKg: 3.2,  price: 132000, pull: 4.2, zone: 0.65, len: 76 },
  { id: 'kuwe',     name: 'Kuwe Gerong',       rarity: 'Epic',       color: '#5e60ce', belly: '#dcdcff', minKg: 2.0, maxKg: 7.0,  price: 165000, pull: 6.4, zone: 0.8,  len: 104 },
  { id: 'layaran',  name: 'Layaran',           rarity: 'Epic',       color: '#274690', belly: '#cfe4ff', minKg: 4.0, maxKg: 12.0, price: 190000, pull: 7.6, zone: 0.9,  len: 150 },
  { id: 'tuna',     name: 'Tuna Sirip Kuning', rarity: 'Epic',       color: '#f2b705', belly: '#fff6d8', minKg: 5.0, maxKg: 16.0, price: 210000, pull: 8.4, zone: 0.95, len: 142 },
  { id: 'raja',     name: 'Raja Senja',        rarity: 'LEGENDARIS', color: '#ff9e2c', belly: '#ffe9b8', minKg: 9.0, maxKg: 22.0, price: 480000, pull: 10,  zone: 1.0,  len: 190 },
];

export const RARITY_COLOR = {
  'Umum': '#a8d8a8', 'Biasa': '#7fd4ff', 'Langka': '#c39bff', 'Epic': '#ff8fd4', 'LEGENDARIS': '#ffd94d',
};

// Three upgrade ladders, three tiers each. effect text is what the shop shows.
export const SHOP = [
  { id: 'rod', name: 'Joran', tiers: [
    { name: 'Bambu Dermaga', price: 0,      effect: 'Tegangan aman 100' },
    { name: 'Karbon Senja',  price: 250000, effect: 'Tegangan aman 125 · reel +25%' },
    { name: 'Titanium Raja', price: 750000, effect: 'Tegangan aman 155 · reel +55%' },
  ] },
  { id: 'bait', name: 'Umpan', tiers: [
    { name: 'Cacing Tanah',  price: 0,      effect: 'Gigitan standar' },
    { name: 'Udang Hidup',   price: 180000, effect: 'Gigitan 40% lebih cepat' },
    { name: 'Cumi Emas',     price: 520000, effect: 'Ikan langka 2× lebih sering' },
  ] },
  { id: 'boat', name: 'Perahu', tiers: [
    { name: 'Dermaga Kayu',  price: 0,      effect: 'Zona dekat pantai' },
    { name: 'Jukung Layar',  price: 320000, effect: 'Lemparan +30% lebih jauh' },
    { name: 'Kapal Senja',   price: 900000, effect: 'Zona laut dalam terbuka' },
  ] },
];

export const BAITS = [
  { key: '1', name: 'Cacing', biteMul: 1.0, rareMul: 1.0 },
  { key: '2', name: 'Udang', biteMul: 0.72, rareMul: 1.5 },
  { key: '3', name: 'Cumi', biteMul: 0.55, rareMul: 2.3 },
];

export const WEATHER = [
  { id: 'cerah', name: 'Cerah Senja', biteMul: 1.0 },
  { id: 'berawan', name: 'Berawan', biteMul: 0.82 },
  { id: 'hujan', name: 'Hujan Ringan', biteMul: 0.68 },
];

export const FIGHT = {
  tensionSafe: [100, 125, 155],
  reelRate: [17, 21, 26],
  breakGrace: 0.45,
};

export const rupiah = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID');
export const kgText = (n) => n.toFixed(2).replace('.', ',') + ' kg';
