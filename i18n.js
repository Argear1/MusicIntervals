// The two columns always correspond to Russian and English. Exercise IDs
// are independent of their labels, so changing language never changes a note.
const I18n = (() => {
  const messages = {
    title: ["Интервалы · Тренажёр для фортепиано","Intervals · Piano sight-reading trainer"],
    description: ["Читайте интервалы и аккорды в скрипичном и басовом ключах и играйте их на MIDI-клавиатуре или на экране.","Practice sight-reading intervals and chords in treble and bass clefs with a MIDI keyboard or the on-screen piano."],
    intervals: ["Интервалы","Intervals"],
    controls: ["Управление","Controls"],
    language: ["Язык","Language"],
    support: ["Поддержать на GitHub","Star on GitHub"],
    supportTitle: ["В новой вкладке откроется GitHub. Нажмите Star, чтобы поддержать проект.","Open the repository in a new tab, then click Star to support the project."],
    enterFull: ["На весь экран","Full screen"],
    exitFull: ["Выйти из полноэкранного режима","Exit full screen"],
    settings: ["Настройки","Settings"],
    closeSettings: ["Закрыть настройки","Close settings"],
    trainer: ["Тренажёр интервалов","Piano interval trainer"],
    keyboard: ["Фортепианная клавиатура C2–C7","Piano keyboard C2–C7"],
    listen: ["Прослушать","Listen"],
    playExercise: ["Прослушать задание","Listen to this exercise"],
    skip: ["Пропустить","Skip"],
    skipExercise: ["Пропустить задание","Skip this exercise"],
    scorePattern: ["Интервальная схема на нотных станах","Interval pattern on the grand staff"],
    scoreInterval: ["Интервал на нотных станах","Interval on the grand staff"],
    exercises: ["Задания","Exercises"],
    patterns: ["Схемы","Patterns"],
    patternTitle: ["Интервальные схемы","Interval patterns"],
    patternHelp: ["Выберите от 2 до 4 интервалов слева направо. Каждый отсчитывается от предыдущей ноты.","Choose 2 to 4 intervals from left to right. Each interval starts on the previous note."],
    addPattern: ["＋ Добавить схему","＋ Add pattern"],
    presets: ["Готовые схемы","Presets"],
    display: ["Отображение","Display mode"],
    harmonic: ["Гармонический","Harmonic"],
    melodic: ["Мелодический","Melodic"],
    both: ["Оба","Both"],
    direction: ["Направление","Direction"],
    up: ["Восходящее","Ascending"],
    down: ["Нисходящее","Descending"],
    melodicOnly: ["Только для мелодического режима.","Applies to melodic exercises only."],
    all: ["Выбрать все","Select all"],
    none: ["Снять все","Clear all"],
    range: ["Диапазон клавиатуры","Keyboard range"],
    from: ["От","From"],
    to: ["до","to"],
    low: ["Нижняя нота","Lowest note"],
    high: ["Верхняя нота","Highest note"],
    rangeHelp: ["Выберите не меньше двух октав.","Choose a range of at least two octaves."],
    reset: ["Сбросить","Reset"],
    done: ["Готово","Done"],
    midiHeading: ["MIDI-клавиатура","MIDI keyboard"],
    close: ["Закрыть","Close"],
    connect: ["Подключить MIDI","Connect MIDI"],
    connected: ["MIDI подключён","MIDI connected"],
    ok: ["Понятно","OK"],
    wait: ["Ожидание доступа…","Waiting for access…"],
    screen: ["Играть на экране","Play on screen"],
    rescan: ["Повторить поиск","Scan again"],
    audioError: ["Звук недоступен в этом браузере","Audio is unavailable in this browser"],
    fullError: ["Браузер не разрешил полноэкранный режим","Your browser blocked full screen mode"],
    bottomUp: ["снизу вверх","from bottom to top"],
    leftRight: ["слева направо","from left to right"],
    trebleOctave: ["8va в скрипичном ключе","8va on the treble staff"],
    sameKey: ["Все ноты звучат одинаково. Нажмите одну клавишу","All notes share one key. Press it once."],
    played: ["Сыграно {0} из {1}","{0} of {1} played"],
    order: ["Играйте по одной ноте {0}","Play one note at a time {0}"],
    overlap: ["Играйте {0} · Совпадающие клавиши нажмите один раз","Play {0} · Press each shared key once"],
    first: ["Первая нота верна. Сыграйте вторую","First note correct. Play the second note."],
    octaveOne: ["8va · Нажмите одну клавишу на октаву выше записи","8va · Press one key an octave higher than written"],
    octaveBoth: ["8va · Сыграйте обе ноты на октаву выше записи","8va · Play both notes an octave higher than written"],
    unison: ["Обе ноты звучат одинаково. Нажмите одну клавишу","Both notes share one key. Press it once."],
    either: ["Сыграйте обе ноты в любом порядке","Play both notes in either order"],
    play: ["Сыграйте обе ноты на экране или подключите MIDI-клавиатуру","Play both notes on screen or connect a MIDI keyboard"],
    outside: ["Эта клавиша вне выбранного диапазона","This key is outside the selected range"],
    nextPattern: ["Верно! Сыграйте следующую схему","Correct! Play the next pattern."],
    nextInterval: ["Верно! Сыграйте следующий интервал","Correct! Play the next interval."],
    tryAgain: ["Попробуйте ещё раз","Try again"],
    firstRetry: ["Первая нота верна. Попробуйте ещё раз","First note correct. Try again."],
    cell: ["Схема {0}, интервал {1}","Pattern {0}, interval {1}"],
    fillLeft: ["Заполните ячейку слева","Fill the cell to the left first"],
    pickInterval: ["Выберите интервал","Choose an interval"],
    clearPattern: ["Очистить схему","Clear pattern"],
    removePattern: ["Удалить схему {0}","Remove pattern {0}"],
    tooWide: ["Схема {0} не помещается. Расширьте диапазон или сократите схему.","Pattern {0} does not fit. Widen the keyboard range or shorten the pattern."],
    duplicate: ["Схема {0} уже есть. Измените или удалите повтор.","Pattern {0} is a duplicate. Change it or remove it."],
    incomplete: ["Выберите ещё один интервал для схемы {0}.","Choose one more interval for pattern {0}."],
    random: ["Схема и начальная нота выбираются случайно.","Each exercise starts with a random pattern and starting note."],
    count: ["{0} из {1}","{0} of {1}"],
    minInterval: ["Выберите хотя бы один интервал.","Choose at least one interval."],
    diminished: ["Для уменьшённой секунды достаточно одного нажатия.","For a diminished second, press the key once."],
  };
  const midi = {
    idle: [
      ["Подключение MIDI","Подключите инструмент и разрешите браузеру доступ к MIDI."],
      ["Connect a MIDI keyboard","Connect your instrument and allow MIDI access in your browser."]
    ],
    waiting: [
      ["Ожидание разрешения","Разрешите сайту доступ к MIDI-устройствам в окне браузера."],
      ["Waiting for permission","Allow access to MIDI devices in the browser prompt."]
    ],
    pending: [
      ["Ожидание разрешения","Разрешите сайту доступ к MIDI в браузере. Если окно запроса не появилось, откройте тренажёр в отдельной вкладке Chrome или Edge и проверьте разрешения сайта."],
      ["Waiting for permission","Allow MIDI access in your browser. If no prompt appears, open the trainer in a separate Chrome or Edge tab and check the site permissions."]
    ],
    missing: [
      ["Устройство не найдено","Подключите MIDI-клавиатуру к компьютеру и включите её. Тренажёр подключится автоматически. Если устройство не появилось, повторите поиск.","Играйте на экране или подключите MIDI-клавиатуру"],
      ["No MIDI keyboard found","Connect your MIDI keyboard and turn it on. The trainer will connect automatically. If your keyboard is still missing, scan again.","Play on screen or connect a MIDI keyboard"]
    ],
    denied: [
      ["Нет доступа к MIDI","Разрешите доступ к MIDI в настройках сайта в браузере. Если тренажёр открыт внутри другого приложения, откройте его в отдельной вкладке Chrome или Edge. Затем повторите подключение.","Играйте на экране или разрешите доступ к MIDI в браузере"],
      ["MIDI access denied","Allow MIDI access in your browser’s site settings. If you opened the trainer inside another app, open it in a separate Chrome or Edge tab. Then try connecting again.","Play on screen or allow MIDI access in your browser"]
    ],
    unsupported: [
      ["Браузер не поддерживает MIDI","Откройте тренажёр в настольной версии Chrome или Edge и разрешите доступ к MIDI. На этом устройстве можно играть на экране.","В этом браузере MIDI недоступен. Играйте на экране"],
      ["MIDI is unavailable in this browser","Try desktop Chrome or Edge and allow MIDI access. You can still play on screen on this device.","MIDI is unavailable here. Play on screen."]
    ],
    insecure: [
      ["Нужно защищённое соединение","Откройте сайт через HTTPS или localhost, чтобы подключить инструмент.","Для MIDI нужен HTTPS. Можно играть на экране"],
      ["Secure connection required","Open the trainer over HTTPS or on localhost to connect your instrument.","MIDI requires HTTPS. You can play on screen."]
    ],
    error: [
      ["Подключение не удалось","Проверьте кабель и питание инструмента. Закройте другие программы, использующие клавиатуру, и попробуйте снова.","Проверьте MIDI-подключение или играйте на экране"],
      ["Could not connect","Check your instrument’s power and cable. Close other apps using your keyboard and try again.","Check your MIDI connection or play on screen"]
    ],
    ready: [
      ["Клавиатура подключена","Можно сочетать игру на инструменте с нажатиями на экранные клавиши. Для клавиатуры короче пяти октав укажите диапазон в настройках."],
      ["MIDI keyboard connected","You can play on your instrument and on the screen in the same exercise. For keyboards smaller than five octaves, adjust the range in Settings."]
    ],
  };
  const names=['Unison','Second','Third','Fourth','Fifth','Sixth','Seventh','Octave'];
  const qualities={d:'Diminished',m:'Minor',M:'Major',P:'Perfect',A:'Augmented'};
  const key='piano.intervals.language';
  const valid=value=>value==='en' || value==='ru';
  function initialLanguage() {
    const requested=new URLSearchParams(location.search).get('lang');
    if(valid(requested))return requested;
    try {
      const saved=localStorage.getItem(key);
      if(valid(saved))return saved;
      if(localStorage.getItem('piano.intervals.v1'))return 'ru';
    } catch {}
    return /^ru(?:-|$)/i.test(navigator.language||'ru')?'ru':'en';
  }
  let lang=initialLanguage();
  function t(id,...args) {
    return messages[id][lang==='en'?1:0].replace(/\{(\d+)\}/g,(_,n)=>args[n]);
  }
  function label(id,full=false) {
    if(lang==='ru')return Music.label(id,full);
    return full?qualities[id[0]]+' '+names[+id[1]-1].toLowerCase():id;
  }
  function apply(next) {
    if(valid(next)) {
      lang=next;
      try { localStorage.setItem(key,lang); } catch {}
      try {
        const url=new URL(location.href);
        url.searchParams.set('lang',lang);
        history.replaceState(history.state,'',url);
      } catch {}
    }
    // Record a first-time visitor's language before they save exercise settings.
    try {
      if(!valid(localStorage.getItem(key)))localStorage.setItem(key,lang);
    } catch {}
    document.documentElement.lang=lang;
    document.title=t('title');
    document.querySelector('meta[name="description"]').content=t('description');
    for(const node of document.querySelectorAll('[data-text]'))node.textContent=t(node.dataset.text);
    for(const node of document.querySelectorAll('[data-aria]'))node.setAttribute('aria-label',t(node.dataset.aria));
    for(const node of document.querySelectorAll('[data-tip]'))node.title=t(node.dataset.tip);
    for(const node of document.querySelectorAll('[data-language]'))
      node.setAttribute('aria-pressed',String(node.dataset.language===lang));
    for(const node of document.querySelectorAll('[data-steps]'))
      node.textContent=node.dataset.steps.split(' ').map(id=>label(id).replace(' ','')).join(' + ');
  }
  return {t,apply,label,
    families:()=>lang==='en'?names:Music.families,
    midi:state=>midi[state][lang==='en'?1:0]
  };
})();
