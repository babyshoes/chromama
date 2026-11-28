// Builds prototypes/names.json from the npm packages `color-name-list` and `color-name-lists`.
// Usage: node scripts/build-names.js <dir containing node_modules> <output path>
const path = require("path");
const fs = require("fs");
const [root, out] = process.argv.slice(2);
const req = p => require(path.resolve(root, "node_modules", p));
const lists = req("color-name-lists/dist/colorlists.json").lists;
const bestof = req("color-name-list/dist/colornames.bestof.json");
const titleCase = s => s.replace(/\b\w/g, c => c.toUpperCase());
const pack = (arr, fix = x => x) => arr.map(c => [fix(c.name), c.hex.replace("#", "").toLowerCase()]);
const data = {
  iscc: pack(lists.nbsIscc, n => titleCase(n.split(",")[0].trim())), // ISCC–NBS centroids (CC0); keep the primary name only
  fun: pack(bestof),                    // color-name-list "best of" subset (MIT)
  xkcd: pack(lists.xkcd),               // xkcd color survey (CC0)
  ntc: pack(lists.ntc),                 // Name That Color (Chirag Mehta)
};
fs.writeFileSync(out, JSON.stringify(data));
console.log(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])), fs.statSync(out).size, "bytes");
