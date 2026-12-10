'use strict';
// ================= Weiche Bodenübergänge (App) =================
// Statt harter Kachelkanten franst der "stärkere" Boden pixelig in den Nachbarn aus.
const EDGE_PRI = new Map([
  [G.WATER, 0], [G.BOG, 1], [G.LAVA, 1], [G.SWAMP, 2], [G.SAND, 3], [G.DSAND, 3], [G.ASH, 3],
  [G.DIRT, 4], [G.RUIN, 4], [G.PATH, 5], [G.GRASS, 6], [G.FLOWERS, 6], [G.DGRASS, 7],
  [G.ICE, 1], [G.CRACK, 2], [G.CRYS, 4], [G.SNOW, 6], [G.JUNGLE, 7],
]);
const EDGE_GROUP = g => g === G.FLOWERS ? G.GRASS : g;
// edgeSp[g][dir]: dir 0 = Nachbar oben, 1 = rechts, 2 = unten, 3 = links
const edgeSp = [];
for (const [g] of EDGE_PRI) {
  edgeSp[g] = [0, 1, 2, 3].map(dir => mk(TS, TS, c => {
    c.drawImage(atlas, (g === G.FLOWERS ? 1 : 0) * TS, (g === G.FLOWERS ? G.GRASS : g) * TS, TS, TS, 0, 0, TS, TS);
    const im = c.getImageData(0, 0, TS, TS), d = im.data;
    for (let by = 0; by < TS; by += 2) for (let bx = 0; bx < TS; bx += 2) {
      const along = dir === 0 || dir === 2 ? bx : by;
      const depth = dir === 0 ? by : dir === 2 ? TS - 2 - by : dir === 3 ? bx : TS - 2 - bx;
      const lim = 3 + 5 * noise(along, g * 7 + dir, 6, 91) + 3 * hash(along * 13 + g * 101 + dir * 7);
      const keep = depth < lim;
      for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) {
        const k = ((by + yy) * TS + bx + xx) * 4;
        d[k + 3] = keep ? (depth < lim - 2 ? 255 : 200) : 0;
      }
    }
    c.putImageData(im, 0, 0);
  }));
}
function drawEdges(x, y, g, X, Y, sz) {
  const p = EDGE_PRI.get(g); if (p == null) return;
  const gg = EDGE_GROUP(g);
  for (let dir = 0; dir < 4; dir++) {
    const nx = x + (dir === 1 ? 1 : dir === 3 ? -1 : 0), ny = y + (dir === 2 ? 1 : dir === 0 ? -1 : 0);
    if (!inB(nx, ny)) continue;
    const n = GR[idx(nx, ny)], pn = EDGE_PRI.get(n);
    if (pn == null || pn <= p || EDGE_GROUP(n) === gg) continue;
    ctx.drawImage(edgeSp[n][dir], X, Y, sz, sz);
  }
}
