/* Rhythm Rock band: real public-domain songs played by a built-in band (no files, all made on the fly) */
(() => {
  if (window.RKE) return;
  const NI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const mid = s => {
    const m = /^([A-G])([#b]?)(\d)$/.exec(s);
    return 12 * (+m[3] + 1) + NI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  };
  const rootPc = c => {
    const m = /^([A-G])([#b]?)/.exec(c);
    return (NI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  };
  const rep = (s, n) => Array(n).fill(s).join('|');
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
  const MINGAP = 0.18;
  function build(song) {
    const bpb = song.bpb,
      secs = [];
    for (const tok of song.order) {
      const p = song.parts[tok[0]],
        mods = tok.slice(1);
      secs.push({
        p,
        feel: mods.includes('+') ? 'big' : mods.includes('-') ? 'soft' : p.f || 'full',
        tr: (song.oct || 0) + (mods.split('^').length - 1) * 12,
        ch: p.c.trim().split(/\s+/),
      });
    }
    const nb = 1 + secs.reduce((a, s) => a + s.ch.length, 0) + 1;
    const spb = [],
      bs = [];
    let t = 0;
    for (let b = 0; b < nb; b++) {
      const bpm = song.bpm2
        ? song.bpm + (song.bpm2 - song.bpm) * Math.min(1, Math.max(0, (b - 1) / Math.max(1, nb - 3)))
        : song.bpm;
      spb[b] = 60 / bpm;
      bs[b] = t;
      t += bpb * spb[b];
    }
    const tAt = (bar, beat) => {
      const k = Math.floor(beat / bpb + 1e-9),
        b = Math.min(nb - 1, bar + k);
      return bs[b] + (beat - k * bpb) * spb[b];
    };
    const ev = [],
      mel = [];
    const E = (bar, beat, k, v, bus, o) => {
      ev.push(Object.assign({ t: tAt(bar, beat), k, v, b: bus }, o || {}));
    };
    /* count-in */
    for (let i = 0; i < bpb; i++) E(0, i, 'stick', i ? 0.55 : 0.7, 'dr');
    let bar = 1;
    secs.forEach((s, si) => {
      const toks = s.p.m.replace(/\|/g, ' ').trim().split(/\s+/);
      let beat = 0;
      for (let i = 0; i < toks.length; i += 2) {
        const n = toks[i],
          d = +toks[i + 1];
        if (n !== 'r') {
          const t0 = tAt(bar, beat),
            t1 = tAt(bar, beat + d);
          mel.push({ t: t0, d: t1 - t0, m: mid(n) + s.tr });
        }
        beat += d;
      }
      const L = s.ch.length;
      for (let k = 0; k < L; k++) {
        const B = bar + k,
          last = k === L - 1 && si < secs.length - 1,
          first = k === 0,
          parts = s.ch[k].split(','),
          half = bpb / parts.length;
        drums(E, B, bpb, s.feel, first, last, song, s, k);
        parts.forEach((c, pi) => comp(E, B, pi * half, half, rootPc(c), s.feel, bpb, spb[B]));
      }
      bar += L;
    });
    /* ending hit */
    const er = rootPc(song.end);
    E(bar, 0, 'crash', 0.9, 'dr');
    E(bar, 0, 'kick', 1, 'dr');
    E(bar, 0, 'B' + broot(er), 0.9, 'bs', { d: spb[bar] * bpb * 1.2 });
    E(bar, 0, 'PL' + groot(er), 1, 'gl', { d: spb[bar] * bpb * 1.5 });
    E(bar, 0, 'PR' + groot(er), 1, 'gr', { d: spb[bar] * bpb * 1.5 });
    ev.sort((a, b) => a.t - b.t);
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
        ev.push({ t: n.t, k: 'L' + n.m, v: 0.85 * (song.lv || 1), b: 'ld', d: n.d, dep: ci });
      }
    }
    ev.sort((a, b) => a.t - b.t);
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i];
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
      let l = Math.round(((n.m - lo) / (hi - lo)) * 4);
      l = Math.max(0, Math.min(4, l));
      if (i) {
        const p = notes[i - 1],
          d = n.m - p.m;
        if (!d) l = p.l;
        else if (Math.sign(l - p.l) !== Math.sign(d)) {
          l = p.l + Math.sign(d);
          if (l < 0 || l > 4) l = p.l - Math.sign(d);
        }
      }
      n.l = l;
    }
    const lastN = mel[mel.length - 1];
    const beats = [];
    for (let b = 0; b < nb; b++) for (let i = 0; i < bpb; i++) beats.push([bs[b] + i * spb[b], i === 0]);
    return {
      beats,
      notes,
      ev,
      len: Math.max(lastN.t + lastN.d, bs[nb - 1]) + 1.6,
      intro: bs[1],
      spb0: spb[0],
      bpb,
      song,
      keys: need(ev, notes),
    };
  }
  const broot = pc => 33 + ((pc - 9 + 12) % 12); /* bass A1..G#2 */
  const groot = pc => 40 + ((pc - 4 + 12) % 12); /* guitar E2..D#3 */
  function drums(E, B, bpb, feel, first, last, song, s, k) {
    const soft = feel === 'soft',
      big = feel === 'big';
    if (first && !soft) E(B, 0, 'crash', big ? 0.85 : 0.6, 'dr');
    const fillFrom = last ? bpb - 1 : 1e9;
    if (bpb === 4) {
      const K = soft ? [0, 2] : big ? [0, 1.5, 2, 2.5] : [0, 2, 2.5],
        Sn = soft ? [] : [1, 3];
      K.forEach(b => b < fillFrom && E(B, b, 'kick', b % 2 ? 0.75 : 1, 'dr'));
      Sn.forEach(b => b < fillFrom && E(B, b, 'snare', 0.95, 'dr'));
      if (soft) {
        E(B, 1, 'stick', 0.35, 'dr');
        E(B, 3, 'stick', 0.35, 'dr');
      }
      for (let b = 0; b < fillFrom && b < bpb; b += 0.5)
        E(B, b, big && b % 1 ? 'ohat' : 'hat', b % 1 ? 0.55 : 0.8, 'dr');
    } else if (bpb === 3) {
      const K = soft ? [0] : [0, 1.5];
      K.forEach(b => b < fillFrom && E(B, b, 'kick', 1, 'dr'));
      if (!soft) {
        E(B, 1, 'snare', 0.55, 'dr');
        if (fillFrom > 2) E(B, 2, 'snare', 0.9, 'dr');
      } else E(B, 2, 'stick', 0.35, 'dr');
      for (let b = 0; b < fillFrom && b < bpb; b += 0.5)
        E(B, b, big && b % 1 ? 'ohat' : 'hat', b % 1 ? 0.5 : 0.8, 'dr');
    } else {
      E(B, 0, 'kick', 1, 'dr');
      if (!soft && fillFrom > 1) E(B, 1, 'snare', 0.95, 'dr');
      if (big) E(B, 0.5, 'kick', 0.7, 'dr');
      for (let b = 0; b < fillFrom && b < bpb; b += 0.5)
        E(B, b, big && b % 1 ? 'ohat' : 'hat', b % 1 ? 0.55 : 0.8, 'dr');
    }
    if (last) {
      const st = bpb - 1;
      for (let i = 0; i < 4; i++) E(B, st + i * 0.25, 'snare', 0.45 + i * 0.17, 'dr');
      E(B, st, 'kick', 0.8, 'dr');
    }
    if (song.bells && !soft) for (let b = 0; b < bpb; b += 0.5) E(B, b, 'bells', b % 1 ? 0.5 : 0.8, 'dr');
    else if (song.bells) for (let b = 0; b < bpb; b++) E(B, b, 'bells', 0.6, 'dr');
  }
  function comp(E, B, b0, len, pc, feel, bpb, spb) {
    const br = broot(pc),
      gr = groot(pc);
    if (feel === 'soft') {
      E(B, b0, 'B' + br, 0.8, 'bs', { d: len * spb * 0.95 });
      E(B, b0, 'PL' + gr, 0.55, 'gl', { d: len * spb });
      E(B, b0, 'PR' + gr, 0.55, 'gr', { d: len * spb });
      return;
    }
    for (let b = 0; b < len - 1e-6; b += 0.5) {
      const on = b === 0;
      E(B, b0 + b, 'B' + (feel === 'big' && b % 1 && (b0 + b) % 2 >= 1 ? br + 12 : br), on ? 0.95 : 0.8, 'bs', {
        d: spb * 0.45,
      });
      if (on) {
        E(B, b0 + b, 'PL' + gr, 0.9, 'gl', { d: spb * Math.min(len, 1) * 0.98 });
        E(B, b0 + b, 'PR' + gr, 0.9, 'gr', { d: spb * Math.min(len, 1) * 0.98, dl: 0.012 });
      } else if (feel === 'big' || b >= 1) {
        E(B, b0 + b, 'ML' + gr, b % 1 ? 0.6 : 0.8, 'gl');
        E(B, b0 + b, 'MR' + gr, b % 1 ? 0.6 : 0.8, 'gr', { dl: 0.01 });
      }
    }
  }
  function need(ev, notes) {
    const s = new Set(ev.map(e => e.k));
    notes.forEach(n => s.add('L' + n.m));
    s.add('buzz');
    return [...s];
  }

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
  function ks(sr, f, dur, t60, bright, pick, R) {
    const n = Math.max(8, Math.floor(sr * dur)),
      y = new Float32Array(n),
      P = sr / f,
      D = P - 0.5,
      Di = Math.floor(D),
      fr = D - Di,
      L = Math.min(n, Di + 2);
    const e = new Float32Array(L);
    let lp = 0;
    for (let i = 0; i < L; i++) {
      lp += (R() * 2 - 1 - lp) * bright;
      e[i] = lp;
    }
    const pk = Math.max(1, Math.round(pick * P));
    let mean = 0;
    for (let i = 0; i < L; i++) {
      y[i] = e[i] - (i >= pk ? e[i - pk] : 0);
      mean += y[i];
    }
    mean /= L;
    let mx = 1e-9;
    for (let i = 0; i < L; i++) {
      y[i] -= mean;
      mx = Math.max(mx, Math.abs(y[i]));
    }
    for (let i = 0; i < L; i++) y[i] /= mx;
    const g = Math.pow(0.001, 1 / (f * t60));
    for (let i = L; i < n; i++) {
      const a = y[i - Di] * (1 - fr) + y[i - Di - 1] * fr,
        b = y[i - Di - 1] * (1 - fr) + (i - Di - 2 >= 0 ? y[i - Di - 2] : 0) * fr;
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
  const fadeEnd = (y, sr, ms) => {
    const n = Math.min(y.length, Math.floor(sr * (ms || 0.02)));
    for (let i = 0; i < n; i++) y[y.length - 1 - i] *= i / n;
    return y;
  };
  const hp1 = (y, sr, fc) => {
    const rc = 1 / (2 * Math.PI * fc),
      dt = 1 / sr,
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
  const lp1 = (y, sr, fc) => {
    const a = 1 - Math.exp((-2 * Math.PI * fc) / sr);
    let p = 0;
    for (let i = 0; i < y.length; i++) {
      p += (y[i] - p) * a;
      y[i] = p;
    }
    return y;
  };
  function synth(key, sr, o) {
    const R = rng(key.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7));
    const T = x => new Float32Array(Math.floor(sr * x));
    const k0 = key[0],
      m = +key.replace(/^[A-Z]+/, '');
    if (key === 'kick') {
      const y = T(0.42);
      let ph = 0;
      for (let i = 0; i < y.length; i++) {
        const t = i / sr,
          f = 46 + 120 * Math.exp(-t / 0.028);
        ph += (2 * Math.PI * f) / sr;
        y[i] = Math.sin(ph) * Math.exp(-t / 0.2) + (R() * 2 - 1) * Math.exp(-t / 0.0025) * 0.35;
      }
      return fadeEnd(norm(drive(y, 1.6), 0.95), sr);
    }
    if (key === 'snare') {
      const y = T(0.3),
        nz = T(0.3);
      for (let i = 0; i < nz.length; i++) nz[i] = R() * 2 - 1;
      hp1(nz, sr, 1400);
      lp1(nz, sr, 9000);
      for (let i = 0; i < y.length; i++) {
        const t = i / sr;
        y[i] =
          nz[i] * Math.exp(-t / 0.075) * 0.9 +
          Math.sin(2 * Math.PI * 188 * t) * Math.exp(-t / 0.05) * 0.6 +
          Math.sin(2 * Math.PI * 330 * t) * Math.exp(-t / 0.03) * 0.25;
      }
      return fadeEnd(norm(drive(y, 1.3), 0.9), sr);
    }
    if (key === 'hat' || key === 'ohat' || key === 'crash') {
      const L = key === 'crash' ? 2.2 : key === 'ohat' ? 0.35 : 0.09,
        dec = key === 'crash' ? 0.6 : key === 'ohat' ? 0.11 : 0.022,
        y = T(L),
        F = [205.3, 304.4, 369.6, 522.7, 540, 800].map(f => f * (key === 'crash' ? 1.7 : 2.4));
      const ph = F.map(() => R());
      for (let i = 0; i < y.length; i++) {
        const t = i / sr;
        let s = 0;
        for (let j = 0; j < 6; j++) s += (ph[j] + F[j] * t) % 1 < 0.5 ? 1 : -1;
        y[i] = (s / 6) * 0.6 + (R() * 2 - 1) * 0.7;
      }
      hp1(hp1(y, sr, 6500), sr, 5000);
      if (key === 'crash') lp1(y, sr, 14000);
      for (let i = 0; i < y.length; i++) {
        const t = i / sr;
        y[i] *= Math.exp(-t / dec) * (key === 'crash' ? 1 + 2 * Math.exp(-t / 0.02) : 1);
      }
      return fadeEnd(norm(y, 0.8), sr, 0.03);
    }
    if (key === 'stick') {
      const y = T(0.07);
      for (let i = 0; i < y.length; i++) {
        const t = i / sr;
        y[i] =
          Math.sin(2 * Math.PI * 1750 * t) * Math.exp(-t / 0.012) +
          Math.sin(2 * Math.PI * 2900 * t) * Math.exp(-t / 0.006) * 0.4 +
          (R() * 2 - 1) * Math.exp(-t / 0.003) * 0.4;
      }
      return fadeEnd(norm(y, 0.8), sr);
    }
    if (key === 'bells') {
      const y = T(0.16),
        F = [5100, 6650, 7800, 9300, 10900];
      for (const off of [0, 0.009, 0.019, 0.031]) {
        const a = 1 - off * 18,
          ph = F.map(() => R() * 6.28);
        for (let i = Math.floor(off * sr); i < y.length; i++) {
          const t = i / sr - off;
          let s = 0;
          for (let j = 0; j < 5; j++) s += Math.sin(ph[j] + 2 * Math.PI * F[j] * (t + off));
          y[i] += (s / 5) * a * Math.exp(-t / 0.035) + (R() * 2 - 1) * 0.25 * a * Math.exp(-t / 0.01);
        }
      }
      hp1(y, sr, 4000);
      return fadeEnd(norm(y, 0.7), sr);
    }
    if (key === 'buzz') {
      const y = norm(ks(sr, hz(40), 0.22, 0.06, 0.9, 0.08, R), 1);
      for (let i = 0; i < y.length; i++) y[i] += (R() * 2 - 1) * 0.3 * Math.exp(-i / sr / 0.03);
      return fadeEnd(norm(drive(y, 6), 0.6), sr);
    }
    if (k0 === 'L') {
      const f = hz(m),
        y = norm(ks(sr, f, o.ld || 2.4, 3.6, 0.8, 0.13, R));
      hp1(y, sr, 180);
      norm(y);
      drive(y, o.drive || 4);
      lp1(y, sr, 7000);
      return fadeEnd(norm(y, 0.9), sr, 0.05);
    }
    if (k0 === 'B') {
      const f = hz(m),
        y = norm(ks(sr, f, 1.6, 1.8, 0.3, 0.22, R));
      for (let i = 0; i < y.length; i++) {
        const t = i / sr;
        y[i] = y[i] * 0.8 + Math.sin(2 * Math.PI * f * t) * 0.55 * Math.exp(-t / 0.9) * Math.min(1, t / 0.004);
      }
      return fadeEnd(norm(drive(norm(y), 1.6), 0.9), sr, 0.05);
    }
    if (key[0] === 'P' || key[0] === 'M') {
      const mute = key[0] === 'M',
        dur = mute ? 0.28 : 2,
        f = hz(m),
        y = new Float32Array(Math.floor(sr * dur));
      [
        [0, 1],
        [7, 0.8],
        [12, 0.6],
      ]
        .slice(0, mute ? 2 : 3)
        .forEach(([iv, a], si) => {
          const s = ks(sr, hz(m + iv), dur, mute ? 0.09 : 2.4, mute ? 0.35 : 0.6, 0.17, R),
            off = Math.floor(sr * 0.006 * si);
          for (let i = 0; i + off < y.length; i++) y[i + off] += s[i] * a;
        });
      norm(y);
      hp1(y, sr, mute ? 110 : 90);
      norm(y);
      drive(y, mute ? 5 : 7);
      lp1(y, sr, 5200);
      lp1(y, sr, 7000);
      return fadeEnd(norm(y, 0.85), sr, mute ? 0.03 : 0.06);
    }
    return null;
  }
  function irBuf(ctx) {
    const sr = ctx.sampleRate,
      n = Math.floor(sr * 1.8),
      b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c),
        R = rng(91 + c);
      let p = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          a = 1 - Math.exp((-2 * Math.PI * (9000 * Math.exp(-t / 0.5) + 400)) / sr);
        p += (R() * 2 - 1 - p) * a;
        d[i] = p * Math.exp(-t / 0.42) * (t < 0.012 ? t / 0.012 : 1);
      }
    }
    return b;
  }
  const CACHE = {};
  function bufs(ctx, keys, o) {
    const sr = ctx.sampleRate,
      B = {};
    for (const k of keys) {
      const ck = sr + k + (k[0] === 'L' ? '|' + (o.drive || 4) : '');
      let b = CACHE[ck];
      if (!b) {
        const y = synth(k, sr, o);
        if (!y) continue;
        b = ctx.createBuffer(1, y.length, sr);
        b.getChannelData(0).set(y);
        CACHE[ck] = b;
      }
      B[k] = b;
    }
    return B;
  }
  /* mixer: master -> compressor -> out, with a room reverb and a lead echo */
  function mixer(ctx, dest, spb) {
    const C = ctx,
      m = C.createGain();
    m.gain.value = 0.62;
    const cp = C.createDynamicsCompressor();
    cp.threshold.value = -18;
    cp.knee.value = 8;
    cp.ratio.value = 4;
    cp.attack.value = 0.003;
    cp.release.value = 0.22;
    m.connect(cp);
    cp.connect(dest || C.destination);
    const rv = C.createConvolver();
    rv.buffer = irBuf(C);
    const rg = C.createGain();
    rg.gain.value = 0.5;
    rv.connect(rg);
    rg.connect(m);
    const pan = (node, p) => {
      if (C.createStereoPanner) {
        const s = C.createStereoPanner();
        s.pan.value = p;
        node.connect(s);
        return s;
      }
      return node;
    };
    const bus = (vol, p, send, filt) => {
      const g = C.createGain();
      g.gain.value = vol;
      let n = g;
      for (const [type, f, q, gain] of filt || []) {
        const b = C.createBiquadFilter();
        b.type = type;
        b.frequency.value = f;
        if (q != null) b.Q.value = q;
        if (gain != null) b.gain.value = gain;
        n.connect(b);
        n = b;
      }
      const out = pan(n, p);
      out.connect(m);
      if (send) {
        const s = C.createGain();
        s.gain.value = send;
        n.connect(s);
        s.connect(rv);
      }
      return g;
    };
    const ld = bus(1.25, 0, 0.22, [
      ['highpass', 150, 0.7],
      ['peaking', 2400, 1, 3],
      ['lowpass', 6500, 0.7],
    ]);
    const dl = C.createDelay(1.5);
    dl.delayTime.value = Math.min(1.4, spb * 0.75);
    const fb = C.createGain();
    fb.gain.value = 0.28;
    const dlf = C.createBiquadFilter();
    dlf.type = 'lowpass';
    dlf.frequency.value = 2600;
    const wet = C.createGain();
    wet.gain.value = 0.16;
    ld.connect(dl);
    dl.connect(dlf);
    dlf.connect(fb);
    fb.connect(dl);
    dlf.connect(wet);
    pan(wet, 0.25).connect(m);
    return {
      ctx: C,
      m,
      cp,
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
    const C = X.ctx,
      s = C.createBufferSource(),
      g = C.createGain();
    s.buffer = b;
    g.gain.value = vol;
    s.connect(g);
    g.connect(X.bus[bus]);
    if (vib && dur > 0.45 && s.playbackRate.setValueCurveAtTime) {
      const n = 64,
        cur = new Float32Array(n),
        len = dur - 0.25;
      for (let i = 0; i < n; i++) {
        const t = (i / (n - 1)) * len;
        cur[i] = 1 + 0.0045 * Math.min(1, t / 0.3) * Math.sin(2 * Math.PI * 5.5 * t);
      }
      try {
        s.playbackRate.setValueCurveAtTime(cur, when + 0.25, len);
      } catch (e) {
        report(e);
      }
    }
    s.start(when);
    if (dur) {
      const e = when + Math.min(dur, b.duration);
      g.gain.setValueAtTime(vol, e);
      g.gain.linearRampToValueAtTime(0, e + 0.06);
      s.stop(e + 0.08);
    }
    return { s, g };
  }
  function evPlay(X, e, when) {
    play(X, e.k, when + (e.dl || 0), e.v, e.b, e.d || 0, e.b === 'ld');
  }
  /* offline preview: the whole song with every note hit (used for the song picker previews) */
  async function render(song, sr, only) {
    const P = build(song),
      len = P.len + 1,
      C = new OfflineAudioContext(2, Math.ceil(sr * len), sr),
      X = mixer(C, null, P.spb0);
    X.B = bufs(C, P.keys, { drive: song.drive, ld: 2.6 });
    const t0 = 0.2;
    for (const e of P.ev) if (!only || only === e.b) evPlay(X, e, t0 + e.t);
    if (!only || only === 'ld')
      for (const n of P.notes) play(X, 'L' + n.m, t0 + n.t, 0.85 * (song.lv || 1), 'ld', n.d, 1);
    return { buf: await C.startRendering(), P };
  }
  window.RKE = { SONGS, build, bufs, mixer, play, evPlay, render, MINGAP };
})();
