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
// ISCC–NBS entries sometimes carry an alternate common name ("Brilliant Blue, Celestial Blue"): keep both.
const packIscc = arr => arr.map(c => {
  const [primary, ...alts] = c.name.split(",").map(x => titleCase(x.trim()));
  const row = [primary, c.hex.replace("#", "").toLowerCase()];
  if (alts.length) row.push(alts.join(", "));
  return row;
});
const data = {
  iscc: packIscc(lists.nbsIscc),        // ISCC–NBS centroids (CC0): [name, hex, alternate?]
  fun: pack(bestof),                    // color-name-list "best of" subset (MIT)
  xkcd: pack(lists.xkcd),               // xkcd color survey (CC0)
  ntc: pack(lists.ntc),                 // Name That Color (Chirag Mehta)
};
fs.writeFileSync(out, JSON.stringify(data));
console.log(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])), fs.statSync(out).size, "bytes");
