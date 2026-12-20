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
    const notes=q.notes||[q.low,q.high];
    const octave=q.high.step>31;
    const choices=[];
    // Split only between notes. The octave line applies to treble alone.
    for(const split of [0,notes.length,...notes.slice(1).map((_,i)=>i+1)]) {
      if(split>0 && split<notes.length && !q.pattern && (q.low.step<7||q.high.step>20)) continue;
      const clefs=notes.map((_,i)=>i<split?'bass':'treble');
      if(notes.every((n,i)=>ledgerLines(n.step-(octave&&clefs[i]==='treble'?7:0),clefs[i]).length<=maxLedgers))
        choices.push({low:clefs[0],high:clefs.at(-1),clefs,octave});
    }
    return choices;
  }
  function place(q) {
    const choices=arrangements(q);
    if(!choices.length) throw new RangeError('Нет подходящего ключа для задания');
    return {...q,layout:choices[Math.floor(Math.random()*choices.length)]};
  }
  // The coordinate system and the staff nodes are independent of the notes.
  const halfWidth=narrow=>narrow?15:27;
  function frame(narrow,content) {
    const w=halfWidth(narrow);
    const start=-w+1.86, end=w-.18;
    let staff='';
    for(const {top} of Object.values(staves)) {
      for(let j=top;j<=top+4;j++) staff+=line(start,j,end,j);
    }
    staff+=line(start,0,start,bottom,.11)+line(end,0,end,bottom,.11);
    staff+=char('\ue000',start-1.71,bottom,bottom*4/3.988);
    staff+=char('\ue050',start+.75,staves.treble.top+3)+char('\ue062',start+.75,staves.bass.top+1);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-w} -7.2 ${w*2} 29" aria-hidden="true" focusable="false"><g class="staves">${staff}</g><g class="notation">${content}</g></svg>`;
  }
  function accidental(alter) {
    if(signs[alter]) return signs[alter];
    const sign=Math.sign(alter);
    const [glyph,width]=signs[sign*2], [suffix,extra]=accidental(alter-sign*2);
    return [glyph+suffix,width+extra];
  }
  function notation(q,narrow) {
    const layout=q.layout||arrangements(q)[0];
    const harmonic=q.mode==='harmonic', center=2.6;
    const source=q.notes||[q.low,q.high];
    const gap=Math.min(narrow?5.3:6.7,(narrow?18.8:32)/(source.length-1));
    const items=source.map((n,i)=>{
      const clef=layout.clefs[i];
      const step=n.step-(layout.octave&&clef==='treble'?7:0);
      const [glyph,width]=heads[n.duration];
      const y=yOf(step,clef);
      const x=center+(harmonic?0:(q.desc?-1:1)*gap*(i-(source.length-1)/2));
      const repeated=source.some((other,j)=>i!==j && other.step===n.step && clef===layout.clefs[j]
        && (harmonic || (q.desc?i<j:i>j)));
      return {x,y,glyph,width,clef,up:y>staves[clef].top+2,
        sign:n.alter||repeated?accidental(n.alter):null,stem:n.duration!==1,ledgers:ledgerLines(step,clef)};
    });

    let beams='', notes='', octaveSign='';
    const ledgers=new Map();
    const left=n=>n.x-n.width/2, right=n=>n.x+n.width/2;
    const stem=(x,y,end)=>line(x,y,x,Math.max(layout.octave ? -4.95 : -6.9,Math.min(21.55,end)),.117);
    // Stagger seconds, share chord stems, and keep each spelling of a
    // chromatic unison readable by starting a new group at that position.
    const groups=[];
    for(const n of items) {
      if(!harmonic || !groups.length || groups.at(-1).at(-1).y===n.y) groups.push([]);
      groups.at(-1).push(n);
    }
    for(const group of groups) {
      for(const clef of ['treble','bass']) {
        const part=group.filter(n=>n.clef===clef);
        if(part.length<2)continue;
        const lo=part[0],hi=part.at(-1);
        if(!q.pattern) {
          lo.up=false;hi.up=true;
          if(lo.y-hi.y===.5) { lo.x-=.78;hi.x+=.78; }
          continue;
        }
        const up=(lo.y+hi.y)/2>staves[clef].top+2;
        const dir=up?1:-1;
        const stack=up?part:[...part].reverse();
        const anchor=lo.x;
        for(let i=1;i<stack.length;i++){
          const prev=stack[i-1],n=stack[i];
          if(Math.abs(prev.y-n.y)===.5 && prev.x===anchor) n.x+=dir*(n.width-(n.stem ? .117 : .1));
        }
        if(lo.stem) {
          lo.shared={x:anchor+dir*(lo.width/2-.058),y:stack[0].y-dir*.17,end:stack.at(-1).y-dir*3.48};
          part.forEach(n=>n.stem=false);
        }
      }
      // Allocate a fresh accidental column only where the signs overlap.
      const assigned=[];
      for(const n of [...group].sort((a,b)=>a.y-b.y)) {
        if(!n.sign)continue;
        const width=n.sign[1];
        let edge=Math.min(...group.filter(o=>Math.abs(o.y-n.y)<2.6).map(left))-.52;
        for(const other of assigned) if(Math.abs(other.y-n.y)<3.15)edge=Math.min(edge,other.x-.25);
        assigned.push({x:edge-width,y:n.y});
        n.signX=edge-width;
      }
    }
    // Separate blocks of chromatic unisons by their actual ink extents.
    if(harmonic && groups.length>1) {
      let edge=0;
      const shifts=groups.map(group=>{
        const start=Math.min(...group.map(n=>n.signX??left(n)-.33));
        const end=Math.max(...group.map(right))+.33;
        const shift=edge-start;
        edge=shift+end+.48;
        return shift;
      });
      groups.forEach((group,i)=>{
        const shift=center+shifts[i]-(edge-.48)/2;
        for(const n of group) {
          n.x+=shift;
          if(n.sign)n.signX+=shift;
          if(n.shared)n.shared.x+=shift;
        }
      });
    }
    for(const n of items) {
      if(n.sign)notes+=char(n.sign[0],n.signX,n.y);
      if(n.shared)notes+=stem(n.shared.x,n.shared.y,n.shared.end);
      for(const y of n.ledgers) {
        if(!ledgers.has(y)) ledgers.set(y,[]);
        ledgers.get(y).push([left(n)-.33,right(n)+.33]);
      }
      if(n.stem){
        const x=n.up?right(n)-.058:left(n)+.058, sign=n.up?-1:1;
        notes+=stem(x,n.y+sign*.17,n.y+sign*3.48);
      }
      notes+=char(n.glyph,left(n),n.y);
    }
    for(const [y,segments] of ledgers) {
      segments.sort((a,b)=>a[0]-b[0]);
      let [a,b]=segments[0];
      for(const [x,end] of segments.slice(1)) {
        if(x>b+.15) { beams+=line(a,y,b,y,.125); a=x; }
        b=Math.max(b,end);
      }
      beams+=line(a,y,b,y,.125);
    }
    if(layout.octave) {
      const xs=items.filter(n=>n.clef==='treble').map(n=>n.x);
      const a=Math.min(...xs)-2.65,b=Math.max(...xs)+1.55,y=-5.25;
      octaveSign=char('\ue511',a,y,3.55)
        +`<path d="M${a+3.36},${y-1.29} H${b}" stroke="currentColor" stroke-width=".095" stroke-dasharray=".46 .26"/>`
        +line(b,y-1.29,b,y-.49,.095);
    }
    return '<g class="ledgers">'+beams+'</g>'+notes+octaveSign;
  }
  const draw=(q,narrow=false)=>frame(narrow,notation(q,narrow));
  function render(container,q,narrow) {
    const layer=container.querySelector('.notation');
    if(!layer || container.dataset.narrow!==String(narrow)) {
      container.innerHTML=draw(q,narrow);
      container.dataset.narrow=String(narrow);
    } else layer.innerHTML=notation(q,narrow);
  }
  return {draw,render,place,arrangements,yOf,ledgerLines};
})();
if(typeof module!=='undefined') module.exports=Score;
