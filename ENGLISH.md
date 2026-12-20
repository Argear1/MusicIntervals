[![MusicIntervals — open the piano trainer](./music-intervals.png)](https://argear1.github.io/MusicIntervals/)

<p align="center">
  <strong>Practice sight-reading intervals and chords at the piano.</strong><br>
  Play on a MIDI keyboard or use the on-screen keys. Free, with no account required.
</p>

<p align="center">
  <a href="https://argear1.github.io/MusicIntervals/"><strong>▶ Start practicing</strong></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="./README.md">По-русски</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://github.com/Argear1/MusicIntervals/issues">Give feedback</a>
</p>

The app is in Russian. This guide pairs the labels you’ll see on screen with their English meanings.

## Can you find the fifth key?

The bass note is E. The four purple keys show the notes already played correctly. What comes next?

[![The grand staff shows a five-note chord. The piano highlights E3, E4, G♯4 and B4.](./practice.jpg)](https://argear1.github.io/MusicIntervals/)

<details>
<summary><strong>Reveal the answer and the chord formula</strong></summary>

**D♯5** is the black key between D and E just above C5.

Start on **E3**. Go up an octave to **E4**, a major third to **G♯4**, a minor third to **B4**, then another major third to **D♯5**. That gives you an E major seventh chord with the bass doubled an octave below.

To play the same shape from different starting notes, open **Настройки → Схемы** and choose the preset `ч.8 + б.3 + м.3 + б.3`.

</details>

## Try a round of thirds

1. [Open MusicIntervals](https://argear1.github.io/MusicIntervals/) and click the gear in the upper right for **Настройки** (Settings).
2. In **Интервалы** (Intervals), click **Снять все** (Clear all). Select `м.3` and `б.3` for minor and major thirds. Set the range to **C3–C5** and click **Готово** (Done).
3. Read the notes and play the two keys in either order. The first correct key stays highlighted even if you release it or miss the next note.
4. Click **Прослушать** (Listen) to hear the example or **Пропустить** (Skip) for a new one. Completing the answer advances automatically.

The full keyboard spans **61 keys from C2 to C7**. The app offers **26 interval types** and can mix harmonic and melodic exercises.

## Build a chord one interval at a time

Open **Настройки → Схемы** (Settings → Patterns). Fill two to four cells from left to right. Each interval starts on **the previous note**. Try reversing the order of the two thirds to switch from major to minor.

| Chord | Cells in the Russian interface | Starting on C4 |
| --- | --- | --- |
| C major | `б.3` + `м.3` | C4 · E4 · G4 |
| C minor | `м.3` + `б.3` | C4 · E♭4 · G4 |
| F minor, second inversion | `ч.4` + `м.3` | C4 · F4 · A♭4 |
| C dominant seventh | `б.3` + `м.3` + `м.3` | C4 · E4 · G4 · B♭4 |
| Cmaj7 with doubled bass | `ч.8` + `б.3` + `м.3` + `б.3` | C4 · C5 · E5 · G5 · B5 |
| Cmaj9 | `б.3` + `м.3` + `б.3` + `м.3` | C4 · E4 · G4 · B4 · D5 |

Choose **Добавить схему** (Add pattern) to practice several shapes. The app randomly picks a row and a starting key that keeps the whole chord in range. Your browser saves the settings.

- **Гармонический** (Harmonic) shows a stack. For patterns, play one note at a time from bottom to top.
- **Мелодический** (Melodic) shows notes from left to right. A descending pattern starts with the highest note.
- When adjacent notes share a key, as in a diminished second, press it once.

## Russian notation at a glance

The number tells you the interval size, so `б.3` means a major third and `ч.8` means a perfect octave.

| On screen | Meaning | Example |
| --- | --- | --- |
| `м.` | Minor | `м.3` = m3 |
| `б.` | Major | `б.3` = M3 |
| `ч.` | Perfect | `ч.5` = P5 |
| `ум.` | Diminished | `ум.5` = d5 |
| `ув.` | Augmented | `ув.4` = A4 |

<details>
<summary><strong>More controls and reading the grand staff</strong></summary>

| Control | English |
| --- | --- |
| Отображение | Display mode |
| Направление | Melodic direction |
| Восходящее / Нисходящее / Оба | Ascending / Descending / Both |
| Диапазон клавиатуры | Keyboard range |
| Сыграно 4 из 5 | 4 of 5 keys played |
| Сбросить | Restore defaults |

Middle-register notes can appear on either staff or split between them. Each staff has up to three ledger lines above and below. **Middle C (C4)** sits on the first ledger line below the treble staff or above the bass staff. Play notes marked **8va** on the treble staff an octave higher. Read the bass staff as written.

</details>

<details>
<summary><strong>Connect a MIDI keyboard</strong></summary>

Connect your keyboard, open the [trainer](https://argear1.github.io/MusicIntervals/) in a Web MIDI browser such as desktop Chrome or Edge, and allow MIDI access. To reconnect, click **Подключить MIDI** (Connect MIDI) and retry.

You can mix MIDI, mouse and touch in one answer. MIDI input lights up the on-screen keys while the instrument provides the sound. On narrow screens, swipe the piano horizontally to reach other octaves.

</details>

<details>
<summary><strong>Run locally and explore the code</strong></summary>

Download the repository and open `index.html`. The app needs no build or package installation. For MIDI, serve the repository on localhost by running the following command in its root folder.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000/). [music.js](./music.js) builds exercises and checks answers, [score.js](./score.js) renders SVG notation, and [app.js](./app.js) handles the interface, MIDI and audio. Key presses are processed in the browser.

The [Bravura](./Bravura-LICENSE.txt) and [Manrope](./Manrope-LICENSE.txt) fonts are distributed under the SIL Open Font License.

</details>

## What would you like to practice?

[Suggest an exercise](https://github.com/Argear1/MusicIntervals/issues/new) or share a tricky passage. For notation bugs, please include a screenshot, your pattern and the keys you played.

If MusicIntervals helped you practice, give it a **★ Star** to find it again in your starred repositories.
