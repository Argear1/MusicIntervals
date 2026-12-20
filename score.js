// Coordinates use staff spaces. Bravura follows SMuFL's 4 spaces per em.
const Score = (() => {
  const signs = {
    '-2':['\ue264',1.644], '-1':['\ue260',.904], '0':['\ue261',.672],
    '1':['\ue262',.996], '2':['\ue263',.988]
  };
  const heads = {1:['\ue0a2',1.688],2:['\ue0a3',1.18],4:['\ue0a4',1.18]};
  const line = (x,y,x2,y2,stroke=.074) =>
    `<path d="M${x},${y} L${x2},${y2}" stroke="currentColor" stroke-width="${stroke}"/>`;
  const char = (glyph,x,y,size=4) =>
    `<text x="${x}" y="${y}" font-family="Bravura" font-size="${size}" fill="currentColor">${glyph}</text>`;

  // C2 is step 0. Top lines are F5 and A3. Each staff owns its ledger lines.
  const staves = {treble:{top:0, topStep:24}, bass:{top:13, topStep:12}};
  const bottom = staves.bass.top+4;
  const maxLedgers = 3;
  function yOf(step, clef) {
    const {top,topStep}=staves[clef];
    return top+(topStep-step)/2;
  }
  function ledgerLines(step,clef) {
    const top=staves[clef].top;
    const y=yOf(step,clef);
    const lines=[];
    for(let i=top-1;i>=y;i--) lines.push(i);
    for(let i=top+5;i<=y;i++) lines.push(i);
    return lines;
  }
  function arrangements(q) {
    // When the top pitch would require a fourth ledger, use 8va over the pair.
    // The concert pitches in q.low and q.high are never transposed.
    const octave=ledgerLines(q.high.step,'treble').length>maxLedgers && q.high.step>staves.treble.topStep;
    const low=q.low.step-(octave?7:0), high=q.high.step-(octave?7:0);
    const choices=[];
    const fits=(step,clef)=>ledgerLines(step,clef).length<=maxLedgers;
    if(fits(low,'treble')&&fits(high,'treble'))
      choices.push({low:'treble',high:'treble',octave});
    if(!octave&&fits(low,'bass')&&fits(high,'bass'))
      choices.push({low:'bass',high:'bass',octave});
    if(!octave && low>=7 && high<=20 && fits(low,'bass') && fits(high,'treble'))
      choices.push({low:'bass',high:'treble',octave});
    return choices;
  }
  function place(q) {
    const choices=arrangements(q);
    if(!choices.length) throw new RangeError('Нет подходящего ключа для интервала');
    // Keep the assignment stable through resize, rotation, settings and playback.
    return {...q,layout:choices[Math.floor(Math.random()*choices.length)]};
  }
  function draw(q,narrow=false) {
    const layout=q.layout||arrangements(q)[0];
    const halfWidth=narrow?12:23;
    const start=-halfWidth+1.86, end=halfWidth-.18;
    let staff='', beams='', notes='', octaveSign='';
    for(const {top} of Object.values(staves)) {
      for(let j=top;j<=top+4;j++) staff+=line(start,j,end,j);
    }
    staff+=line(start,0,start,bottom,.11)+line(end,0,end,bottom,.11);
    staff+=char('\ue000',start-1.71,bottom,bottom*4/3.988);
    staff+=char('\ue050',start+.75,staves.treble.top+3)+char('\ue062',start+.75,staves.bass.top+1);

    const center=2.2;
    const harmonic=q.mode==='harmonic';
    const together=layout.low===layout.high;
    const unison=together && q.high.step===q.low.step;
    const adjacent=together && q.high.step-q.low.step===1;
    const gap=harmonic ? (unison?3.9:adjacent?1.56:0) : (q.desc?-1:1)*(narrow?5.3:6.7);
    const items=['low','high'].map((side,i)=>{
      const n=q[side], clef=layout[side];
      const step=n.step-(layout.octave?7:0);
      const [glyph,width]=heads[n.duration];
      const y=yOf(step,clef), x=center+(i===0?-gap:gap)/2;
      const up=harmonic && together && !unison ? i===1 : y>staves[clef].top+2;
      let accidental=n.alter?signs[n.alter]:null;
      if(unison && (harmonic || (q.desc?i===0:i===1))) accidental=signs[n.alter];
      return {x,y,glyph,width,up,accidental,stem:n.duration!==1,ledgers:ledgerLines(step,clef)};
    });
    const [lower,upper]=items;
    const ledgers=new Map();
    for(const n of items) {
      const left=n.x-n.width/2, right=n.x+n.width/2;
      for(const y of n.ledgers) {
        if(!ledgers.has(y)) ledgers.set(y,[]);
        ledgers.get(y).push([left-.33,right+.33]);
      }
      if(n.stem){
        const stemX=n.up?right-.058:left+.058;
        const sign=n.up?-1:1;
        notes+=line(stemX,n.y+sign*.17,stemX,n.y+sign*3.48,.117);
      }
      if(n.accidental) {
        const [glyph,w]=n.accidental;
        let edge=left;
        if(harmonic && together && !unison){
          edge=Math.min(lower.x-lower.width/2,upper.x-upper.width/2);
          if(n===lower && upper.accidental && lower.y-upper.y<3.1)
            edge-=upper.accidental[1]+.28;
        }
        notes+=char(glyph,edge-.5-w,n.y);
      }
      notes+=char(n.glyph,left,n.y);
    }
    for(const [y,segments] of ledgers) {
      if(segments.length===2 && harmonic && together && !unison)
        beams+=line(Math.min(...segments.map(s=>s[0])),y,Math.max(...segments.map(s=>s[1])),y,.125);
      else for(const [a,b] of segments) beams+=line(a,y,b,y,.125);
    }
    // Reserve room only for marks beyond the two outer edges.
    let top=Math.min(-2.2,...items.map(n=>n.y-(n.stem&&n.up?3.95:n.accidental?2.16:.92)));
    const base=Math.max(bottom+2.2,...items.map(n=>n.y+(n.stem&&!n.up?3.95:n.accidental?1.8:.92)));
    if(layout.octave) {
      const a=Math.min(lower.x,upper.x)-2.65,b=Math.max(lower.x,upper.x)+1.55;
      const y=top-.35;
      octaveSign=char('\ue511',a,y,3.55)
        +`<path d="M${a+3.36},${y-1.29} H${b}" stroke="currentColor" stroke-width=".095" stroke-dasharray=".46 .26"/>`
        +line(b,y-1.29,b,y-.49,.095);
      top=y-1.95;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-halfWidth} ${top} ${halfWidth*2} ${base-top}" aria-hidden="true" focusable="false"><g class="staves">${staff}</g><g class="notation"><g class="ledgers">${beams}</g>${notes}${octaveSign}</g></svg>`;
  }
  return {draw,place,arrangements,yOf,ledgerLines};
})();
if(typeof module!=='undefined') module.exports=Score;
