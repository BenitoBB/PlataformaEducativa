// Coloca los indicadores dentro del polígono principal de cada entidad.
const fs = require('node:fs');
const states = JSON.parse(fs.readFileSync('app/mexico-estados.json', 'utf8'));
function area(r) { return Math.abs(r.reduce((sum, p, i) => { const q = r[(i + 1) % r.length]; return sum + p[0]*q[1]-q[0]*p[1]; }, 0)); }
function distance(x,y,r) {
  let inside = false, min = Infinity;
  for (let i=0,j=r.length-1;i<r.length;j=i++) {
    const [ax,ay]=r[j], [bx,by]=r[i], dx=bx-ax, dy=by-ay;
    if ((ay>y)!==(by>y) && x < dx*(y-ay)/dy+ax) inside=!inside;
    const t=dx||dy ? Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy))) : 0;
    min=Math.min(min,(x-ax-t*dx)**2+(y-ay-t*dy)**2);
  }
  return (inside ? 1 : -1)*Math.sqrt(min);
}
const points = {};
for (const state of states) {
  const rings = state.path.split('Z').filter(Boolean).map(s => [...s.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m=>[+m[1],+m[2]]));
  const ring=rings.sort((a,b)=>area(b)-area(a))[0];
  let x0=Math.min(...ring.map(p=>p[0])), x1=Math.max(...ring.map(p=>p[0]));
  let y0=Math.min(...ring.map(p=>p[1])), y1=Math.max(...ring.map(p=>p[1]));
  let best=[(x0+x1)/2,(y0+y1)/2,-Infinity];
  for(let pass=0;pass<4;pass++) {
    const step=Math.max(x1-x0,y1-y0)/35;
    for(let x=x0;x<=x1;x+=step) for(let y=y0;y<=y1;y+=step) {
      const d=distance(x,y,ring); if(d>best[2]) best=[x,y,d];
    }
    x0=best[0]-step; x1=best[0]+step; y0=best[1]-step; y1=best[1]+step;
  }
  points[state.id]=[+best[0].toFixed(1),+best[1].toFixed(1)];
}
fs.writeFileSync('app/centros-estados.json',JSON.stringify(points));
