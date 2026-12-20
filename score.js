// Coordinates are measured in staff spaces. Bravura follows SMuFL's 4 spaces/em.
const Score = (() => {
  const signs = {
    '-2':['\ue264',1.644], '-1':['\ue260',.904], '0':['\ue261',.672],
    '1':['\ue262',.996], '2':['\ue263',.988]
  };
  const heads = {1:['\ue0a2',1.688],2:['\ue0a3',1.18],4:['\ue0a4',1.18]};
  const line = (x,y,x2,y2,stroke=.064) =>
    `<path d="M${x},${y} L${x2},${y2}" stroke="currentColor" stroke-width="${stroke}"/>`;
  const char = (glyph,x,y,size=4) =>
    `<text x="${x}" y="${y}" font-family="Bravura" font-size="${size}" fill="currentColor">${glyph}</text>`;
  function yOf(step) { return (14-step)/2; }
  function draw(q, narrow=false) {
    const halfWidth = narrow ? 12 : 18;
    const start = -halfWidth+1.35;
    const end = halfWidth-.15;
    let staff = '', beams = '', notes = '';
    for (const sign of [-1,1]) {
      for(let pos=1;pos<=5;pos++) staff += line(start,sign*pos,end,sign*pos);
    }
    staff += line(start,-5,start,5,.095) + line(end,-5,end,5,.095);
    staff += char('\ue000',start-1.11,5,10.03);
    staff += char('\ue050',start+.68,-2) + char('\ue062',start+.67,2);
    const center=2.15;
    const harmonic = q.mode==='harmonic';
    const unison = q.high.step===q.low.step;
    const close = q.high.step-q.low.step<=1;
    const gap = harmonic ? (unison ? 3.55 : close ? 1.52 : 0) : (q.desc ? -1 : 1)*(narrow ? 5.3 : 6.3);
    const items = [q.low,q.high].map((n,i) => {
      const [glyph,width] = heads[n.duration];
      const y = yOf(n.step);
      const x = center+(i===0 ? -gap : gap)/2;
      const up = harmonic && !unison ? i===1 : y===0 || (y<0 ? y>-3 : y>3);
      let accidental = n.alter ? signs[n.alter] : null;
      if(unison && (harmonic || (q.desc?i===0:i===1))) accidental = signs[n.alter];
      return {x,y,glyph,width,up,accidental, stem:n.duration!==1};
    });
    const [lower,upper] = items;
    // Shift the whole pair for large numbers of ledger lines, keeping both clefs fixed relative to C4.
    const minY = Math.min(-6.48,...items.map(n=>n.y-(n.stem&&n.up?3.6:n.accidental?1.85:.55)));
    const maxY = Math.max(5.15,...items.map(n=>n.y+(n.stem&&!n.up?3.6:n.accidental?1.48:.55)));
    const offset = Math.min(0,minY+7) + Math.max(0,maxY-7);
    const shift = Math.max(maxY-7,Math.min(minY+7,offset*.62));
    const height = Math.max(14.4,maxY-minY+.6);
    const top = height>14.4 ? minY-.3 : shift-height/2;
    const ledgers = new Map();
    for (const n of items) {
      let left = n.x-n.width/2;
      let right = n.x+n.width/2;
      function ledger(y){
        if(!ledgers.has(y)) ledgers.set(y, []);
        ledgers.get(y).push([left-.33,right+.33]);
      }
      if (n.y===0) ledger(0);
      for(let j=6; j<=Math.abs(n.y); j++) ledger(Math.sign(n.y)*j);
      if (n.stem) {
        const stemX = n.up ? right-.058 : left+.058;
        const sign = n.up ? -1 : 1;
        notes += line(stemX,n.y+sign*.17,stemX,n.y+sign*3.48,.117);
      }
      if (n.accidental) {
        const [glyph,w] = n.accidental;
        let edge = left;
        if(harmonic && !unison) {
          edge = Math.min(lower.x-lower.width/2,upper.x-upper.width/2);
          if(n===lower && upper.accidental && lower.y-upper.y<3.1)
            edge -= upper.accidental[1]+.28;
        }
        notes += char(glyph,edge-.47-w,n.y);
      }
      notes += char(n.glyph,left,n.y);
    }
    for (const [y,segments] of ledgers) {
      if(segments.length===2 && harmonic && !unison) {
        beams += line(Math.min(...segments.map(s=>s[0])),y,Math.max(...segments.map(s=>s[1])),y,.115);
      } else for(const [a,b] of segments) beams += line(a,y,b,y,.115);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-halfWidth} ${top} ${halfWidth*2} ${height}" aria-hidden="true" focusable="false"><g class="staves">${staff}</g><g class="notation">${beams}${notes}</g></svg>`;
  }
  return {draw, yOf};
})();
if (typeof module!=='undefined') module.exports=Score;
