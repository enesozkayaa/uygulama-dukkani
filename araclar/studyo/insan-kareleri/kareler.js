// Namaz kareleri: önce duruşlar (net), sonra aralarındaki geçişler (hareket bulanıklığıyla). Yazdırınca: duruş|bulanıklık
const ARA = { 'D>E': 9, 'E>K': 11, 'K>R': 17, 'R>D': 17, 'D>M': 10, 'M>Q': 8, 'Q>N': 8, 'N>S': 8, 'S>Y': 8, 'Y>O': 9, 'O>SA': 8, 'O>SO': 8, 'O>Q': 12, 'M>K': 10 };
const dugum = 'K R D E M Q N S Y O SA SO'.split(' '), l = dugum.map(d => ({ d, b: 0 }));
for (const k in ARA) for (let i = 1; i <= ARA[k]; i++) l.push({ d: k + ':' + (i / (ARA[k] + 1)).toFixed(4), b: +(1 / (ARA[k] + 1)).toFixed(4) });
module.exports = { ARA, dugum, l, HIZ: 23, DON: 72 };   // HIZ: saniyede kare; DON: dönen kişinin kare sayısı
if (require.main === module) console.log(l.map(x => x.d + '|' + x.b).join(' '));
