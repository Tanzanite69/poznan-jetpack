// Chains that people know a Polish street by. The map gives their names and places. Here are only the colours of their boards:
// the names are written in plain letters, and nobody's badge or lettering is drawn.

export interface Brand { board: string; ink: string; /** A shop or a restaurant with its own building and car park: a large name on the wall and a board on a mast. */ big?: boolean }
const list: [RegExp, string, string, boolean?][] = [
  [/^[żz]abka/i, '#1d7a3a', '#ffffff'], [/^biedronka/i, '#ffd31a', '#c3142a', true], [/^lidl/i, '#0d4fa3', '#ffe21a', true], [/^carrefour/i, '#f7f8fa', '#1c57b8', true],
  [/^netto/i, '#ffd80a', '#15181c', true], [/^aldi/i, '#0c2360', '#ffffff', true], [/^kaufland/i, '#dc0f1c', '#ffffff', true], [/^auchan/i, '#dd1220', '#ffffff', true],
  [/^dino\b/i, '#c2191f', '#ffffff', true], [/^stokrotka/i, '#f7f8f5', '#1c8a40', true], [/^lewiatan/i, '#cf1a22', '#ffe350'], [/^chata polska/i, '#b0261f', '#ffffff'], [/^intermarch/i, '#dc1020', '#ffffff', true],
  [/^(delikatesy|eko)\b/i, '#23663a', '#ffffff'], [/^freshmarket/i, '#2c8a3e', '#ffffff'], [/^społem|^spolem/i, '#1f4f8f', '#ffffff'], [/^groszek/i, '#2f8f3f', '#ffffff'], [/^abc$/i, '#d0222a', '#ffffff'],
  [/^mc ?donald/i, '#23452f', '#ffc62e', true], [/^kfc/i, '#c4122e', '#ffffff', true], [/^burger king/i, '#f4ead9', '#cf2a12', true], [/^pizza hut/i, '#c0142b', '#ffffff'], [/^subway/i, '#10713c', '#ffd022'],
  [/^starbucks/i, '#0f6243', '#ffffff'], [/^costa\b/i, '#671d35', '#ffffff'], [/^(da grasso|telepizza|domino)/i, '#c01f28', '#ffffff'], [/^north fish/i, '#155e9c', '#ffffff'], [/^(grycan|lody)/i, '#7a2030', '#fff3dc'],
  [/^rossmann/i, '#bd0a2e', '#ffffff'], [/^hebe/i, '#fafafa', '#d9127a'], [/^super.?pharm/i, '#fafafa', '#14499a'], [/^(natura|drogeri)/i, '#2f8f5a', '#ffffff'], [/^sephora/i, '#141414', '#ffffff'], [/^douglas/i, '#dff0ec', '#1c1c1c'],
  [/^pepco/i, '#123f8c', '#ffffff'], [/^dealz/i, '#58308a', '#ffffff'], [/^action/i, '#1160ad', '#ffffff', true], [/^(kik|tedi|t[eè]di)\b/i, '#d11a24', '#ffffff'], [/^tk maxx/i, '#c0142b', '#ffffff'],
  [/^ccc\b/i, '#ee7d10', '#ffffff'], [/^(reserved|house|cropp|mohito|sinsay|medicine|vistula|wólczanka|bytom|ochnik|gino rossi|wittchen)\b/i, '#141416', '#ffffff'], [/^h&m|^h & m/i, '#fafafa', '#c31422'], [/^(zara|mango|bershka|pull|stradivarius|massimo)/i, '#fafafa', '#141414'],
  [/^(nike|adidas|puma|new balance|eobuwie|deichmann|50 style|sizeer)/i, '#1a1c20', '#ffffff'], [/^decathlon/i, '#3444b4', '#ffffff', true], [/^(4f|martes)/i, '#1f2226', '#ffffff'], [/^smyk/i, '#e43a2a', '#ffffff'],
  [/^empik/i, '#17181a', '#ffffff'], [/^media ?markt/i, '#d8121b', '#ffffff', true], [/^media expert/i, '#ffe11a', '#15171a', true], [/^(rtv )?euro/i, '#d41f2a', '#ffffff'], [/^komputronik|^x-?kom/i, '#1b1e24', '#ffffff'],
  [/^ikea/i, '#0d57a0', '#ffd91a', true], [/^castorama/i, '#1056a4', '#ffd91a', true], [/^leroy merlin/i, '#5c9c2c', '#ffffff', true], [/^obi$/i, '#f07c12', '#ffffff', true], [/^jysk/i, '#17408c', '#ffffff', true], [/^(agata|black red white)/i, '#cf1f28', '#ffffff', true],
  [/^(orlen|pkn)/i, '#d6121e', '#ffffff', true], [/^bp\b/i, '#0f7a40', '#ffe21a', true], [/^shell/i, '#ffd51a', '#cc221c', true], [/^circle k/i, '#fafafa', '#cf2420', true], [/^(lotos|moya|amic)\b/i, '#17468c', '#ffffff', true],
  [/^pko/i, '#f8f9fb', '#123a78'], [/^santander/i, '#dd1218', '#ffffff'], [/^ing\b/i, '#f0640f', '#ffffff'], [/^(bank )?millennium/i, '#b5125c', '#ffffff'], [/^alior/i, '#6f1d3a', '#ffd9a0'], [/^(bank )?pekao/i, '#fafafa', '#c8161f'], [/^mbank/i, '#1b1b1d', '#ffffff'], [/^bnp/i, '#10794a', '#ffffff'], [/^credit agricole/i, '#0f7f78', '#ffffff'], [/^velobank/i, '#1d1d3a', '#ffffff'],
  [/^poczta polska/i, '#d3141e', '#ffe21a'], [/^play$/i, '#552a80', '#ffffff'], [/^orange$/i, '#f57f12', '#17171a'], [/^t-?mobile/i, '#d60e72', '#ffffff'], [/^plus$/i, '#2f7f36', '#ffffff'],
  [/^(apart|w\.? ?kruk|yes|pandora|swarovski)\b/i, '#17171c', '#f0e3c0'], [/^(ziko|gemini|dbam o zdrowie|apteka)/i, '#f5f8f5', '#157a3e'], [/^ruch|^kolporter|^inmedio|^relay/i, '#17508f', '#ffffff'],
];
const found = new Map<string, Brand | null>();
export function brandOf(name: string): Brand | null {
  let b = found.get(name);
  if (b === undefined) { const m = list.find(([r]) => r.test(name)); found.set(name, b = m ? { board: m[1], ink: m[2], big: m[3] } : null); }
  return b;
}
export const rgbOf = (hex: string) => parseInt(hex.slice(1), 16);
