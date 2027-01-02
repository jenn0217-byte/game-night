/* Made by tools/one-phone-screens.js from public/games/rkengine.js. Do not edit here. */
/* Made by tools/build.js from src/games/rkengine. Change it there. */
(() => {
  // Rhythm Rock: note names
  /* Rhythm Rock: the band, the levels, and the beat finder for your own songs. The big screen, the phones and the server use it. */
  /* Rhythm Rock band: real public-domain songs played by a built-in band (no files, all made on the fly) */
  if (window.RhythmEngine) return;
  const NI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const mid = s => {
    const match = /^([A-G])([#b]?)(\d)$/.exec(s);
    return 12 * (+match[3] + 1) + NI[match[1]] + (match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0);
  };
  const rootPc = end => {
    const match = /^([A-G])([#b]?)/.exec(end);
    return (NI[match[1]] + (match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0) + 12) % 12;
  };
  const rep = (s, n) => Array(n).fill(s).join('|');

  // Rhythm Rock: the songs
  /*
   * melody: pairs of "note beats" ('r' = rest), '|' marks bars (for reading only). chords: one per
   * bar, "G,C" splits a bar in half.
   *    order: part letters; '+' = full band all out, '-' = soft, '^' = octave up
   */
  const SONGS = [
    {
      id: 'jingle',
      lv: 1.3,
      title: 'Jingle Bells',
      by: 'James Lord Pierpont, 1857',
      bpm: 160,
      bpb: 4,
      oct: 12,
      drive: 3.2,
      bells: 1,
      end: 'C',
      parts: {
        C: {
          m: 'E4 1 E4 1 E4 2|E4 1 E4 1 E4 2|E4 1 G4 1 C4 1.5 D4 .5|E4 4|F4 1 F4 1 F4 1.5 F4 .5|F4 1 E4 1 E4 1 E4 .5 E4 .5|E4 1 D4 1 D4 1 E4 1|D4 2 G4 2|E4 1 E4 1 E4 2|E4 1 E4 1 E4 2|E4 1 G4 1 C4 1.5 D4 .5|E4 4|F4 1 F4 1 F4 1.5 F4 .5|F4 1 E4 1 E4 1 E4 .5 E4 .5|G4 1 G4 1 F4 1 D4 1|C4 4',
          c: 'C C C C F C D G C C C C F C G C',
        },
        V: {
          m: 'G3 1 E4 1 D4 1 C4 1|G3 3 G3 .5 G3 .5|G3 1 E4 1 D4 1 C4 1|A3 4|A3 1 F4 1 E4 1 D4 1|B3 4|G4 1 G4 1 F4 1 D4 1|E4 4|G3 1 E4 1 D4 1 C4 1|G3 4|G3 1 E4 1 D4 1 C4 1|A3 3 A3 1|A3 1 F4 1 E4 1 D4 1|G4 1 G4 1 G4 1 G4 1|A4 1 G4 1 F4 1 D4 1|C4 2 r 2',
          c: 'C C C F F G G C C C C F F G G C',
          f: 'soft',
        },
      },
      order: ['C', 'V', 'C+'],
    },
    {
      id: 'deck',
      lv: 1.2,
      title: 'Deck the Halls',
      by: 'Traditional Welsh carol',
      bpm: 144,
      bpb: 4,
      oct: 12,
      drive: 3.4,
      end: 'C',
      parts: {
        A: {
          m: rep('G4 1.5 F4 .5 E4 1 D4 1|C4 1 D4 1 E4 1 C4 1|D4 .5 E4 .5 F4 .5 D4 .5 E4 1.5 D4 .5|C4 1 B3 1 C4 2', 2),
          c: 'C C G C C C G C',
        },
        B: {
          m: 'D4 1.5 E4 .5 F4 1 D4 1|E4 1.5 F4 .5 G4 1 D4 1|E4 .5 F#4 .5 G4 1 A4 .5 B4 .5 C5 1|B4 1 A4 1 G4 2|G4 1.5 F4 .5 E4 1 D4 1|C4 1 D4 1 E4 1 C4 1|A4 .5 A4 .5 A4 .5 A4 .5 G4 1.5 F4 .5|E4 1 D4 1 C4 2',
          c: 'G C D G C C F G,C',
        },
      },
      order: ['A-', 'B', 'A+', 'B+'],
    },
    {
      id: 'carol',
      lv: 1.0,
      title: 'Carol of the Bells',
      by: 'Mykola Leontovych, 1914 (Shchedryk)',
      bpm: 168,
      bpb: 3,
      oct: 0,
      drive: 5,
      minor: 1,
      end: 'G',
      parts: {
        O: { m: rep('Bb4 1 A4 .5 Bb4 .5 G4 1', 8), c: 'G F Eb D G F Eb D' },
        H: { m: rep('D5 1 C5 .5 D5 .5 Bb4 1', 8), c: 'G F Eb D G F Eb D' },
        S: {
          m: rep('Bb4 1 A4 .5 Bb4 .5 G4 1|A4 1 G4 .5 A4 .5 F4 1|G4 1 F4 .5 G4 .5 Eb4 1|F#4 1 E4 .5 F#4 .5 D4 1', 2),
          c: 'G F Eb D G F Eb D',
        },
        E: { m: 'G4 3', c: 'G' },
      },
      order: ['O-', 'H', 'S', 'H+', 'S+', 'O+', 'E+'],
    },
    {
      id: 'mountain',
      lv: 0.9,
      title: 'In the Hall of the Mountain King',
      by: 'Edvard Grieg, 1875',
      bpm: 104,
      bpm2: 196,
      bpb: 4,
      oct: 12,
      drive: 6,
      minor: 1,
      end: 'A',
      parts: {
        T: {
          m: 'A3 .5 B3 .5 C4 .5 D4 .5 E4 .5 C4 .5 E4 1|D#4 .5 B3 .5 D#4 1 D4 .5 Bb3 .5 D4 1|A3 .5 B3 .5 C4 .5 D4 .5 E4 .5 C4 .5 E4 .5 A4 .5|G4 .5 E4 .5 C4 .5 E4 .5 G4 2',
          c: 'A B,Bb A C,E',
        },
        E: { m: 'A4 4', c: 'A' },
      },
      order: ['T-', 'T-', 'T', 'T', 'T+', 'T+', 'T+', 'T+', 'E+'],
    },
    {
      id: 'ode',
      lv: 1.1,
      title: 'Ode to Joy',
      by: 'Ludwig van Beethoven, 1824',
      bpm: 150,
      bpb: 4,
      oct: 12,
      drive: 4,
      end: 'C',
      parts: {
        O: {
          m: 'E4 1 E4 1 F4 1 G4 1|G4 1 F4 1 E4 1 D4 1|C4 1 C4 1 D4 1 E4 1|E4 1.5 D4 .5 D4 2|E4 1 E4 1 F4 1 G4 1|G4 1 F4 1 E4 1 D4 1|C4 1 C4 1 D4 1 E4 1|D4 1.5 C4 .5 C4 2|D4 1 D4 1 E4 1 C4 1|D4 1 E4 .5 F4 .5 E4 1 C4 1|D4 1 E4 .5 F4 .5 E4 1 D4 1|C4 1 D4 1 G3 2|E4 1 E4 1 F4 1 G4 1|G4 1 F4 1 E4 1 D4 1|C4 1 C4 1 D4 1 E4 1|D4 1.5 C4 .5 C4 2',
          c: 'C G C G C G C G,C G C G C,G C G C G,C',
        },
      },
      order: ['O-', 'O^+'],
    },
    {
      id: 'joy',
      lv: 1.2,
      title: 'Joy to the World',
      by: 'Lowell Mason (after Handel), 1839',
      bpm: 112,
      bpb: 2,
      oct: 0,
      drive: 3.4,
      end: 'C',
      parts: {
        J: {
          m: 'C5 1 B4 .75 A4 .25|G4 1.5 F4 .5|E4 1 D4 1|C4 1.5 G4 .5|A4 1.5 A4 .5|B4 1.5 B4 .5|C5 1.5 C5 .5|C5 .5 B4 .5 A4 .5 G4 .5|G4 .75 F4 .25 E4 .5 C5 .5|C5 .5 B4 .5 A4 .5 G4 .5|G4 .75 F4 .25 E4 .5 E4 .5|E4 .5 E4 .5 E4 .5 E4 .25 F4 .25|G4 1.5 F4 .25 E4 .25|D4 .5 D4 .5 D4 .5 D4 .25 E4 .25|F4 1.5 E4 .25 D4 .25|C4 .5 C5 1 A4 .5|G4 .75 F4 .25 E4 .5 F4 .5|E4 1 D4 1|C4 2',
          c: 'C F G C F G C C C C C C C G G F C G C',
        },
      },
      order: ['J', 'J+'],
    },
    {
      id: 'silent',
      lv: 1.1,
      title: 'Silent Night',
      by: 'Franz Xaver Gruber, 1818',
      bpm: 126,
      bpb: 3,
      oct: 0,
      drive: 2.6,
      end: 'C',
      parts: {
        S: {
          m: 'G4 1.5 A4 .5 G4 1|E4 3|G4 1.5 A4 .5 G4 1|E4 3|D5 2 D5 1|B4 3|C5 2 C5 1|G4 3|A4 2 A4 1|C5 1.5 B4 .5 A4 1|G4 1.5 A4 .5 G4 1|E4 3|A4 2 A4 1|C5 1.5 B4 .5 A4 1|G4 1.5 A4 .5 G4 1|E4 3|D5 2 D5 1|F5 1.5 D5 .5 B4 1|C5 3|E5 3|C5 1 G4 1 E4 1|G4 1.5 F4 .5 D4 1|C4 3|r 3',
          c: 'C C C C G G C C F F C C F F C C G G C C C G C C',
        },
      },
      order: ['S-', 'S+'],
    },
    {
      id: 'wish',
      lv: 1.1,
      title: 'We Wish You a Merry Christmas',
      by: 'Traditional English carol',
      bpm: 168,
      bpb: 3,
      oct: 0,
      drive: 3.4,
      bells: 1,
      end: 'C',
      parts: {
        W: {
          m: 'r 2 G4 1|C5 1 C5 .5 D5 .5 C5 .5 B4 .5|A4 1 A4 1 A4 1|D5 1 D5 .5 E5 .5 D5 .5 C5 .5|B4 1 G4 1 G4 1|E5 1 E5 .5 F5 .5 E5 .5 D5 .5|C5 1 A4 1 G4 .5 G4 .5|A4 1 D5 1 B4 1|C5 2 G4 1|C5 1 C5 1 C5 1|B4 2 B4 1|C5 1 B4 1 A4 1|G4 2 D5 1|E5 1 D5 1 C5 1|G5 1 G4 1 G4 .5 G4 .5|A4 1 D5 1 B4 1|C5 3',
          c: 'C C F D G E F G C C G F G C C G C',
        },
      },
      order: ['W-', 'W', 'W+'],
    },
    {
      id: 'saints',
      lv: 1.2,
      title: 'When the Saints Go Marching In',
      by: 'Traditional spiritual',
      bpm: 176,
      bpb: 4,
      oct: 12,
      drive: 4,
      end: 'C',
      parts: {
        S: {
          m: 'r 1 C4 1 E4 1 F4 1|G4 4|r 1 C4 1 E4 1 F4 1|G4 4|r 1 C4 1 E4 1 F4 1|G4 2 E4 2|C4 2 E4 2|D4 4|r 1 E4 1 E4 1 D4 1|C4 3 C4 1|E4 2 G4 2|G4 1 F4 3|r 1 E4 1 F4 1 G4 1|E4 2 C4 2|D4 4|C4 4',
          c: 'C C C C C C C G C C C F C C G C',
        },
      },
      order: ['S-', 'S', 'S+'],
    },
    {
      id: 'elise',
      lv: 1.0,
      title: 'Für Elise',
      by: 'Ludwig van Beethoven, 1810',
      bpm: 160,
      bpb: 3,
      oct: 0,
      drive: 4.5,
      minor: 1,
      end: 'A',
      parts: {
        I: { m: 'r 2 E5 .5 D#5 .5', c: 'E' },
        A: {
          m: 'E5 .5 D#5 .5 E5 .5 B4 .5 D5 .5 C5 .5|A4 1 r .5 C4 .5 E4 .5 A4 .5|B4 1 r .5 E4 .5 G#4 .5 B4 .5|C5 1 r .5 E4 .5 E5 .5 D#5 .5|E5 .5 D#5 .5 E5 .5 B4 .5 D5 .5 C5 .5|A4 1 r .5 C4 .5 E4 .5 A4 .5|B4 1 r .5 E4 .5 C5 .5 B4 .5|A4 2 E5 .5 D#5 .5',
          c: 'E A E A E A E A',
        },
        B: {
          m: 'E5 1.5 G4 .5 F5 .5 E5 .5|D5 1.5 F4 .5 E5 .5 D5 .5|C5 1.5 E4 .5 D5 .5 C5 .5|B4 1 r 1 E5 .5 D#5 .5',
          c: 'C G A E',
        },
        E: { m: 'A4 3', c: 'A' },
      },
      order: ['I-', 'A-', 'A', 'B', 'A+', 'B+', 'A+', 'E+'],
    },
    {
      id: 'tell',
      lv: 1.1,
      title: 'William Tell Overture',
      by: 'Gioachino Rossini, 1829',
      bpm: 126,
      bpb: 2,
      oct: 0,
      drive: 5,
      end: 'C',
      parts: {
        W: {
          m: 'G4 .25 G4 .25 G4 .5 G4 .25 G4 .25 G4 .5|G4 .25 G4 .25 C5 .5 D5 .5 E5 .5|G4 .25 G4 .25 G4 .5 G4 .25 G4 .25 C5 .5|E5 .25 E5 .25 D5 .5 B4 .5 G4 .5|G4 .25 G4 .25 G4 .5 G4 .25 G4 .25 G4 .5|G4 .25 G4 .25 C5 .5 D5 .5 E5 .5|C5 .5 E5 .5 G5 1|F5 .5 D5 .5 B4 .5 C5 .5',
          c: 'C C C G C C C G,C',
        },
      },
      order: ['W-', 'W', 'W+', 'W^', 'W+', 'W^+'],
    },
    {
      id: 'cancan',
      lv: 1.1,
      title: 'Can-Can',
      by: 'Jacques Offenbach, 1858',
      bpm: 150,
      bpb: 4,
      oct: 12,
      drive: 5,
      end: 'C',
      parts: {
        K: {
          m: 'C4 2 D4 .5 F4 .5 E4 .5 D4 .5|G4 1 G4 1 G4 .5 A4 .5 E4 .5 F4 .5|D4 1 D4 1 D4 .5 F4 .5 E4 .5 D4 .5|C4 .5 C5 .5 B4 .5 A4 .5 G4 .5 F4 .5 E4 .5 D4 .5|C4 2 D4 .5 F4 .5 E4 .5 D4 .5|G4 1 G4 1 G4 .5 A4 .5 E4 .5 F4 .5|D4 .5 G4 .5 D4 .5 E4 .5 C4 2',
          c: 'C G G C C G G,C',
        },
      },
      order: ['K-', 'K', 'K+', 'K+'],
    },
    {
      id: 'valk',
      lv: 1.1,
      title: 'Ride of the Valkyries',
      by: 'Richard Wagner, 1870',
      bpm: 104,
      bpb: 3,
      oct: 0,
      drive: 5.5,
      minor: 1,
      end: 'B',
      parts: {
        V: {
          m: 'r 1.5 F#3 .5 B3 1|F#3 .5 B3 .5 D4 1 B3 .5 D4 .5|F#4 1 D4 .5 F#4 .5 B4 1|B4 3|r 1.5 A3 .5 D4 1|A3 .5 D4 .5 F#4 1 D4 .5 F#4 .5|A4 1 F#4 .5 A4 .5 D5 1|D5 3|r 1.5 B3 .5 E4 1|B3 .5 E4 .5 G4 1 E4 .5 G4 .5|B4 1 G4 .5 B4 .5 E5 1|F#4 3',
          c: 'B B B B D D D D E E E F#',
        },
      },
      order: ['V-', 'V', 'V+', 'V+'],
    },
    {
      id: 'toccata',
      lv: 1.0,
      title: 'Toccata and Fugue in D minor',
      by: 'Johann Sebastian Bach, about 1707',
      bpm: 76,
      bpb: 4,
      oct: 0,
      drive: 6,
      minor: 1,
      end: 'D',
      parts: {
        T: {
          m: 'A4 .25 G4 .25 A4 2.5 r 1|G4 .25 F4 .25 E4 .25 D4 .25 C#4 1 D4 2|A3 .25 G3 .25 A3 2.5 r 1|E3 .5 F3 .5 C#3 1 D3 2|D4 .5 F4 .5 A4 .5 D5 .5 F5 2|E5 .5 C#5 .5 A4 .5 E4 .5 D4 2',
          c: 'D A,D D A,D D A,D',
        },
        R: {
          m: 'A4 .25 G4 .25 A4 .25 F4 .25 A4 .25 E4 .25 A4 .25 D4 .25 A4 .25 C#4 .25 A4 .25 D4 .25 A4 .25 E4 .25 A4 .25 F4 .25|Bb4 .25 A4 .25 Bb4 .25 G4 .25 Bb4 .25 F4 .25 Bb4 .25 E4 .25 Bb4 .25 D4 .25 Bb4 .25 E4 .25 Bb4 .25 F4 .25 Bb4 .25 G4 .25|A4 .25 G4 .25 A4 .25 F4 .25 A4 .25 E4 .25 A4 .25 D4 .25 A4 .25 C#4 .25 A4 .25 D4 .25 A4 .25 E4 .25 A4 .25 F4 .25|A4 1 C#5 1 D5 2',
          c: 'D Bb D A,D',
        },
        E: { m: 'D4 4', c: 'D' },
      },
      order: ['T-', 'R', 'R+', 'T+', 'E+'],
    },
    {
      id: 'turkish',
      lv: 1.1,
      title: 'Turkish March',
      by: 'Wolfgang Amadeus Mozart, 1783',
      bpm: 120,
      bpb: 2,
      oct: -12,
      drive: 4.5,
      minor: 1,
      end: 'A',
      parts: {
        I: { m: 'r 1 B4 .25 A4 .25 G#4 .25 A4 .25', c: 'E' },
        T: {
          m: 'C5 1 D5 .25 C5 .25 B4 .25 C5 .25|E5 1 F5 .25 E5 .25 D#5 .25 E5 .25|B5 .25 A5 .25 G#5 .25 A5 .25 B5 .25 A5 .25 G#5 .25 A5 .25|C6 1 A5 .5 B5 .5|C6 .5 B5 .5 A5 .5 G#5 .5|A5 .5 E5 .5 F5 .5 D5 .5|C5 1 B4 .75 A4 .25|A4 1 B4 .25 A4 .25 G#4 .25 A4 .25',
          c: 'A A A A A,E A,D A,E A',
        },
        E: { m: 'A4 2', c: 'A' },
      },
      order: ['I-', 'T-', 'T', 'T+', 'T+', 'E+'],
    },
    {
      id: 'toreador',
      lv: 1.1,
      title: 'Toreador Song',
      by: 'Georges Bizet, 1875 (Carmen)',
      bpm: 112,
      bpb: 4,
      oct: 0,
      drive: 4,
      end: 'F',
      parts: {
        T: {
          m: 'C5 .75 D5 .25 C5 1 A4 1 A4 1|A4 .75 G4 .25 A4 .75 Bb4 .25 A4 2|Bb4 1 G4 1 C5 1 A4 1|F4 .75 D4 .25 G4 1 C4 2|C5 .75 D5 .25 C5 1 A4 1 A4 1|A4 .75 G4 .25 A4 .75 Bb4 .25 A4 2|G4 .75 A4 .25 Bb4 1 A4 1 G4 1|F4 4',
          c: 'F F C,F Bb,C F F C F',
        },
      },
      order: ['T-', 'T', 'T+'],
    },
    {
      id: 'bee',
      lv: 1.0,
      title: 'Flight of the Bumblebee',
      by: 'Nikolai Rimsky-Korsakov, 1900',
      bpm: 76,
      bpb: 2,
      oct: 12,
      drive: 5,
      minor: 1,
      end: 'A',
      parts: {
        B: {
          m: 'E5 .25 D#5 .25 D5 .25 C#5 .25 D5 .25 C#5 .25 C5 .25 B4 .25|C5 .25 B4 .25 Bb4 .25 A4 .25 G#4 .25 G4 .25 F#4 .25 F4 .25|E4 .25 F4 .25 E4 .25 D#4 .25 E4 .25 F4 .25 E4 .25 D#4 .25|E4 .25 F4 .25 E4 .25 D#4 .25 E4 .25 F4 .25 E4 .25 D#4 .25|E4 .25 F4 .25 E4 .25 D#4 .25 E4 .25 F4 .25 E4 .25 D#4 .25|E4 .25 D#4 .25 D4 .25 C#4 .25 C4 .25 B3 .25 Bb3 .25 A3 .25|A3 .25 Bb3 .25 A3 .25 G#3 .25 A3 .25 C4 .25 B3 .25 Bb3 .25|A3 .25 Bb3 .25 A3 .25 G#3 .25 A3 1',
          c: 'E E E E E E A A',
        },
      },
      order: ['B', 'B^', 'B+'],
    },
    {
      id: 'macabre',
      lv: 1.1,
      title: 'Danse Macabre',
      by: 'Camille Saint-Saëns, 1874',
      bpm: 168,
      bpb: 3,
      oct: 0,
      drive: 5,
      minor: 1,
      end: 'G',
      parts: {
        D: {
          m: 'G4 1 D5 1 D5 1|D5 1.5 C#5 .5 D5 1|Eb5 1 D5 1 C5 1|Bb4 1 A4 1 G4 1|F#4 1 G4 1 A4 1|Bb4 1 C5 1 D5 1|A4 1.5 G4 .5 F#4 1|G4 3',
          c: 'G D C G D G D G',
        },
      },
      order: ['D-', 'D', 'D+', 'D^+'],
    },
    {
      id: 'entertainer',
      lv: 1.1,
      title: 'The Entertainer',
      by: 'Scott Joplin, 1902',
      bpm: 100,
      bpb: 2,
      oct: 0,
      drive: 3.4,
      end: 'C',
      parts: {
        I: { m: 'r 1.25 D4 .25 D#4 .25 E4 .25', c: 'G' },
        T: {
          m: 'C5 .5 E4 .25 C5 .5 E4 .25 C5 .5|C5 1.25 C5 .25 D5 .25 D#5 .25|E5 .25 C5 .25 D5 .25 E5 .5 B4 .25 D5 .5|C5 1.25 D4 .25 D#4 .25 E4 .25|C5 .5 E4 .25 C5 .5 E4 .25 C5 .5|C5 1.25 A4 .25 G4 .25 F#4 .25|A4 .25 C5 .25 E5 .5 D5 .25 C5 .25 A4 .25 D5 .25|G4 1.25 D4 .25 D#4 .25 E4 .25',
          c: 'C C G C C C D G',
        },
        E: {
          m: 'C5 .5 E4 .25 C5 .5 E4 .25 C5 .5|C5 1.25 C5 .25 D5 .25 D#5 .25|E5 .25 C5 .25 D5 .25 E5 .5 B4 .25 D5 .5|C5 2',
          c: 'C C G C',
        },
      },
      order: ['I-', 'T-', 'T', 'T+', 'E+'],
    },
    {
      id: 'maple',
      lv: 1.1,
      title: 'Maple Leaf Rag',
      by: 'Scott Joplin, 1899',
      bpm: 92,
      bpb: 2,
      oct: -12,
      drive: 3.4,
      end: 'C',
      parts: {
        M: {
          m: 'r .25 C5 .25 E5 .25 G5 .25 E5 .25 G5 .5 C5 .25|E5 .25 G5 .5 C5 .25 E5 .25 G5 .5 r .25|G5 .25 F#5 .25 G5 .25 F#5 .25 G5 .5 E5 .5|D5 .25 C#5 .25 D5 .25 C#5 .25 D5 .5 B4 .5|r .25 C5 .25 E5 .25 G5 .25 E5 .25 G5 .5 C5 .25|E5 .25 G5 .5 C5 .25 E5 .25 G5 .5 r .25|C6 .25 B5 .25 Bb5 .25 A5 .25 Ab5 .25 G5 .25 F#5 .25 F5 .25|E5 .5 G5 .5 C5 1',
          c: 'C C C G C C G C',
        },
      },
      order: ['M-', 'M', 'M+', 'M+'],
    },
    {
      id: 'susanna',
      lv: 1.2,
      title: 'Oh! Susanna',
      by: 'Stephen Foster, 1848',
      bpm: 160,
      bpb: 4,
      oct: 12,
      drive: 3.4,
      end: 'C',
      parts: {
        I: { m: 'r 3 C4 .5 D4 .5', c: 'G' },
        V: {
          m: 'E4 1 G4 1 G4 1.5 A4 .5|G4 1 E4 1 C4 1.5 D4 .5|E4 1 E4 1 D4 1 C4 1|D4 3 C4 .5 D4 .5|E4 1 G4 1 G4 1.5 A4 .5|G4 1 E4 1 C4 1.5 D4 .5|E4 1 E4 1 D4 1 D4 1|C4 4',
          c: 'C C C G C C G C',
        },
        C: {
          m: 'F4 2 A4 2|A4 2 G4 1 G4 1|E4 1 C4 1 D4 2|r 3 C4 .5 D4 .5|E4 1 G4 1 G4 1.5 A4 .5|G4 1 E4 1 C4 1.5 D4 .5|E4 1 E4 1 D4 1 D4 1|C4 4',
          c: 'F C G G C C G C',
        },
      },
      order: ['I-', 'V-', 'C', 'V', 'C+'],
    },
    {
      id: 'ballgame',
      lv: 1.2,
      title: 'Take Me Out to the Ball Game',
      by: 'Albert Von Tilzer, 1908',
      bpm: 180,
      bpb: 3,
      oct: 0,
      drive: 3.2,
      end: 'C',
      parts: {
        B: {
          m: 'C4 2 C5 1|A4 1 G4 1 E4 1|G4 3|D4 3|C4 2 C5 1|A4 1 G4 1 E4 1|G4 3|G4 2 A4 1|A4 1 G#4 1 A4 1|E4 1 F4 1 G4 1|A4 2 F4 1|D4 3|A4 2 A4 1|A4 1 B4 1 C5 1|D5 1 B4 1 A4 1|G4 1 E4 1 D4 1|C4 2 C5 1|A4 1 G4 1 E4 1|G4 3|D4 2 D4 1|C4 1 D4 1 E4 1|F4 1 G4 1 A4 1|G4 3|G4 2 C5 1|C5 1 C5 1 C5 1|C5 1 B4 1 A4 1|G4 1 F#4 1 G4 1|A4 3|B4 3|C5 3',
          c: 'C C C G C C G G A C F D D G G G C C C G C F C C C F G D G C',
        },
      },
      order: ['B-', 'B+'],
    },
    {
      id: 'birthday',
      lv: 1.2,
      title: 'Happy Birthday',
      by: 'Mildred and Patty Hill, 1893',
      bpm: 120,
      bpb: 3,
      oct: 0,
      drive: 3,
      end: 'C',
      parts: {
        H: {
          m: 'r 2 G4 .75 G4 .25|A4 1 G4 1 C5 1|B4 2 G4 .75 G4 .25|A4 1 G4 1 D5 1|C5 2 G4 .75 G4 .25|G5 1 E5 1 C5 1|B4 1 A4 1 F5 .75 F5 .25|E5 1 C5 1 D5 1|C5 3',
          c: 'C C G G C C G,F C,G C',
        },
      },
      order: ['H-', 'H', 'H+'],
    },
    {
      id: 'canon',
      lv: 1.0,
      title: 'Canon in D',
      by: 'Johann Pachelbel, about 1690',
      bpm: 100,
      bpb: 4,
      oct: 0,
      drive: 2.6,
      end: 'D',
      parts: {
        A: { m: 'F#5 2 E5 2|D5 2 C#5 2|B4 2 A4 2|B4 2 C#5 2', c: 'D,A B,F# G,D G,A' },
        B: { m: 'D5 2 C#5 2|B4 2 A4 2|G4 2 F#4 2|G4 2 E4 2', c: 'D,A B,F# G,D G,A' },
        C: {
          m: 'D4 1 F#4 1 A4 1 G4 1|F#4 1 D4 1 F#4 1 E4 1|D4 1 B3 1 D4 1 A4 1|G4 1 B4 1 A4 1 G4 1',
          c: 'D,A B,F# G,D G,A',
        },
        D: {
          m: 'D5 .5 C#5 .5 D5 .5 A4 .5 F#4 .5 A4 .5 D5 .5 E5 .5|F#5 .5 E5 .5 D5 .5 F#5 .5 E5 .5 D5 .5 C#5 .5 E5 .5|D5 .5 C#5 .5 B4 .5 D5 .5 C#5 .5 B4 .5 A4 .5 G4 .5|F#4 .5 E4 .5 G4 .5 F#4 .5 E4 .5 G4 .5 A4 1',
          c: 'D,A B,F# G,D G,A',
        },
        E: { m: 'D5 4', c: 'D' },
      },
      order: ['A-', 'B-', 'C', 'D', 'C+', 'D+', 'A+', 'E+'],
    },
    {
      id: 'swan',
      lv: 1.0,
      title: 'Swan Lake',
      by: 'Pyotr Ilyich Tchaikovsky, 1877',
      bpm: 100,
      bpb: 4,
      oct: 12,
      drive: 4.5,
      minor: 1,
      end: 'B',
      parts: {
        S: {
          m: 'F#4 4|B3 .5 C#4 .5 D4 .5 E4 .5 F#4 1.5 D4 .5|F#4 1.5 D4 .5 F#4 1.5 B3 .5|D4 .5 B3 .5 G3 .5 D4 .5 B3 2',
          c: 'B B D G,B',
        },
      },
      order: ['S-', 'S-', 'S', 'S^', 'S+', 'S^+'],
    },
    {
      id: 'danube',
      lv: 1.1,
      title: 'The Blue Danube',
      by: 'Johann Strauss II, 1866',
      bpm: 180,
      bpb: 3,
      oct: -12,
      drive: 2.8,
      end: 'D',
      parts: {
        W: {
          m: 'D4 1 D4 1 F#4 1|A4 3|r 1 A5 1 A5 1|r 1 F#5 1 F#5 1|D4 1 D4 1 F#4 1|A4 3|r 1 A5 1 A5 1|r 1 G5 1 G5 1|C#4 1 C#4 1 E4 1|B4 3|r 1 B5 1 B5 1|r 1 G5 1 G5 1|C#4 1 C#4 1 E4 1|B4 3|r 1 B5 1 B5 1|r 1 F#5 1 F#5 1|D4 1 F#4 1 A4 1|D5 3|r 1 D6 1 D6 1|r 1 A5 1 A5 1|D4 1 F#4 1 A4 1|D5 3|r 1 D6 1 D6 1|r 1 B5 1 B5 1|E4 1 G4 1 B4 1|B4 3|A4 1.5 F#4 .5 D4 1|D4 3',
          c: 'D D D D D D A A A E E A A E E D D D D D D D D G E E A D',
        },
      },
      order: ['W-', 'W+'],
    },
  ];

  // Rhythm Rock: a song becomes notes to hit
  const MINGAP = 0.18;
  function build(song) {
    const bpb = song.bpb,
      secs = [];
    for (const tok of song.order) {
      const part = song.parts[tok[0]],
        mods = tok.slice(1);
      secs.push({
        p: part,
        feel: mods.includes('+') ? 'big' : mods.includes('-') ? 'soft' : part.f || 'full',
        tr: (song.oct || 0) + (mods.split('^').length - 1) * 12,
        ch: part.c.trim().split(/\s+/),
      });
    }
    const barCount = 1 + secs.reduce((a, s) => a + s.ch.length, 0) + 1;
    const spb = [],
      beatTimes = [];
    let t = 0;
    for (let b = 0; b < barCount; b++) {
      const bpm = song.bpm2
        ? song.bpm + (song.bpm2 - song.bpm) * Math.min(1, Math.max(0, (b - 1) / Math.max(1, barCount - 3)))
        : song.bpm;
      spb[b] = 60 / bpm;
      beatTimes[b] = t;
      t += bpb * spb[b];
    }
    const tAt = (bar, beat) => {
      const k = Math.floor(beat / bpb + 1e-9),
        b = Math.min(barCount - 1, bar + k);
      return beatTimes[b] + (beat - k * bpb) * spb[b];
    };
    const events = [],
      mel = [];
    const addEvent = (bar, beat, k, v, bus, o) => {
      events.push(Object.assign({ t: tAt(bar, beat), k, v, b: bus }, o || {}));
    };
    /* count-in */
    for (let i = 0; i < bpb; i++) addEvent(0, i, 'stick', i ? 0.55 : 0.7, 'dr');
    let bar = 1;
    secs.forEach((sec, si) => {
      const toks = sec.p.m.replace(/\|/g, ' ').trim().split(/\s+/);
      let beat = 0;
      for (let i = 0; i < toks.length; i += 2) {
        const n = toks[i],
          d = +toks[i + 1];
        if (n !== 'r') {
          const startTime = tAt(bar, beat),
            t1 = tAt(bar, beat + d);
          mel.push({ t: startTime, d: t1 - startTime, m: mid(n) + sec.tr });
        }
        beat += d;
      }
      const count = sec.ch.length;
      for (let k = 0; k < count; k++) {
        const B = bar + k,
          last = k === count - 1 && si < secs.length - 1,
          first = k === 0,
          parts = sec.ch[k].split(','),
          half = bpb / parts.length;
        drums(addEvent, B, bpb, sec.feel, first, last, song, sec, k);
        parts.forEach((part, pi) => comp(addEvent, B, pi * half, half, rootPc(part), sec.feel, bpb, spb[B]));
      }
      bar += count;
    });
    /* ending hit */
    const er = rootPc(song.end);
    addEvent(bar, 0, 'crash', 0.9, 'dr');
    addEvent(bar, 0, 'kick', 1, 'dr');
    addEvent(bar, 0, 'B' + broot(er), 0.9, 'bs', { d: spb[bar] * bpb * 1.2 });
    addEvent(bar, 0, 'PL' + groot(er), 1, 'gl', { d: spb[bar] * bpb * 1.5 });
    addEvent(bar, 0, 'PR' + groot(er), 1, 'gr', { d: spb[bar] * bpb * 1.5 });
    events.sort((a, b) => a.t - b.t);
    /* chart: every melody note far enough from the last charted one becomes a gem; the rest play by themselves */
    const notes = [];
    let lastT = -9,
      ci = -1;
    for (const n of mel) {
      if (n.t - lastT >= MINGAP) {
        notes.push({ t: n.t, d: n.d, m: n.m, s: 0 });
        lastT = n.t;
        ci = notes.length - 1;
      } else {
        events.push({ t: n.t, k: 'L' + n.m, v: 0.85 * (song.lv || 1), b: 'ld', d: n.d, dep: ci });
      }
    }
    events.sort((a, b) => a.t - b.t);
    for (let i = 0; i < notes.length; i++) {
      const note = notes[i];
      let lo = 1e9,
        hi = -1e9;
      for (let j = Math.max(0, i - 6); j <= Math.min(notes.length - 1, i + 6); j++) {
        lo = Math.min(lo, notes[j].m);
        hi = Math.max(hi, notes[j].m);
      }
      if (hi - lo < 5) {
        const c = (hi + lo) / 2;
        lo = c - 2.5;
        hi = c + 2.5;
      }
      let l = Math.round(((note.m - lo) / (hi - lo)) * 4);
      l = Math.max(0, Math.min(4, l));
      if (i) {
        const p = notes[i - 1],
          d = note.m - p.m;
        if (!d) l = p.l;
        else if (Math.sign(l - p.l) !== Math.sign(d)) {
          l = p.l + Math.sign(d);
          if (l < 0 || l > 4) l = p.l - Math.sign(d);
        }
      }
      note.l = l;
    }
    const lastN = mel[mel.length - 1];
    const beats = [];
    for (let b = 0; b < barCount; b++) for (let i = 0; i < bpb; i++) beats.push([beatTimes[b] + i * spb[b], i === 0]);
    return {
      beats,
      notes,
      ev: events,
      len: Math.max(lastN.t + lastN.d, beatTimes[barCount - 1]) + 1.6,
      intro: beatTimes[1],
      spb0: spb[0],
      bpb,
      song,
      keys: need(events, notes),
    };
  }
  const broot = pc => 33 + ((pc - 9 + 12) % 12); // bass A1..G#2
  const groot = pc => 40 + ((pc - 4 + 12) % 12); // guitar E2..D#3

  // Rhythm Rock: drums and chords
  function drums(addEvent, bar, bpb, feel, first, last, song, sec, k) {
    const soft = feel === 'soft',
      big = feel === 'big';
    if (first && !soft) addEvent(bar, 0, 'crash', big ? 0.85 : 0.6, 'dr');
    const fillFrom = last ? bpb - 1 : 1e9;
    if (bpb === 4) {
      const K = soft ? [0, 2] : big ? [0, 1.5, 2, 2.5] : [0, 2, 2.5],
        Sn = soft ? [] : [1, 3];
      K.forEach(b => b < fillFrom && addEvent(bar, b, 'kick', b % 2 ? 0.75 : 1, 'dr'));
      Sn.forEach(b => b < fillFrom && addEvent(bar, b, 'snare', 0.95, 'dr'));
      if (soft) {
        addEvent(bar, 1, 'stick', 0.35, 'dr');
        addEvent(bar, 3, 'stick', 0.35, 'dr');
      }
      for (let b = 0; b < fillFrom && b < bpb; b += 0.5)
        addEvent(bar, b, big && b % 1 ? 'ohat' : 'hat', b % 1 ? 0.55 : 0.8, 'dr');
    } else if (bpb === 3) {
      const K = soft ? [0] : [0, 1.5];
      K.forEach(b => b < fillFrom && addEvent(bar, b, 'kick', 1, 'dr'));
      if (!soft) {
        addEvent(bar, 1, 'snare', 0.55, 'dr');
        if (fillFrom > 2) addEvent(bar, 2, 'snare', 0.9, 'dr');
      } else addEvent(bar, 2, 'stick', 0.35, 'dr');
      for (let b = 0; b < fillFrom && b < bpb; b += 0.5)
        addEvent(bar, b, big && b % 1 ? 'ohat' : 'hat', b % 1 ? 0.5 : 0.8, 'dr');
    } else {
      addEvent(bar, 0, 'kick', 1, 'dr');
      if (!soft && fillFrom > 1) addEvent(bar, 1, 'snare', 0.95, 'dr');
      if (big) addEvent(bar, 0.5, 'kick', 0.7, 'dr');
      for (let b = 0; b < fillFrom && b < bpb; b += 0.5)
        addEvent(bar, b, big && b % 1 ? 'ohat' : 'hat', b % 1 ? 0.55 : 0.8, 'dr');
    }
    if (last) {
      const st = bpb - 1;
      for (let i = 0; i < 4; i++) addEvent(bar, st + i * 0.25, 'snare', 0.45 + i * 0.17, 'dr');
      addEvent(bar, st, 'kick', 0.8, 'dr');
    }
    if (song.bells && !soft) for (let b = 0; b < bpb; b += 0.5) addEvent(bar, b, 'bells', b % 1 ? 0.5 : 0.8, 'dr');
    else if (song.bells) for (let b = 0; b < bpb; b++) addEvent(bar, b, 'bells', 0.6, 'dr');
  }
  function comp(addEvent, B, b0, len, pc, feel, bpb, spb) {
    const br = broot(pc),
      gr = groot(pc);
    if (feel === 'soft') {
      addEvent(B, b0, 'B' + br, 0.8, 'bs', { d: len * spb * 0.95 });
      addEvent(B, b0, 'PL' + gr, 0.55, 'gl', { d: len * spb });
      addEvent(B, b0, 'PR' + gr, 0.55, 'gr', { d: len * spb });
      return;
    }
    for (let b = 0; b < len - 1e-6; b += 0.5) {
      const on = b === 0;
      addEvent(B, b0 + b, 'B' + (feel === 'big' && b % 1 && (b0 + b) % 2 >= 1 ? br + 12 : br), on ? 0.95 : 0.8, 'bs', {
        d: spb * 0.45,
      });
      if (on) {
        addEvent(B, b0 + b, 'PL' + gr, 0.9, 'gl', { d: spb * Math.min(len, 1) * 0.98 });
        addEvent(B, b0 + b, 'PR' + gr, 0.9, 'gr', { d: spb * Math.min(len, 1) * 0.98, dl: 0.012 });
      } else if (feel === 'big' || b >= 1) {
        addEvent(B, b0 + b, 'ML' + gr, b % 1 ? 0.6 : 0.8, 'gl');
        addEvent(B, b0 + b, 'MR' + gr, b % 1 ? 0.6 : 0.8, 'gr', { dl: 0.01 });
      }
    }
  }
  function need(ev, notes) {
    const s = new Set(ev.map(e => e.k));
    notes.forEach(note => s.add('L' + note.m));
    s.add('buzz');
    return [...s];
  }

  // Rhythm Rock: how a string sounds
  /* synthesis (plucked strings by Karplus-Strong, drums by hand) */
  const rng = seed => {
    let s = seed >>> 0 || 1;
    return () => {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5;
      s >>>= 0;
      return s / 4294967296;
    };
  };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function ks(sampleRate, f, dur, t60, bright, pick, random) {
    const n = Math.max(8, Math.floor(sampleRate * dur)),
      y = new Float32Array(n),
      P = sampleRate / f,
      D = P - 0.5,
      wholeDelay = Math.floor(D),
      fr = D - wholeDelay,
      length = Math.min(n, wholeDelay + 2);
    const e = new Float32Array(length);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      lp += (random() * 2 - 1 - lp) * bright;
      e[i] = lp;
    }
    const pk = Math.max(1, Math.round(pick * P));
    let mean = 0;
    for (let i = 0; i < length; i++) {
      y[i] = e[i] - (i >= pk ? e[i - pk] : 0);
      mean += y[i];
    }
    mean /= length;
    let mx = 1e-9;
    for (let i = 0; i < length; i++) {
      y[i] -= mean;
      mx = Math.max(mx, Math.abs(y[i]));
    }
    for (let i = 0; i < length; i++) y[i] /= mx;
    const g = Math.pow(0.001, 1 / (f * t60));
    for (let i = length; i < n; i++) {
      const a = y[i - wholeDelay] * (1 - fr) + y[i - wholeDelay - 1] * fr,
        b = y[i - wholeDelay - 1] * (1 - fr) + (i - wholeDelay - 2 >= 0 ? y[i - wholeDelay - 2] : 0) * fr;
      y[i] = g * 0.5 * (a + b);
    }
    return y;
  }
  const norm = (y, pk) => {
    let m = 1e-9;
    for (let i = 0; i < y.length; i++) m = Math.max(m, Math.abs(y[i]));
    const k = (pk || 1) / m;
    for (let i = 0; i < y.length; i++) y[i] *= k;
    return y;
  };
  const drive = (y, d) => {
    const k = 1 / Math.tanh(d);
    for (let i = 0; i < y.length; i++) y[i] = Math.tanh(d * y[i]) * k;
    return y;
  };
  const fadeEnd = (y, sampleRate, ms) => {
    const n = Math.min(y.length, Math.floor(sampleRate * (ms || 0.02)));
    for (let i = 0; i < n; i++) y[y.length - 1 - i] *= i / n;
    return y;
  };
  const hp1 = (y, sampleRate, fc) => {
    const rc = 1 / (2 * Math.PI * fc),
      dt = 1 / sampleRate,
      a = rc / (rc + dt);
    let py = 0,
      px = 0;
    for (let i = 0; i < y.length; i++) {
      const x = y[i];
      py = a * (py + x - px);
      px = x;
      y[i] = py;
    }
    return y;
  };
  const lowPass = (y, sampleRate, fc) => {
    const a = 1 - Math.exp((-2 * Math.PI * fc) / sampleRate);
    let p = 0;
    for (let i = 0; i < y.length; i++) {
      p += (y[i] - p) * a;
      y[i] = p;
    }
    return y;
  };

  // Rhythm Rock: the instruments
  function synth(key, sampleRate, options) {
    const random = rng(key.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7));
    const T = x => new Float32Array(Math.floor(sampleRate * x));
    const k0 = key[0],
      m = +key.replace(/^[A-Z]+/, '');
    if (key === 'kick') {
      const y = T(0.42);
      let phase = 0;
      for (let i = 0; i < y.length; i++) {
        const t = i / sampleRate,
          f = 46 + 120 * Math.exp(-t / 0.028);
        phase += (2 * Math.PI * f) / sampleRate;
        y[i] = Math.sin(phase) * Math.exp(-t / 0.2) + (random() * 2 - 1) * Math.exp(-t / 0.0025) * 0.35;
      }
      return fadeEnd(norm(drive(y, 1.6), 0.95), sampleRate);
    }
    if (key === 'snare') {
      const y = T(0.3),
        nz = T(0.3);
      for (let i = 0; i < nz.length; i++) nz[i] = random() * 2 - 1;
      hp1(nz, sampleRate, 1400);
      lowPass(nz, sampleRate, 9000);
      for (let i = 0; i < y.length; i++) {
        const t = i / sampleRate;
        y[i] =
          nz[i] * Math.exp(-t / 0.075) * 0.9 +
          Math.sin(2 * Math.PI * 188 * t) * Math.exp(-t / 0.05) * 0.6 +
          Math.sin(2 * Math.PI * 330 * t) * Math.exp(-t / 0.03) * 0.25;
      }
      return fadeEnd(norm(drive(y, 1.3), 0.9), sampleRate);
    }
    if (key === 'hat' || key === 'ohat' || key === 'crash') {
      const L = key === 'crash' ? 2.2 : key === 'ohat' ? 0.35 : 0.09,
        dec = key === 'crash' ? 0.6 : key === 'ohat' ? 0.11 : 0.022,
        y = T(L),
        F = [205.3, 304.4, 369.6, 522.7, 540, 800].map(f => f * (key === 'crash' ? 1.7 : 2.4));
      const ph = F.map(() => random());
      for (let i = 0; i < y.length; i++) {
        const t = i / sampleRate;
        let s = 0;
        for (let j = 0; j < 6; j++) s += (ph[j] + F[j] * t) % 1 < 0.5 ? 1 : -1;
        y[i] = (s / 6) * 0.6 + (random() * 2 - 1) * 0.7;
      }
      hp1(hp1(y, sampleRate, 6500), sampleRate, 5000);
      if (key === 'crash') lowPass(y, sampleRate, 14000);
      for (let i = 0; i < y.length; i++) {
        const t = i / sampleRate;
        y[i] *= Math.exp(-t / dec) * (key === 'crash' ? 1 + 2 * Math.exp(-t / 0.02) : 1);
      }
      return fadeEnd(norm(y, 0.8), sampleRate, 0.03);
    }
    if (key === 'stick') {
      const y = T(0.07);
      for (let i = 0; i < y.length; i++) {
        const t = i / sampleRate;
        y[i] =
          Math.sin(2 * Math.PI * 1750 * t) * Math.exp(-t / 0.012) +
          Math.sin(2 * Math.PI * 2900 * t) * Math.exp(-t / 0.006) * 0.4 +
          (random() * 2 - 1) * Math.exp(-t / 0.003) * 0.4;
      }
      return fadeEnd(norm(y, 0.8), sampleRate);
    }
    if (key === 'bells') {
      const y = T(0.16),
        F = [5100, 6650, 7800, 9300, 10900];
      for (const off of [0, 0.009, 0.019, 0.031]) {
        const a = 1 - off * 18,
          ph = F.map(() => random() * 6.28);
        for (let i = Math.floor(off * sampleRate); i < y.length; i++) {
          const t = i / sampleRate - off;
          let s = 0;
          for (let j = 0; j < 5; j++) s += Math.sin(ph[j] + 2 * Math.PI * F[j] * (t + off));
          y[i] += (s / 5) * a * Math.exp(-t / 0.035) + (random() * 2 - 1) * 0.25 * a * Math.exp(-t / 0.01);
        }
      }
      hp1(y, sampleRate, 4000);
      return fadeEnd(norm(y, 0.7), sampleRate);
    }
    if (key === 'buzz') {
      const y = norm(ks(sampleRate, hz(40), 0.22, 0.06, 0.9, 0.08, random), 1);
      for (let i = 0; i < y.length; i++) y[i] += (random() * 2 - 1) * 0.3 * Math.exp(-i / sampleRate / 0.03);
      return fadeEnd(norm(drive(y, 6), 0.6), sampleRate);
    }
    if (k0 === 'L') {
      const f = hz(m),
        y = norm(ks(sampleRate, f, options.ld || 2.4, 3.6, 0.8, 0.13, random));
      hp1(y, sampleRate, 180);
      norm(y);
      drive(y, options.drive || 4);
      lowPass(y, sampleRate, 7000);
      return fadeEnd(norm(y, 0.9), sampleRate, 0.05);
    }
    if (k0 === 'B') {
      const f = hz(m),
        y = norm(ks(sampleRate, f, 1.6, 1.8, 0.3, 0.22, random));
      for (let i = 0; i < y.length; i++) {
        const t = i / sampleRate;
        y[i] = y[i] * 0.8 + Math.sin(2 * Math.PI * f * t) * 0.55 * Math.exp(-t / 0.9) * Math.min(1, t / 0.004);
      }
      return fadeEnd(norm(drive(norm(y), 1.6), 0.9), sampleRate, 0.05);
    }
    if (key[0] === 'P' || key[0] === 'M') {
      const mute = key[0] === 'M',
        dur = mute ? 0.28 : 2,
        y = new Float32Array(Math.floor(sampleRate * dur));
      [
        [0, 1],
        [7, 0.8],
        [12, 0.6],
      ]
        .slice(0, mute ? 2 : 3)
        .forEach(([iv, a], si) => {
          const s = ks(sampleRate, hz(m + iv), dur, mute ? 0.09 : 2.4, mute ? 0.35 : 0.6, 0.17, random),
            off = Math.floor(sampleRate * 0.006 * si);
          for (let i = 0; i + off < y.length; i++) y[i + off] += s[i] * a;
        });
      norm(y);
      hp1(y, sampleRate, mute ? 110 : 90);
      norm(y);
      drive(y, mute ? 5 : 7);
      lowPass(y, sampleRate, 5200);
      lowPass(y, sampleRate, 7000);
      return fadeEnd(norm(y, 0.85), sampleRate, mute ? 0.03 : 0.06);
    }
    return null;
  }
  function irBuf(ctx) {
    const sampleRate = ctx.sampleRate,
      n = Math.floor(sampleRate * 1.8),
      buffer = ctx.createBuffer(2, n, sampleRate);
    for (let c = 0; c < 2; c++) {
      const samples = buffer.getChannelData(c),
        R = rng(91 + c);
      let p = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sampleRate,
          a = 1 - Math.exp((-2 * Math.PI * (9000 * Math.exp(-t / 0.5) + 400)) / sampleRate);
        p += (R() * 2 - 1 - p) * a;
        samples[i] = p * Math.exp(-t / 0.42) * (t < 0.012 ? t / 0.012 : 1);
      }
    }
    return buffer;
  }
  const CACHE = {};
  function bufs(ctx, keys, o) {
    const sampleRate = ctx.sampleRate,
      B = {};
    for (const k of keys) {
      const ck = sampleRate + k + (k[0] === 'L' ? '|' + (o.drive || 4) : '');
      let b = CACHE[ck];
      if (!b) {
        const y = synth(k, sampleRate, o);
        if (!y) continue;
        b = ctx.createBuffer(1, y.length, sampleRate);
        b.getChannelData(0).set(y);
        CACHE[ck] = b;
      }
      B[k] = b;
    }
    return B;
  }

  // Rhythm Rock: all together
  /* mixer: master -> compressor -> out, with a room reverb and a lead echo */
  function mixer(ctx, dest, spb) {
    const audio = ctx,
      gain = audio.createGain();
    gain.gain.value = 0.62;
    const dynamicsCompressor = audio.createDynamicsCompressor();
    dynamicsCompressor.threshold.value = -18;
    dynamicsCompressor.knee.value = 8;
    dynamicsCompressor.ratio.value = 4;
    dynamicsCompressor.attack.value = 0.003;
    dynamicsCompressor.release.value = 0.22;
    gain.connect(dynamicsCompressor);
    dynamicsCompressor.connect(dest || audio.destination);
    const rv = audio.createConvolver();
    rv.buffer = irBuf(audio);
    const rg = audio.createGain();
    rg.gain.value = 0.5;
    rv.connect(rg);
    rg.connect(gain);
    const pan = (node, p) => {
      if (audio.createStereoPanner) {
        const stereoPanner = audio.createStereoPanner();
        stereoPanner.pan.value = p;
        node.connect(stereoPanner);
        return stereoPanner;
      }
      return node;
    };
    const bus = (vol, p, send, filt) => {
      const g = audio.createGain();
      g.gain.value = vol;
      let n = g;
      for (const [type, f, q, gain] of filt || []) {
        const filter = audio.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = f;
        if (q != null) filter.Q.value = q;
        if (gain != null) filter.gain.value = gain;
        n.connect(filter);
        n = filter;
      }
      const out = pan(n, p);
      out.connect(gain);
      if (send) {
        const gain = audio.createGain();
        gain.gain.value = send;
        n.connect(gain);
        gain.connect(rv);
      }
      return g;
    };
    const ld = bus(1.25, 0, 0.22, [
      ['highpass', 150, 0.7],
      ['peaking', 2400, 1, 3],
      ['lowpass', 6500, 0.7],
    ]);
    const delay = audio.createDelay(1.5);
    delay.delayTime.value = Math.min(1.4, spb * 0.75);
    const fb = audio.createGain();
    fb.gain.value = 0.28;
    const dlf = audio.createBiquadFilter();
    dlf.type = 'lowpass';
    dlf.frequency.value = 2600;
    const wet = audio.createGain();
    wet.gain.value = 0.16;
    ld.connect(delay);
    delay.connect(dlf);
    dlf.connect(fb);
    fb.connect(delay);
    dlf.connect(wet);
    pan(wet, 0.25).connect(gain);
    return {
      ctx: audio,
      m: gain,
      cp: dynamicsCompressor,
      rv,
      B: {},
      bus: {
        dr: bus(0.62, 0, 0.1, [['lowshelf', 110, null, -5]]),
        bs: bus(0.36, 0, 0, [
          ['highpass', 38, 0.7],
          ['lowpass', 1800, 0.7],
        ]),
        gl: bus(0.34, -0.55, 0.05, [
          ['peaking', 250, 1, -3],
          ['lowpass', 4800, 0.7],
        ]),
        gr: bus(0.34, 0.55, 0.05, [
          ['peaking', 250, 1, -3],
          ['lowpass', 4800, 0.7],
        ]),
        ld,
      },
    };
  }
  function play(X, k, when, vol, bus, dur, vib) {
    const b = X.B[k];
    if (!b) return null;
    const ctx = X.ctx,
      source = ctx.createBufferSource(),
      gain = ctx.createGain();
    source.buffer = b;
    gain.gain.value = vol;
    source.connect(gain);
    gain.connect(X.bus[bus]);
    if (vib && dur > 0.45 && source.playbackRate.setValueCurveAtTime) {
      const n = 64,
        cur = new Float32Array(n),
        len = dur - 0.25;
      for (let i = 0; i < n; i++) {
        const t = (i / (n - 1)) * len;
        cur[i] = 1 + 0.0045 * Math.min(1, t / 0.3) * Math.sin(2 * Math.PI * 5.5 * t);
      }
      attempt(() => source.playbackRate.setValueCurveAtTime(cur, when + 0.25, len));
    }
    source.start(when);
    if (dur) {
      const e = when + Math.min(dur, b.duration);
      gain.gain.setValueAtTime(vol, e);
      gain.gain.linearRampToValueAtTime(0, e + 0.06);
      source.stop(e + 0.08);
    }
    return { s: source, g: gain };
  }
  function evPlay(sound, e, when) {
    play(sound, e.k, when + (e.dl || 0), e.v, e.b, e.d || 0, e.b === 'ld');
  }
  /* offline preview: the whole song with every note hit (used for the song picker previews) */
  async function render(song, sr, only) {
    const P = build(song),
      len = P.len + 1,
      offlineAudioContext = new OfflineAudioContext(2, Math.ceil(sr * len), sr),
      X = mixer(offlineAudioContext, null, P.spb0);
    X.B = bufs(offlineAudioContext, P.keys, { drive: song.drive, ld: 2.6 });
    const startTime = 0.2;
    for (const e of P.ev) if (!only || only === e.b) evPlay(X, e, startTime + e.t);
    if (!only || only === 'ld')
      for (const note of P.notes) play(X, 'L' + note.m, startTime + note.t, 0.85 * (song.lv || 1), 'ld', note.d, 1);
    return { buf: await offlineAudioContext.startRendering(), P };
  }

  // Rhythm Rock: what other files may ask for
  // Christmas songs come first from the middle of November to New Year's Day and last in the rest of the year (only the list changes, never a song's number)
  const CAROLS = ['jingle', 'deck', 'carol', 'joy', 'silent', 'wish'];
  const songOrder = () => {
    const now = new Date(),
      season =
        now.getMonth() === 11 ||
        (now.getMonth() === 10 && now.getDate() >= 15) ||
        (now.getMonth() === 0 && now.getDate() === 1),
      all = SONGS.map((so, i) => i);
    return season
      ? all
      : [...all.filter(i => !CAROLS.includes(SONGS[i].id)), ...all.filter(i => CAROLS.includes(SONGS[i].id))];
  };
  window.RhythmEngine = { SONGS, songOrder, build, bufs, mixer, play, evPlay, render, MINGAP };
})();
// Rhythm Rock: notes as a short text
window.rkPack = notes => notes.map(note => note.t.toFixed(2) + ',' + note.l).join(';');
window.rkUnpack = s =>
  String(s || '')
    .split(';')
    .filter(Boolean)
    .map(p => {
      const [t, l] = p.split(',');
      return { t: +t, l: +l };
    });

// Rhythm Rock: Easy, Medium and Hard
/*
 * levels: Easy = 3 frets and room to breathe, Medium = the chart, Hard = chords on the big notes and
 * extra notes in long gaps. Same on TV, phones and server.
 */
window.rkDiff = function (notes, d) {
  if (d === 'e') {
    const o = [];
    for (const note of notes) {
      if (o.length && note.t - o[o.length - 1].t < 0.42) continue;
      o.push(Object.assign({}, note, { l: [0, 1, 1, 2, 2][note.l] }));
    }
    return o;
  }
  if (d !== 'h') return notes;
  const o = [];
  for (let i = 0; i < notes.length; i++) {
    const note = notes[i],
      pv = i ? note.t - notes[i - 1].t : 9,
      nx = i < notes.length - 1 ? notes[i + 1].t - note.t : 9;
    o.push(note);
    if (pv >= 0.5 && nx >= 0.3 && i % 2 === 0)
      o.push(Object.assign({}, note, { l: note.l <= 2 ? note.l + 2 : note.l - 2, ch: 1 }));
    if (nx >= 0.75 && i < notes.length - 1) {
      const m = notes[i + 1];
      o.push({
        t: +((note.t + m.t) / 2).toFixed(3),
        l:
          m.l === note.l
            ? (note.l + 1) % 5
            : Math.round((note.l + m.l) / 2) === note.l
              ? m.l
              : Math.round((note.l + m.l) / 2),
        m: note.m,
        d: note.d,
        x: 1,
      });
    }
  }
  return o.sort((a, b) => a.t - b.t || a.l - b.l);
};

(() => {
  // Rhythm Rock: which notes are in a sound
  /*
   * Own-song chart maker beat tracking that follows the song, notes on its real hits, louder parts
   * busier, lanes follow the tune. Runs on the device.
   */
  function fft(pre, im) {
    const count = pre.length;
    for (let i = 1, j = 0; i < count; i++) {
      let b = count >> 1;
      for (; j & b; b >>= 1) j ^= b;
      j ^= b;
      if (i < j) {
        let t = pre[i];
        pre[i] = pre[j];
        pre[j] = t;
        t = im[i];
        im[i] = im[j];
        im[j] = t;
      }
    }
    for (let len = 2; len <= count; len <<= 1) {
      const a = (-2 * Math.PI) / len,
        wr = Math.cos(a),
        wi = Math.sin(a);
      for (let i = 0; i < count; i += len) {
        let cr = 1,
          ci = 0;
        for (let j = 0; j < len / 2; j++) {
          const k = i + j,
            l = k + len / 2,
            xr = pre[l] * cr - im[l] * ci,
            xi = pre[l] * ci + im[l] * cr;
          pre[l] = pre[k] - xr;
          im[l] = im[k] - xi;
          pre[k] += xr;
          im[k] += xi;
          const t = cr * wr - ci * wi;
          ci = cr * wi + ci * wr;
          cr = t;
        }
      }
    }
  }

  // Rhythm Rock: how loud a song is
  const idle = () => new Promise(r => setTimeout(r, 0));
  const hann = n => {
    const w = new Float32Array(n);
    for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
    return w;
  };
  function envelope(fl, fps) {
    /* half-wave flux minus a moving mean, scaled so its 95th percentile is 1 */
    const count = fl.length,
      w = Math.max(1, Math.round(fps * 0.15)),
      o = new Float32Array(count);
    const cs = new Float64Array(count + 1);
    for (let i = 0; i < count; i++) cs[i + 1] = cs[i] + fl[i];
    for (let i = 0; i < count; i++) {
      const a = Math.max(0, i - w * 2),
        b = Math.min(count, i + w + 1);
      o[i] = Math.max(0, fl[i] - (cs[b] - cs[a]) / (b - a));
    }
    const srt = Array.from(o)
        .filter(v => v > 0)
        .sort((a, b) => a - b),
      p = srt.length ? srt[Math.floor(srt.length * 0.95)] : 1;
    for (let i = 0; i < count; i++) o[i] /= p || 1;
    return o;
  }

  // Rhythm Rock: finds the beat of your own song, and notes to hit
  async function analyze(buf, prog) {
    prog = prog || (() => {});
    const sr0 = buf.sampleRate,
      ds = Math.max(1, Math.round(sr0 / 11025)),
      rate = sr0 / ds,
      ch = [];
    for (let c = 0; c < Math.min(2, buf.numberOfChannels); c++) ch.push(buf.getChannelData(c));
    const dur = buf.duration,
      useDur = Math.min(dur, 330),
      N = Math.floor(useDur * rate),
      x = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let s = 0;
      const o = i * ds;
      for (const d of ch) for (let k = 0; k < ds; k++) s += d[o + k] || 0;
      x[i] = s / (ds * ch.length);
    }
    const windowSize = 1024,
      H = 128,
      fps = rate / H,
      frameCount = Math.max(0, Math.floor((N - windowSize) / H)),
      win = hann(windowSize),
      nb = windowSize / 2,
      bin = rate / windowSize;
    const B = [
      [Math.max(1, Math.round(30 / bin)), Math.round(160 / bin)],
      [Math.round(160 / bin) + 1, Math.round(2500 / bin)],
      [Math.round(2500 / bin) + 1, nb - 1],
    ];
    const fl = [new Float32Array(frameCount), new Float32Array(frameCount), new Float32Array(frameCount)],
      rms = new Float32Array(frameCount),
      prev = new Float32Array(nb),
      re = new Float32Array(windowSize),
      im = new Float32Array(windowSize);
    for (let f = 0; f < frameCount; f++) {
      const o = f * H;
      let e = 0;
      for (let i = 0; i < windowSize; i++) {
        const v = x[o + i];
        e += v * v;
        re[i] = v * win[i];
        im[i] = 0;
      }
      rms[f] = Math.sqrt(e / windowSize);
      fft(re, im);
      for (let b = 0; b < 3; b++) {
        let s = 0;
        for (let k = B[b][0]; k <= B[b][1]; k++) {
          const m = Math.log(1 + 100 * Math.hypot(re[k], im[k])),
            d = m - prev[k];
          if (d > 0) s += d;
          prev[k] = m;
        }
        fl[b][f] = s;
      }
      if (f % 600 === 599) {
        prog((f / frameCount) * 0.6);
        await idle();
      }
    }
    const envelopes = fl.map(a => envelope(a, fps)),
      on = new Float32Array(frameCount);
    for (let f = 0; f < frameCount; f++) on[f] = 0.4 * envelopes[0][f] + 0.4 * envelopes[1][f] + 0.2 * envelopes[2][f];
    /* tempo: autocorrelation, also rewarding the double and half lags, leaning toward 90-150 bpm */
    const correlate = L => {
      let s = 0;
      const a = Math.floor(L),
        u = L - a;
      for (let f = a + 1; f < frameCount; f++) s += on[f] * (on[f - a] * (1 - u) + on[f - a - 1] * u);
      return s / (frameCount - L);
    };
    let best = -1,
      per = fps / 2;
    const lo = (fps * 60) / 200,
      hi = (fps * 60) / 60;
    for (let L = lo; L <= hi; L += 0.5) {
      const bpm = (60 * fps) / L,
        s = (correlate(L) + 0.35 * correlate(2 * L)) * Math.exp(-0.5 * Math.pow(Math.log2(bpm / 125) / 0.95, 2));
      if (s > best) {
        best = s;
        per = L;
      }
    }
    /* a waltz often looks like a slower beat: if two-thirds of the period fits nearly as well, it is the real beat */
    {
      const L3 = per / 1.5,
        b3 = (60 * fps) / L3;
      if (b3 <= 190 && correlate(L3) >= 0.8 * correlate(per)) per = L3;
    }
    /* a very slow beat is usually half the real one */
    {
      const L2 = per / 2;
      if ((60 * fps) / per < 92 && correlate(L2) >= 0.55 * correlate(per)) per = L2;
    }
    {
      let bs = -1,
        p0 = per;
      for (let L = p0 - 1; L <= p0 + 1; L += 0.05) {
        const s = correlate(L) + 0.5 * correlate(2 * L);
        if (s > bs) {
          bs = s;
          per = L;
        }
      }
    }
    prog(0.68);
    await idle();
    /*
     * beat tracking by dynamic programming: beats land on strong hits but keep a steady pulse, and
     * can follow a song that speeds up or slows down
     */
    let sd = 0;
    {
      let m = 0;
      for (let f = 0; f < frameCount; f++) m += on[f];
      m /= frameCount || 1;
      for (let f = 0; f < frameCount; f++) sd += (on[f] - m) * (on[f] - m);
      sd = Math.sqrt(sd / (frameCount || 1)) || 1;
    }
    const C = new Float32Array(frameCount),
      bk = new Int32Array(frameCount).fill(-1),
      TIGHT = 6,
      pmin = Math.round(per * 0.5),
      pmax = Math.round(per * 2);
    for (let f = 0; f < frameCount; f++) {
      let bv = 0,
        bp = -1;
      for (let p = f - pmax; p <= f - pmin; p++) {
        if (p < 0) continue;
        const r = Math.log((f - p) / per),
          v = C[p] - TIGHT * r * r;
        if (bp < 0 || v > bv) {
          bv = v;
          bp = p;
        }
      }
      C[f] = on[f] / sd + (bp >= 0 ? Math.max(0, bv) : 0);
      bk[f] = bp >= 0 && bv > 0 ? bp : -1;
    }
    let end = 0;
    {
      let m = -1e9;
      for (let f = Math.max(0, frameCount - Math.round(per * 2)); f < frameCount; f++)
        if (C[f] > m) {
          m = C[f];
          end = f;
        }
    }
    const bf = [];
    for (let f = end; f >= 0; f = bk[f]) bf.push(f);
    bf.reverse();
    const OFF = windowSize / 2 / rate + 0.022;
    let beats = bf.map(f => f / fps + OFF);
    /* fill a lost stretch with the steady beat so the grid never has holes */
    {
      const spb0 = per / fps,
        o = [];
      for (let i = 0; i < beats.length; i++) {
        o.push(beats[i]);
        const g = i < beats.length - 1 ? beats[i + 1] - beats[i] : 0;
        if (g > spb0 * 1.6) {
          const k = Math.round(g / spb0);
          for (let j = 1; j < k; j++) o.push(beats[i] + (g * j) / k);
        }
      }
      const st = o[0];
      for (let t = st - spb0; t > 0.05; t -= spb0) o.unshift(t);
      for (let t = o[o.length - 1] + spb0; t < useDur; t += spb0) o.push(t);
      beats = o;
    }
    let spb = per / fps;
    {
      const count = beats.length;
      if (count > 8) {
        let mx = (count - 1) / 2,
          my = 0,
          sxy = 0,
          sxx = 0;
        for (let i = 0; i < count; i++) my += beats[i];
        my /= count;
        for (let i = 0; i < count; i++) {
          sxy += (i - mx) * (beats[i] - my);
          sxx += (i - mx) * (i - mx);
        }
        if (sxy > 0) spb = sxy / sxx;
      }
    }
    const bpm = 60 / spb;
    /* which beat starts each bar: the one with the most kick drum */
    let dph = 0;
    {
      let bs = -1;
      for (let m = 0; m < 4; m++) {
        let s = 0;
        for (let k = m; k < beats.length; k += 4) {
          const f = Math.round((beats[k] - OFF) * fps);
          for (let j = -2; j <= 2; j++) {
            const q = f + j;
            if (q >= 0 && q < frameCount) s += envelopes[0][q] + 0.3 * on[q];
          }
        }
        if (s > bs) {
          bs = s;
          dph = m;
        }
      }
    }
    prog(0.75);
    await idle();
    /* candidate notes: hits in each band, snapped to the beat's quarter grid when close */
    const grid = [];
    for (let k = 0; k < beats.length - 1; k++) {
      const beat = beats[k],
        b = beats[k + 1];
      for (let q = 0; q < 4; q++)
        grid.push({
          t: beat + ((b - beat) * q) / 4,
          w: q === 0 ? ((k - dph) % 4 === 0 ? 1.9 : 1.5) : q === 2 ? 1.2 : 1,
          k,
          q: q === 0 ? 4 : q === 2 ? 8 : 16,
        });
    }
    const gAt = t => {
      let lo2 = 0,
        hi2 = grid.length - 1;
      while (lo2 < hi2) {
        const m = (lo2 + hi2) >> 1;
        if (grid[m].t < t) lo2 = m + 1;
        else hi2 = m;
      }
      let g = grid[lo2];
      if (lo2 > 0 && Math.abs(grid[lo2 - 1].t - t) < Math.abs(g.t - t)) g = grid[lo2 - 1];
      return g;
    };
    const cand = [];
    for (let b = 0; b < 3; b++) {
      const envelope = envelopes[b],
        w = Math.round(fps * 0.5);
      const cs = new Float64Array(frameCount + 1);
      for (let f = 0; f < frameCount; f++) cs[f + 1] = cs[f] + envelope[f];
      for (let f = 2; f < frameCount - 2; f++) {
        const v = envelope[f];
        if (v < 0.18 || !(v >= envelope[f - 1] && v > envelope[f + 1] && v >= envelope[f - 2] && v >= envelope[f + 2]))
          continue;
        const a = Math.max(0, f - w),
          c = Math.min(frameCount, f + w);
        if (v < (1.4 * (cs[c] - cs[a])) / (c - a)) continue;
        let t = f / fps + OFF;
        const g = gAt(t),
          tol = Math.min(0.07, spb / 7);
        let wt = 0.55,
          q = 16;
        if (g && Math.abs(g.t - t) < tol) {
          t = g.t;
          wt = g.w;
          q = g.q;
        }
        cand.push({ t, v: v * wt * (b === 1 ? 1.1 : b === 0 ? 1 : 0.8), b, q });
      }
    }
    cand.sort((a, b) => a.t - b.t);
    const magnitudes = [];
    for (const c of cand) {
      const magnitude = magnitudes[magnitudes.length - 1];
      if (magnitude && Math.abs(magnitude.t - c.t) < 0.045) {
        magnitude.v += c.v * 0.6;
        magnitude.bs |= 1 << c.b;
        magnitude.q = Math.min(magnitude.q, c.q);
        if (c.v > magnitude.v0) {
          magnitude.v0 = c.v;
        }
      } else magnitudes.push({ t: c.t, v: c.v, v0: c.v, bs: 1 << c.b, q: c.q });
    }
    /* how busy each bar is follows how loud it is: quiet verses get fewer notes, big choruses more */
    const bars = [];
    for (let k = dph; k < beats.length; k += 4) {
      const beat = beats[Math.max(0, k)],
        b = k + 4 < beats.length ? beats[k + 4] : Math.min(useDur, beat + spb * 4);
      let e = 0,
        n = 0;
      for (let f = Math.round((beat - OFF) * fps); f < Math.round((b - OFF) * fps) && f < frameCount; f++) {
        if (f >= 0) {
          e += rms[f];
          n++;
        }
      }
      bars.push({ a: beat, b, e: n ? e / n : 0 });
    }
    if (dph > 0) bars.unshift({ a: 0, b: beats[dph], e: 0 });
    const es = bars.map(bar => bar.e).sort((a, b) => a - b),
      eMax = es[Math.floor(es.length * 0.95)] || 1;
    bars.forEach(bar => {
      const r = es.filter(v => v <= bar.e).length / es.length;
      bar.r = r;
      bar.q = bar.e < eMax * 0.06;
    });
    const GAP = 0.2,
      keep = [];
    const taken = t => {
      let lo2 = 0,
        hi2 = keep.length;
      while (lo2 < hi2) {
        const m = (lo2 + hi2) >> 1;
        if (keep[m] < t) lo2 = m + 1;
        else hi2 = m;
      }
      return (lo2 < keep.length && keep[lo2] - t < GAP) || (lo2 > 0 && t - keep[lo2 - 1] < GAP);
    };
    const put = t => {
      let lo2 = 0,
        hi2 = keep.length;
      while (lo2 < hi2) {
        const m = (lo2 + hi2) >> 1;
        if (keep[m] < t) lo2 = m + 1;
        else hi2 = m;
      }
      keep.splice(lo2, 0, t);
    };
    const notes = [];
    let ci = 0;
    for (const bar of bars) {
      if (bar.q) continue;
      const len = bar.b - bar.a;
      if (len <= 0) continue;
      const budget = Math.max(1, Math.round(len * (1.4 + 2.2 * bar.r)));
      while (ci < magnitudes.length && magnitudes[ci].t < bar.a - 0.01) ci++;
      const inBar = [];
      for (let j = ci; j < magnitudes.length && magnitudes[j].t < bar.b - 0.01; j++)
        if (magnitudes[j].t >= 1.2 && magnitudes[j].t <= useDur - 0.4) inBar.push(magnitudes[j]);
      inBar.sort((a, b) => b.v - a.v);
      let n = 0;
      for (const c of inBar) {
        if (n >= budget) break;
        if (c.v < 0.35 && n >= Math.ceil(budget / 2)) continue;
        if (taken(c.t)) continue;
        put(c.t);
        notes.push(c);
        n++;
      }
      if (!n && bar.a >= 1.2 && bar.e > eMax * 0.15 && !taken(bar.a)) {
        put(bar.a);
        notes.push({ t: bar.a, v: 0.3, bs: 1, q: 4 });
      }
    }
    notes.sort((a, b) => a.t - b.t);
    prog(0.85);
    await idle();
    /* pitch of each note, so the frets follow the tune: harmonic sum on a longer window just after the hit */
    const fftSize = 2048,
      pw = hann(fftSize),
      pre = new Float32Array(fftSize),
      pim = new Float32Array(fftSize),
      pb = rate / fftSize;
    for (let i = 0; i < notes.length; i++) {
      const note = notes[i],
        o = Math.round((note.t + 0.03) * rate);
      for (let j = 0; j < fftSize; j++) {
        pre[j] = (x[o + j] || 0) * pw[j];
        pim[j] = 0;
      }
      fft(pre, pim);
      const mag = k => {
        const a = Math.floor(k),
          u = k - a;
        return Math.hypot(pre[a], pim[a]) * (1 - u) + Math.hypot(pre[a + 1] || 0, pim[a + 1] || 0) * u;
      };
      let bm = 60,
        bv = -1,
        tot = 0;
      for (let m = 40; m <= 88; m++) {
        const f0 = 440 * Math.pow(2, (m - 69) / 12);
        let s = 0;
        for (let h = 1; h <= 5; h++) {
          const k = (h * f0) / pb;
          if (k >= fftSize / 2 - 1) break;
          s += Math.pow(0.75, h - 1) * mag(k);
        }
        tot += s;
        if (s > bv) {
          bv = s;
          bm = m;
        }
      }
      note.m = bm;
      note.cf = bv / (tot / 49 || 1);
      if (i % 60 === 59) {
        prog(0.85 + (0.13 * i) / notes.length);
        await idle();
      }
    }
    /* lanes: within a few notes, the highest notes go right and the lowest left; the same note keeps its fret; up stays up */
    let lastPeak = 2;
    const out = notes.map((note, i) => {
      let lo2 = 1e9,
        hi2 = -1e9;
      for (let j = Math.max(0, i - 5); j <= Math.min(notes.length - 1, i + 5); j++) {
        lo2 = Math.min(lo2, notes[j].m);
        hi2 = Math.max(hi2, notes[j].m);
      }
      if (hi2 - lo2 < 5) {
        const c = (hi2 + lo2) / 2;
        lo2 = c - 2.5;
        hi2 = c + 2.5;
      }
      let l = Math.max(0, Math.min(4, Math.round(((note.m - lo2) / (hi2 - lo2)) * 4)));
      if (i) {
        const p = notes[i - 1],
          d = note.m - p.m;
        if (d === 0 && note.t - p.t < 1.5) l = lastPeak;
        else if (d && l !== lastPeak && Math.sign(l - lastPeak) !== Math.sign(d))
          l = Math.max(0, Math.min(4, lastPeak + Math.sign(d)));
        else if (d && l === lastPeak && note.t - p.t < 1) l = Math.max(0, Math.min(4, lastPeak + Math.sign(d)));
      }
      lastPeak = l;
      return { t: +note.t.toFixed(3), l, q: note.q || 16 };
    });
    prog(1);
    const startTime = (((beats[dph] || 0) % spb) + spb) % spb;
    return {
      v: 2,
      bpm: +bpm.toFixed(2),
      t0: +startTime.toFixed(3),
      dur: +useDur.toFixed(2),
      fdur: +dur.toFixed(2),
      notes: out,
      beats: beats.map(beat => +beat.toFixed(3)),
      dph,
    };
  }
  window.rkAnalyze = analyze;
})();
