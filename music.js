/* One diatonic step = one line-to-space movement. C2 is step 0, C4 is 14. */
const Music = (() => {
  const naturals = [0,2,4,5,7,9,11];
  const families = ['Прима','Секунда','Терция','Кварта','Квинта','Секста','Септима','Октава'];
  const modifiers = {
    d: ['ум.', 'Уменьшенная'], m: ['м.', 'Малая'], M: ['б.', 'Большая'],
    P: ['ч.', 'Чистая'], A: ['ув.', 'Увеличенная']
  };
  const semitones = {
    A1:1, d2:0, m2:1, M2:2, A2:3, d3:2, m3:3, M3:4, A3:5,
    d4:4, P4:5, A4:6, d5:6, P5:7, A5:8, d6:7, m6:8, M6:9,
    A6:10, d7:9, m7:10, M7:11, A7:12, d8:11, P8:12, A8:13
  };
  const ids = Object.keys(semitones);
  function label(id, full = false) {
    const [short, long] = modifiers[id[0]];
    const family = families[+id[1]-1].toLowerCase();
    return full ? long + ' ' + family : short + ' ' + id[1];
  }
  function pitch(step, alter) {
    return 36 + Math.floor(step / 7) * 12 + naturals[(step % 7 + 7) % 7] + alter;
  }
  // Prefer simple spellings, keeping rare alterations available.
  function spellings(id) {
    const pairs = [];
    const leap = Number(id[1]) - 1;
    for (let step=0; step+leap<=35; step++) {
      for (let alter=-2; alter<=2; alter++) {
        const first = pitch(step, alter);
        const second = first + semitones[id];
        const change = second - pitch(step+leap, 0);
        if(first < 36 || second > 96 || Math.abs(change)>2) continue;
        const difficulty = Math.abs(alter) + Math.abs(change);
        if(difficulty > 2 || (leap === 0 && difficulty > 1)) continue;
        const weight = difficulty < 2 ? (difficulty === 0 ? 9 : 4)
          : Math.abs(alter)===2 || Math.abs(change)===2 ? .14 : 1;
        pairs.push({ weight, low:{step, alter, key:first}, high:{step:step+leap, alter:change, key:second} });
      }
    }
    return pairs;
  }
  const bank = Object.fromEntries(ids.map(id => [id, spellings(id)]));
  const choose = list => list[Math.floor(Math.random()*list.length)];
  const defaultIds = ['m2','M2','m3','M3','P4','A4','d5','P5','m6','M6','m7','M7','P8'];
  function defaults() {
    return { kind:'single', patterns:[], mode:'both', direction:'up', ids:[...defaultIds], low:36, high:96 };
  }
  function validPair(pair, settings) {
    return pair.low.key>=settings.low && pair.high.key<=settings.high;
  }
  function pairQuestion(settings, previous) {
    const id = choose(settings.ids);
    let options = bank[id].filter(p => validPair(p, settings));
    if (previous) {
      const fresh = options.filter(p => p.low.key!==previous.low.key || p.high.key!==previous.high.key);
      if(fresh.length) options = fresh;
    } else {
      const middle = options.filter(p=>p.low.step>=5 && p.high.step<=24 &&
        p.low.step<=17 && p.high.step>=12 && p.weight>=4);
      if(middle.length) options = middle;
    }
    if(!options.length) throw new RangeError('Нет доступных нот в выбранном диапазоне');
    let fraction = Math.random() * options.reduce((total,p)=>total+p.weight,0);
    const pair = options.find(p => (fraction -= p.weight) < 0) || options[options.length-1];
    return {id,notes:[pair.low,pair.high]};
  }

  const span = pattern => pattern.reduce((sum,id)=>sum+semitones[id],0);
  const validPattern = p => Array.isArray(p) && p.length>=2 && p.length<=4 && p.every(id=>ids.includes(id));
  // Build upwards from the bass. Preserve both the diatonic interval and the
  // sounding distance, including augmented unisons and diminished seconds.
  function build(pattern, root) {
    const offsets=[{step:0,key:root}];
    for(const id of pattern) {
      const prev=offsets.at(-1);
      offsets.push({step:prev.step+Number(id[1])-1, key:prev.key+semitones[id]});
    }
    let best, cost=Infinity;
    const approx=Math.round((root-36)*7/12);
    for(let start=Math.max(-3,approx-4);start<=approx+4;start++) {
      if(start+offsets.at(-1).step>38) continue;
      const notes=offsets.map(({step,key})=>({step:start+step,key,alter:key-pitch(start+step,0)}));
      const changes=notes.map(n=>Math.abs(n.alter));
      const mixed=notes.some(n=>n.alter<0) && notes.some(n=>n.alter>0);
      const penalty=100*Math.max(...changes)+changes.reduce((sum,a)=>sum+a*a,0)+.7*changes[0]+(mixed?1:0);
      if(penalty<cost) { best=notes; cost=penalty; }
    }
    return best;
  }
  function patternQuestion(settings, previous) {
    const width=settings.high-settings.low;
    const valid=settings.patterns.filter(p=>validPattern(p) && span(p)<=width);
    if(!valid.length) throw new RangeError('Схема выходит за пределы клавиатуры');
    const repeats=p=>previous?.pattern?.join()===p.join();
    // A pattern whose span fills the keyboard has only one possible root.
    const options=valid.filter(p=>!(repeats(p) && span(p)===width));
    const pattern=choose(options.length?options:valid);
    const roots=Array.from({length:width-span(pattern)+1},(_,i)=>settings.low+i);
    if(repeats(pattern) && roots.length>1 && roots.includes(previous.low.key))
      roots.splice(previous.low.key-settings.low,1);
    return {pattern,notes:build(pattern,choose(roots))};
  }
  function generate(settings, previous=null) {
    const task=settings.kind==='patterns' ? patternQuestion(settings,previous) : pairQuestion(settings,previous);
    const mode = settings.mode === 'both' ? choose(['harmonic','melodic']) : settings.mode;
    const desc = mode === 'melodic' && (settings.direction === 'both'
      ? Math.random()<.5 : settings.direction==='down');
    const duration=()=>choose([1,2,4]);
    const shared=task.pattern && mode==='harmonic' ? duration() : null;
    const notes=task.notes.map(n=>({...n,duration:shared || duration()}));
    return {...task,notes,mode,desc,low:notes[0],high:notes.at(-1)};
  }
  function ordered(q) {
    const notes=q.notes || [q.low,q.high];
    return q.desc ? [...notes].reverse() : notes;
  }
  function allowed(q, s) {
    const enabled=s.kind==='patterns'
      ? q.pattern && s.patterns.some(p=>p.join()===q.pattern.join())
      : !q.pattern && s.ids.includes(q.id);
    return !!enabled && validPair(q,s) && (s.mode==='both'||s.mode===q.mode) &&
      (q.mode==='harmonic'||s.direction==='both'||q.desc===(s.direction==='down'));
  }
  class Answer {
    constructor(question) {
      this.sequential=!!question.pattern;
      this.notes=[...new Set(ordered(question).map(n=>n.key))];
      this.matches = [];
    }
    press(key) {
      if(this.sequential && this.notes[this.matches.length]!==key) return 'miss';
      const i = this.notes.findIndex((expected,i) => expected===key && !this.matches.includes(i));
      if (i<0) return 'miss';
      this.matches.push(i);
      return this.matches.length === this.notes.length ? 'complete' : 'first';
    }
  }
  // Treat velocity-zero Note On as Note Off. Keep ports and channels independent.
  class MidiReader {
    constructor(onDown,onUp) {
      this.active = new Map();
      this.onDown = onDown;
      this.onUp = onUp;
    }
    read(data, source='midi') {
      const [status, key, velocity] = data;
      if(data.length < 3) return;
      const command = status & 240;
      const channel = status & 15;
      if (command===176 && [120,123].includes(key)) return this.release(source,channel);
      if (command!==128 && command!==144) return;
      const token = JSON.stringify([source,channel,key]);
      if (command===144 && velocity>0) {
        if(this.active.has(token)) return;
        const already = this.has(key);
        this.active.set(token,{source,channel,key});
        if(!already) this.onDown(key);
      } else if(this.active.delete(token) && !this.has(key)) this.onUp(key);
    }
    has(key) {
      return Array.from(this.active.values()).some(record=>record.key===key);
    }
    release(source,channel) {
      for(const [token, record] of this.active) {
        if(source!==undefined && source!==record.source) continue;
        if(channel!==undefined && record.channel!==channel) continue;
        this.active.delete(token);
        if(!this.has(record.key)) this.onUp(record.key);
      }
    }
  }
  class Inputs {
    constructor(reader,paused) {
      this.ports=new Map();
      this.reader=reader;
      this.paused=paused;
    }
    names() { return Array.from(this.ports.values(),p=>p.name||'MIDI'); }
    sync(inputs) {
      const connected=[...inputs.values()].filter(p=>p.state==='connected');
      for(const [id,p] of this.ports) {
        if(!connected.includes(p)){
          p.onmidimessage=null;this.reader.release(id);this.ports.delete(id);
        }
      }
      for(const p of connected) {
        if(this.ports.get(p.id)===p) continue;
        this.ports.set(p.id,p);
        p.onmidimessage=e=>{if(!this.paused())this.reader.read(e.data,p.id)};
      }
    }
  }
  return {ids, families, semitones, label, bank, defaults, span, validPattern, build, generate, ordered, allowed, pitch, Answer, MidiReader, Inputs};
})();
if (typeof module!=='undefined') module.exports = Music;
