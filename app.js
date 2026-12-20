(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const drawer=$('drawer'), prefs=$('prefs'), connection=$('connection'), piano=$('piano');
  const storageKey='piano.intervals.v1';
  const mobile = matchMedia('(max-width:700px)');
  const keys=new Map(), highlights=new WeakMap(), pointers=new Map();
  let settings = readPreferences(), question, answer, flashTimer, tempoTimer, prompt = null;
  let midiAccess, requesting=false, midiStatus='idle';
  const paused = () => drawer.open || connection.open;
  const reader = new Music.MidiReader(key=>press(key,true),key=>release(key,true));
  const ports = new Music.Inputs(reader,()=>paused()||document.hidden);
  function readPreferences() {
    try {
      const o=JSON.parse(localStorage.getItem(storageKey));
      if(o && ['melodic','harmonic','both'].includes(o.mode) &&
         ['up','down','both'].includes(o.direction) && Array.isArray(o.ids) &&
         o.ids.length && o.ids.every(id=>Music.ids.includes(id)) &&
         Number.isInteger(o.low) && Number.isInteger(o.high) && !(o.low%12||o.high%12) &&
         o.low>=36 && o.high<=96 && o.high-o.low>=24) return o;
    } catch {}
    return Music.defaults();
  }

  // A struck-string tone with faster decay for upper partials. No sound files or network required.
  let context;
  const voices=new Set();
  function tone(key,delay=0,duration=1.25,volume=1) {
    try{
      const Context = window.AudioContext || window.webkitAudioContext;
      if(!Context) return;
      if(!context) context=new Context();
      if(context.state==='suspended') context.resume().catch(()=>{});
      const t=context.currentTime+delay, f=440*2**((key-69)/12);
      const master=context.createGain();
      master.connect(context.destination);
      master.gain.setValueAtTime(.175*volume*Math.min(1.2,(400/f)**.22),t);
      master.gain.setTargetAtTime(0,t+duration,.075);
      const finish=t+duration+.6;
      const voice={master,oscs:[]};
      voices.add(voice);
      const partials=[1,.52,.245,.14,.088,.045,.02];
      for(let i=0;i<partials.length;i++){
        const hz=f*(i+1)*Math.sqrt(1+.00017*i*i);
        if(hz>context.sampleRate*.45) break;
        const osc=context.createOscillator(), gain=context.createGain();
        osc.type='sine';osc.frequency.value=hz;
        const peak=partials[i];
        gain.gain.setValueAtTime(0,t);
        gain.gain.linearRampToValueAtTime(peak,t+.004);
        gain.gain.exponentialRampToValueAtTime(peak*.62,t+.06);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.06+Math.max(.15,5.8/(1+i*.7)*Math.pow(420/f,.34)));
        osc.connect(gain);gain.connect(master);
        osc.start(t);osc.stop(finish);voice.oscs.push(osc);
      }
      voice.oscs[0].onended=()=>{voices.delete(voice);master.disconnect()};
    }catch{message('Звук недоступен в этом браузере','warn')}
  }
  function stopPreview() {
    clearTimeout(tempoTimer);
    $('hear').classList.remove('playing');
    for(const v of voices) {
      if(!v.preview) continue;
      const t=context.currentTime;
      v.master.gain.cancelScheduledValues(t);
      v.master.gain.setTargetAtTime(0,t,.02);
      v.oscs.forEach(o=>o.stop(t+.075));
    }
  }
  $('hear').onclick=()=>{
    stopPreview();
    const [a,b]=Music.ordered(question);
    const gap=question.mode==='harmonic'?0:.55;
    const existing=new Set(voices);
    tone(a.key,0,gap || 1,.83);
    if(gap||b.key!==a.key) tone(b.key,gap,1,.83);
    for(const v of voices) if(!existing.has(v)) v.preview=true;
    $('hear').classList.add('playing');
    tempoTimer=setTimeout(()=>$('hear').classList.remove('playing'),(gap+1)*1000);
  };
  function makeKeys() {
    let whiteIndex=0;
    for(let n=36;n<=96;n++) {
      const black=[1,3,6,8,10].includes(n%12);
      const name=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]+(Math.floor(n/12)-1);
      const el=document.createElement('button');
      el.className='key '+(black?'black':'white');
      el.type='button';
      el.setAttribute('aria-label',name);
      el.dataset.note=n;
      el.tabIndex=n===60?0:-1;
      const bias=({1:-.085,3:.085,6:-.105,10:.105})[n%12]||0;
      el.style.left=(100*(whiteIndex+bias)/36)+'%';
      if(!black) whiteIndex++;
      if(n%12===0) el.innerHTML='<span>'+name+'</span>';
      el.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();
        let k=e.key==='Home'?settings.low:e.key==='End'?settings.high:n+(e.key==='ArrowRight'?1:-1);
        if(k<settings.low||k>settings.high)return;
        el.tabIndex=-1;keys.get(k).tabIndex=0;keys.get(k).focus();
      });
      // Accessible activation through Enter/Space or assistive technology.
      el.onclick=e=>{
        if(e.detail!==0||paused()) return;
        press(n);setTimeout(()=>release(n),140);
      };
      piano.appendChild(el);keys.set(n,el);
    }
  }
  const pointerOn = key=>[...pointers.values()].some(p=>p.played&&p.key===key);
  piano.addEventListener('pointerdown',e=>{
    if(paused()||e.button!==0) return;
    const el=e.target.closest('.key');
    if(!el||el.disabled)return;
    const key=Number(el.dataset.note);
    const tap=e.pointerType==='touch' && piano.scrollWidth>piano.parentElement.clientWidth;
    const p={key,x:e.clientX,y:e.clientY,played:!tap};
    pointers.set(e.pointerId,p);
    el.setPointerCapture(e.pointerId);
    if(!tap) press(key);
    else if(!context && window.AudioContext) {
      try { context=new AudioContext(); } catch {}
    }
  });
  function endPointer(e) {
    const p=pointers.get(e.pointerId);
    if(!p) return;
    pointers.delete(e.pointerId);
    if(p.played) release(p.key);
    else if(e.type==='pointerup' && Math.hypot(e.clientX-p.x,e.clientY-p.y)<14) {
      press(p.key);setTimeout(()=>release(p.key),115);
    }
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture']) piano.addEventListener(event,endPointer);
  piano.addEventListener('contextmenu',e=>e.preventDefault());
  function restKeys(){
    pointers.clear();reader.release();
    for(const el of keys.values()) el.classList.remove('pressed');
  }
  window.addEventListener('blur',restKeys);
  function paintKeyboard() {
    const focused=[...keys.values()].find(k=>k.tabIndex===0);
    for (const [k,el] of keys) {
      el.disabled=k<settings.low || k>settings.high;
      el.classList.toggle('outside',el.disabled);
      el.classList.remove('correct','wrong','success');
      clearTimeout(highlights.get(el));
    }
    if(focused?.disabled){focused.tabIndex=-1;keys.get(settings.low).tabIndex=0}
  }
  function followRange() {
    const box=piano.parentElement;
    if(box.scrollWidth<=box.clientWidth+1)return;
    const midpoint=(keys.get(question.low.key).offsetLeft+keys.get(question.high.key).offsetLeft)/2;
    const octave=piano.offsetWidth*7/36;
    box.scrollLeft=Math.round(midpoint/octave)*octave-box.clientWidth/2+12;
  }
  function renderScore() {
    $('score').innerHTML=Score.draw(question,mobile.matches);
    const chord=question.mode==='harmonic';
    $('mode-icon').setAttribute('href',chord?'#chord':'#tune');
    $('mode-name').textContent=chord?'Гармонический':'Мелодический';
    followRange();
  }
  window.addEventListener('resize',()=>{if(question)renderScore()});
  function nextQuestion() {
    stopPreview();question=Score.place(Music.generate(settings,question));
    answer=new Music.Answer(question);
    paintKeyboard();renderScore();message();
  }
  $('next').onclick=nextQuestion;
  function message(msg, kind='',ms=1450){
    clearTimeout(flashTimer);
    prompt=msg?{msg,kind}:null;
    if(prompt)flashTimer=setTimeout(()=>message(),ms);
    refreshHint();
  }
  function refreshHint(){
    let msg=prompt?.msg, kind=prompt?.kind||'';
    const one=answer.notes.length===1;
    if(!msg && answer.matches.length) {
      msg='Первая нота верна. Сыграйте вторую';kind='hit';
    }
    if(!msg && question.layout.octave)
      msg=one?'8va · Нажмите одну клавишу на октаву выше записи':'8va · Сыграйте обе ноты на октаву выше записи';
    if(!msg && one) msg='Обе ноты звучат одинаково. Нажмите одну клавишу';
    if(!msg && ['denied','missing','unsupported','insecure','error'].includes(midiStatus))
      msg=states[midiStatus][2];
    if(!msg) msg=midiStatus==='ready'?'Сыграйте обе ноты в любом порядке':'Сыграйте обе ноты на экране или подключите MIDI-клавиатуру';
    $('hint').textContent=msg;
    $('hint-icon').setAttribute('href',kind==='hit'?'#check':kind==='warn'?'#x':'#keyboard');
    $('hint').parentElement.className='hint '+kind;
  }
  function highlight(el,cls,duration) {
    clearTimeout(highlights.get(el));
    el.classList.remove('wrong','success');el.classList.add(cls);
    highlights.set(el,setTimeout(()=>el.classList.remove(cls),duration));
  }
  function press(key,physical=false){
    if(paused() || document.hidden)return;
    if(key<settings.low || key>settings.high) {
      if(physical)message('Эта клавиша вне выбранного диапазона','warn');
      return;
    }
    const el=keys.get(key);
    el.classList.add('pressed');
    // Avoid doubling the sound of a connected digital piano.
    if(!physical) tone(key);
    if(answer.matches.some(i=>answer.notes[i]===key)) return;
    const result=answer.press(key);
    if(result==='first'){
      el.classList.remove('success','wrong');el.classList.add('correct');
      message();
    }else if(result==='complete'){
      const played=answer.notes;
      nextQuestion();
      played.forEach(k=>highlight(keys.get(k),'success',420));
      message('Верно! Сыграйте следующий интервал','hit',1200);
    }else{
      highlight(el,'wrong',350);
      message(answer.matches.length?'Первая нота верна. Попробуйте ещё раз':'Попробуйте ещё раз','warn',950);
    }
  }
  function release(key){
    if(!reader.has(key)&&!pointerOn(key))keys.get(key)?.classList.remove('pressed');
  }

  function setupPreferences() {
    const grid=$('matrix');
    for(const [i,family] of Music.families.entries()) {
      const row=i+1;
      grid.insertAdjacentHTML('beforeend','<span class="family" style="grid-area:'+row+'/1">'+family+'</span>');
      for(const id of Music.ids.filter(id=>Number(id[1])===row)) {
        const col={d:2,m:3,M:4,P:4,A:5}[id[0]];
        const name=Music.label(id,true);
        grid.insertAdjacentHTML('beforeend',`<label class="choice" style="grid-area:${row}/${col}" title="${name}"><input type="checkbox" name="interval" value="${id}" aria-label="${name}"><span>${Music.label(id)}</span></label>`);
      }
    }
    for(let i=2;i<=7;i++) {
      if(i<=5) prefs.elements.low.add(new Option('C'+i,12*(i+1)));
      if(i>=4) prefs.elements.high.add(new Option('C'+i,12*(i+1)));
    }
  }
  function showPreferences(s){
    for(const name of ['mode','direction','low','high'])prefs.elements[name].value=s[name];
    for(const item of prefs.elements.interval)item.checked=s.ids.includes(item.value);
    updateControls();
  }
  function selected(){
    const e=prefs.elements;
    return {mode:e.mode.value,direction:e.direction.value,
      ids:[...e.interval].filter(item=>item.checked).map(item=>item.value),
      low:+e.low.value,high:+e.high.value};
  }
  function updateControls(event){
    const e=prefs.elements;
    if(+e.high.value-Number(e.low.value)<24){
      if(event?.target===e.high)e.low.value=+e.high.value-24;
      else e.high.value=Number(e.low.value)+24;
    }
    const s=selected();
    $('directions').disabled=s.mode==='harmonic';
    $('count').textContent=s.ids.length+' из '+Music.ids.length;
    $('apply').disabled=!s.ids.length;
    $('type-info').classList.toggle('error',!s.ids.length);
    $('type-info').textContent=!s.ids.length?'Выберите хотя бы один интервал.':
      s.ids.includes('d2')?'Для уменьшённой секунды достаточно одного нажатия.':'';
  }
  function openPanel(element){
    stopPreview();restKeys();element.showModal();
  }
  $('settings').onclick=()=>{
    showPreferences(settings);openPanel(drawer);
    prefs.querySelector('.panel-body').scrollTop=0;
  };
  $('close').onclick=()=>drawer.close();
  prefs.onchange=updateControls;
  $('all').onclick=$('none').onclick=e=>{
    for(const item of prefs.elements.interval)item.checked=e.target.id==='all';
    updateControls();
  };
  $('reset').onclick=()=>showPreferences(Music.defaults());
  prefs.onsubmit=e=>{
    e.preventDefault();
    const s=selected();
    if(!s.ids.length)return;
    const changed=JSON.stringify(s)!==JSON.stringify(settings);
    settings=s;
    try{localStorage.setItem(storageKey,JSON.stringify(settings))}catch{}
    drawer.close();
    if(changed && !Music.allowed(question,s))nextQuestion();
    else if(changed) {
      paintKeyboard();
      for(const i of answer.matches)keys.get(answer.notes[i]).classList.add('correct');
    }
  };
  for(const panel of [drawer,connection]) panel.onclick=e=>{
    if(e.target!==panel)return;
    const b=panel.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close();
  };
  const full=$('fullscreen');
  if(!document.fullscreenEnabled)full.hidden=true;
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{message('Браузер не разрешил полноэкранный режим','warn')}
  };
  document.addEventListener('fullscreenchange',()=>{
    const active=!!document.fullscreenElement;
    full.title=active?'Выйти из полноэкранного режима':'На весь экран';
    full.setAttribute('aria-label',full.title);
    full.querySelector('use').setAttribute('href',active?'#collapse':'#expand');
  });

  // Web MIDI is optional. Only note events are consumed, never System Exclusive.
  const states={
    idle:['Подключение MIDI','Подключите инструмент и разрешите браузеру доступ к MIDI.'],
    waiting:['Ожидание разрешения','Разрешите сайту доступ к MIDI-устройствам в окне браузера.'],
    pending:['Ожидание разрешения','Разрешите сайту доступ к MIDI в браузере. Если окно запроса не появилось, откройте тренажёр в отдельной вкладке Chrome или Edge и проверьте разрешения сайта.'],
    missing:['Устройство не найдено','Подключите MIDI-клавиатуру к компьютеру и включите её. Тренажёр подключится автоматически. Если устройство не появилось, повторите поиск.','Играйте на экране или подключите MIDI-клавиатуру'],
    denied:['Нет доступа к MIDI','Разрешите доступ к MIDI в настройках сайта в браузере. Если тренажёр открыт внутри другого приложения, откройте его в отдельной вкладке Chrome или Edge. Затем повторите подключение.','Играйте на экране или разрешите доступ к MIDI в браузере'],
    unsupported:['Браузер не поддерживает MIDI','Откройте тренажёр в настольной версии Chrome или Edge и разрешите доступ к MIDI. На этом устройстве можно играть на экране.','В этом браузере MIDI недоступен. Играйте на экране'],
    insecure:['Нужно защищённое соединение','Откройте сайт через HTTPS или localhost, чтобы подключить инструмент.','Для MIDI нужен HTTPS. Можно играть на экране'],
    error:['Подключение не удалось','Проверьте кабель и питание инструмента. Закройте другие программы, использующие клавиатуру, и попробуйте снова.','Проверьте MIDI-подключение или играйте на экране'],
    ready:['Клавиатура подключена','Сыграйте ноты в любом порядке. Экранные клавиши тоже работают. Для клавиатуры короче пяти октав укажите диапазон в настройках.']
  };
  function setStatus(s){
    midiStatus=s;
    const info=states[s];
    $('connect').dataset.midi=s;
    $('midi-label').textContent=s==='ready'?'MIDI подключён':'Подключить MIDI';
    $('connect').title=info[0];
    $('connect').setAttribute('aria-label',$('midi-label').textContent+'. '+info[0]);
    $('device-state').textContent=s==='ready'?ports.names().join(', '):info[0];
    $('instructions').textContent=info[1];
    $('retry').disabled=s==='waiting';
    $('retry').textContent=s==='ready'||s==='unsupported'||s==='insecure'?'Понятно':
      s==='waiting'?'Ожидание доступа…':s==='pending'?'Играть на экране':s==='missing'?'Повторить поиск':'Подключить MIDI';
    if(question)refreshHint();
  }
  function syncDevices(){
    ports.sync(midiAccess.inputs);
    setStatus(ports.names().length?'ready':'missing');
  }
  async function requestMidi(){
    if(requesting)return;
    if(!window.isSecureContext)return setStatus('insecure');
    if(!navigator.requestMIDIAccess)return setStatus('unsupported');
    requesting=true;
    setStatus('waiting');
    const timer=setTimeout(()=>setStatus('pending'),8000);
    try{
      const access=await navigator.requestMIDIAccess({sysex:false});
      if(midiAccess)midiAccess.onstatechange=null;
      midiAccess=access;midiAccess.onstatechange=syncDevices;
      syncDevices();
    }catch(e){setStatus(['NotAllowedError','SecurityError'].includes(e.name)?'denied':'error')}
    finally{clearTimeout(timer);requesting=false}
  }
  $('connect').onclick=()=>openPanel(connection);
  $('dismiss').onclick=()=>connection.close();
  $('retry').onclick=()=>{
    if(['ready','unsupported','insecure','pending'].includes(midiStatus))connection.close();
    else requestMidi();
  };
  setupPreferences();makeKeys();nextQuestion();requestMidi();
})();
