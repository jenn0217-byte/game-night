/*
 * Diner Rush: who the guests are. Every kind of guest has clothes, hair, a way to stand and things in their hands
 * that you know from across the room. The colour of the top is the colour of the chair they like.
 * Runs in the page while make.js takes the pictures, it is not part of the app.
 */
(() => {
  const TOPS = { p: '#FF6FB0', g: '#3FB86A', y: '#F5B800', b: '#4C8DF0' },
    WOMAN = { lashes: true, brows: 'thin', blush: 0.5 },
    MAN = { lashes: false, brows: 'default', blush: 0.2, bottom: 'jeans' };
  const KINDS = {
    /* neighbours on a day off: summer dresses and handbags, t-shirts and light trousers */
    lady: {
      all: {},
      p: {
        ...WOMAN,
        top: 'dress',
        hairstyle: 'pLongStraight',
        hair: 'honey',
        skin: 'fair',
        shoes: 'flats',
        shoecol: 'white',
        holds: 'handbag',
      },
      g: {
        ...MAN,
        top: 'tshirt',
        hairstyle: 'mSidePart',
        hair: 'brown',
        skin: 'light_tan',
        pants: '#C9B79C',
        shoecol: 'brown',
      },
      y: {
        ...WOMAN,
        top: 'dress',
        hairstyle: 'mAfro',
        hair: 'black',
        skin: 'chestnut',
        shoes: 'flats',
        shoecol: 'white',
        holds: 'handbag',
      },
      b: {
        ...MAN,
        top: 'tshirt',
        hairstyle: 'mTwists',
        hair: 'jet',
        skin: 'mocha',
        pants: '#C9B79C',
        shoecol: 'white',
      },
    },
    /* loud, hungry, never without headphones and a school bag */
    teen: {
      all: { top: 'hoodie', shoes: 'high_tops', size: 0.84 },
      p: {
        ...WOMAN,
        hairstyle: 'vHighPony',
        hair: 'copper',
        skin: 'rosy_fair',
        pants: '#3B6E9E',
        shoecol: 'pink',
        wear: ['headphones', 'backpack'],
      },
      g: {
        ...MAN,
        brows: 'default',
        hairstyle: 'mCurtains',
        hair: 'darkbrown',
        skin: 'honey',
        pants: '#2B2F3A',
        shoecol: 'white',
        wear: ['headphones', 'backpack'],
      },
      y: {
        ...WOMAN,
        hairstyle: 'vBobBuns',
        hair: 'jet',
        skin: 'beige',
        pants: '#3B6E9E',
        shoecol: 'red',
        wear: ['headphones', 'backpack'],
      },
      b: {
        ...MAN,
        brows: 'default',
        hairstyle: 'mCurlyTop',
        hair: 'black',
        skin: 'caramel',
        pants: '#2B2F3A',
        shoecol: 'white',
        wear: ['headphones', 'backpack'],
      },
    },
    /* white hair, glasses, a bent back and a cane: they have all the time in the world */
    senior: {
      all: { top: 'sweater', size: 0.92, bent: 1, holds: 'cane', shoes: 'flats', shoecol: 'brown', blush: 0.6 },
      p: {
        ...WOMAN,
        hairstyle: 'mAfro',
        hair: 'white',
        skin: 'rosy_fair',
        bottom: 'long_skirt',
        pants: '#8C6A84',
        wear: ['glasses_round', 'pearl_necklace'],
      },
      g: {
        ...MAN,
        hairstyle: 'mBuzz',
        hair: 'white',
        skin: 'rosy_fair',
        beard: 'full',
        pants: '#7A5F47',
        wear: ['glasses_round'],
      },
      y: {
        ...WOMAN,
        hairstyle: 'elvsmaxwellhair',
        hair: 'silver',
        skin: 'brown',
        bottom: 'long_skirt',
        pants: '#6E5A48',
        wear: ['glasses_round', 'pearl_necklace'],
      },
      b: {
        ...MAN,
        hairstyle: 'mSidePart',
        hair: 'white',
        skin: 'bronze',
        beard: 'goatee',
        pants: '#7A5F47',
        wear: ['glasses_round'],
      },
    },
    /* a jacket, a tie and a briefcase: in a hurry, but they tip well */
    biz: {
      all: {
        top: 'sweater',
        nc: 1,
        suit: 1,
        shoecol: 'black',
        holds: 'briefcase',
      },
      p: {
        ...WOMAN,
        hairstyle: 'toigobluntbob',
        hair: 'espresso',
        skin: 'fair',
        bottom: 'skirt',
        pants: '#23263A',
        legs: 'black_tights',
        shoes: 'flats',
      },
      g: { ...MAN, hairstyle: 'mSlickBack', hair: 'jet', skin: 'golden', pants: '#23263A' },
      y: {
        ...WOMAN,
        hairstyle: 'nimxxShort',
        hair: 'auburn',
        skin: 'peach',
        bottom: 'skirt',
        pants: '#23263A',
        legs: 'black_tights',
        shoes: 'flats',
      },
      b: { ...MAN, hairstyle: 'mCrew', hair: 'soft_black', skin: 'cocoa', pants: '#23263A' },
    },
    /* reads while walking, waiting and sitting, and wants it quiet */
    book: {
      all: {
        top: 'sweater',
        nc: 1,
        wear: ['glasses_round'],
        stands: ['read'],
        carries: ['book'],
        reads: 'book',
        shoecol: 'brown',
        brows: 'default',
      },
      p: {
        ...WOMAN,
        hairstyle: 'elvsfrenchbraidvariation',
        hair: 'ginger',
        skin: 'peach',
        bottom: 'long_skirt',
        pants: '#5A6B52',
        shoes: 'flats',
      },
      g: { ...MAN, hairstyle: 'mShaggy', hair: 'brown', skin: 'peach', pants: '#6B5A44' },
      y: {
        ...WOMAN,
        hairstyle: 'midD2',
        hair: 'jet',
        skin: 'beige',
        bottom: 'long_skirt',
        pants: '#5A6B52',
        shoes: 'flats',
      },
      b: { ...MAN, hairstyle: 'mCurlyTop', hair: 'black', skin: 'cocoa', pants: '#6B5A44' },
    },
    /* never puts the phone down, and everybody can hear it */
    phone: {
      all: {
        wear: ['glasses_aviator'],
        stands: ['phone'],
        sits: ['phone'],
        carries: ['phone'],
        mouth: 'oh',
        shoecol: 'white',
      },
      p: {
        ...WOMAN,
        top: 'tank',
        hairstyle: 'vHighPony',
        hair: 'blonde',
        skin: 'golden',
        bottom: 'skirt',
        pants: '#F2F2EE',
        shoes: 'flats',
      },
      g: { ...MAN, top: 'zip_hoodie', hairstyle: 'mQuiff', hair: 'darkbrown', skin: 'sand', pants: '#3B4A6B' },
      y: {
        ...WOMAN,
        top: 'tank',
        hairstyle: 'elvsmaxwellhair',
        hair: 'burgundy',
        skin: 'caramel',
        bottom: 'skirt',
        pants: '#F2F2EE',
        shoes: 'flats',
      },
      b: { ...MAN, top: 'zip_hoodie', hairstyle: 'mBuzz', hair: 'jet', skin: 'brown', pants: '#3B4A6B' },
    },
    /* comes hungry and leaves full */
    big: {
      all: { top: 'tshirt', round: 1.5, wear: ['cap'], mouth: 'grin', pants: '#4A5A78', shoecol: 'red' },
      p: { ...WOMAN, hairstyle: 'pBlondeBob', hair: 'blonde', skin: 'fair', bottom: 'jeans' },
      g: { ...MAN, hairstyle: 'mCrew', hair: 'copper', skin: 'rosy_fair', beard: 'full' },
      y: { ...WOMAN, hairstyle: 'toigobluntbob', hair: 'black', skin: 'tan', bottom: 'jeans' },
      b: { ...MAN, hairstyle: 'mCrew', hair: 'black', skin: 'mocha', beard: 'full' },
    },
    /* a star on a night out */
    vip: {
      all: { mouth: 'smirk', shoecol: 'yellow' },
      p: {
        ...WOMAN,
        top: 'long_dress',
        hairstyle: 'pLongStraight',
        hair: 'platinum',
        skin: 'fair',
        shoes: 'flats',
        wear: ['glasses_star', 'pearl_necklace'],
      },
      g: {
        ...MAN,
        top: 'sweater',
        nc: 1,
        suit: 1,
        hairstyle: 'mSlickBack',
        hair: 'golden',
        skin: 'honey',
        pants: '#1E2233',
        wear: ['glasses_aviator'],
      },
      y: {
        ...WOMAN,
        top: 'long_dress',
        hairstyle: 'mAfro',
        hair: 'soft_black',
        skin: 'cocoa',
        shoes: 'flats',
        wear: ['glasses_star', 'pearl_necklace'],
      },
      b: {
        ...MAN,
        top: 'sweater',
        nc: 1,
        suit: 1,
        hairstyle: 'mTwists',
        hair: 'jet',
        skin: 'mocha',
        pants: '#1E2233',
        wear: ['glasses_aviator'],
      },
    },
    /* tastes, frowns and writes it down */
    critic: {
      all: {
        top: 'sweater',
        nc: 1,
        suit: 1,
        wear: ['beret', 'glasses_round'],
        stands: ['read'],
        carries: ['notes'],
        brows: 'arched',
        mouth: 'smirk',
        pants: '#1E2233',
        shoecol: 'black',
      },
      p: {
        ...WOMAN,
        hairstyle: 'toigobluntbob',
        hair: 'jet',
        skin: 'peach',
        bottom: 'skirt',
        legs: 'black_tights',
        shoes: 'flats',
      },
      g: { ...MAN, hairstyle: 'mSlickBack', hair: 'gray', skin: 'peach', beard: 'goatee' },
      y: {
        ...WOMAN,
        hairstyle: 'toigobluntbob',
        hair: 'silver',
        skin: 'bronze',
        bottom: 'skirt',
        legs: 'black_tights',
        shoes: 'flats',
      },
      b: { ...MAN, hairstyle: 'mSlickBack', hair: 'jet', skin: 'olive', beard: 'mustache' },
    },
  };
  const NOT_FOR_THE_KIT = ['size', 'round', 'bent', 'holds', 'suit', 'stands', 'sits', 'carries', 'reads'];
  /* two guests of one colour are two people: the second one is somebody else of their kind in the same shade */
  const OTHER = { p: 'g', g: 'p', y: 'b', b: 'y' };
  /* one guest: { kind, colour, character for the 3D kit, and what the kit does not know about } */
  const dress = (kind, colour, people, second) => {
    const all = Object.assign(
        { mouth: 'smile', eye: 'dark' },
        KINDS[kind][second ? OTHER[colour] : colour],
        KINDS[kind].all,
      ),
      extra = {},
      c3 = {};
    for (const name in all) (NOT_FOR_THE_KIT.includes(name) ? extra : c3)[name] = all[name];
    c3.wear = (all.wear || []).map(id => (id === 'cap' ? { id, color: '#2B3A78' } : { id }));
    c3.topHex = TOPS[colour];
    const person = people.npc(401 + 'pgyb'.indexOf(second ? OTHER[colour] : colour) * 101, {
      hat: 0,
      gl: 0,
      hacc: 0,
      fh: 0,
    });
    person.tcx = TOPS[colour];
    person.c3 = c3;
    person.wear = [];
    return { person, kind, colour, ...extra };
  };
  /* how arms and back are held, in degrees away from standing still */
  const POSES = {
    /* both hands up in front of the chest: a menu or a book is open between them */
    read: {
      upper_armR: [['x', -50]],
      forearmR: [
        ['z', 34],
        ['x', -70],
      ],
      upper_armL: [['x', -50]],
      forearmL: [
        ['z', -34],
        ['x', -70],
      ],
      head: [['x', 14]],
    },
    /* the fork goes up to the mouth, the other hand rests on the table */
    eat: {
      upper_armR: [['x', -48]],
      forearmR: [
        ['z', 30],
        ['x', -76],
      ],
      upper_armL: [['x', -30]],
      forearmL: [
        ['z', -20],
        ['x', -62],
      ],
      head: [['x', 10]],
    },
    /* the fork is down at the plate */
    dip: {
      upper_armR: [['x', -34]],
      forearmR: [
        ['z', 26],
        ['x', -52],
      ],
      upper_armL: [['x', -30]],
      forearmL: [
        ['z', -20],
        ['x', -62],
      ],
      head: [['x', 17]],
    },
    /* waiting at the table: the hands lie on it */
    table: {
      upper_armR: [['x', -26]],
      forearmR: [
        ['z', 24],
        ['x', -66],
      ],
      upper_armL: [['x', -26]],
      forearmL: [
        ['z', -24],
        ['x', -66],
      ],
    },
    /* arms folded: this takes too long */
    folded: {
      upper_armR: [['x', -30]],
      forearmR: [
        ['z', 74],
        ['x', -78],
      ],
      upper_armL: [['x', -24]],
      forearmL: [
        ['z', -74],
        ['x', -70],
      ],
    },
    /* the phone at the ear */
    phone: { upper_armR: [['x', -70]], forearmR: [['x', -130]] },
    cane: {
      upper_armR: [
        ['x', -24],
        ['z', -6],
      ],
      forearmR: [['x', -26]],
    },
    bag: {
      upper_armR: [
        ['x', -8],
        ['z', -8],
      ],
      forearmR: [['x', -84]],
    },
    /* one hand up: we would like to order, or to pay */
    call: {
      upper_armR: [
        ['x', -140],
        ['z', 30],
      ],
      forearmR: [['x', -50]],
      upper_armL: [['x', -26]],
      forearmL: [
        ['z', -24],
        ['x', -66],
      ],
    },
    bent: { spine: [['x', 9]], chest: [['x', 5]], head: [['x', -13]] },
    /* this has taken a while: one cheek in the hand, or the shoulders hanging */
    chin: {
      spine: [['x', 9]],
      upper_armR: [
        ['x', -44],
        ['z', 8],
      ],
      forearmR: [
        ['z', 22],
        ['x', -104],
      ],
      upper_armL: [['x', -28]],
      forearmL: [
        ['z', -30],
        ['x', -64],
      ],
      head: [
        ['x', 1],
        ['z', 13],
      ],
    },
    sag: {
      spine: [['x', 9]],
      head: [
        ['x', 3],
        ['z', 8],
      ],
    },
  };
  const poseOf = names => Object.assign({}, ...names.filter(Boolean).map(name => POSES[name]));
  /* small things the guests carry, made of simple shapes. `at` is where the hand is, in metres of the figure */
  const thingsFor = (T, figure) => {
    const place = new T.Group(),
      paint = colour => new T.MeshStandardMaterial({ color: colour, roughness: 0.62 }),
      add = (shape, colour, x, y, z, turn) => {
        const part = new T.Mesh(shape, paint(colour));
        part.position.set(x, y, z);
        if (turn) part.rotation.set(...turn);
        place.add(part);
        return part;
      },
      box = (w, h, d, ...rest) => add(new T.BoxGeometry(w, h, d), ...rest),
      rod = (r, h, ...rest) => add(new T.CylinderGeometry(r, r, h, 14), ...rest),
      ring = (r, thick, arc, ...rest) => add(new T.TorusGeometry(r, thick, 10, 26, arc), ...rest),
      hand = side => {
        const palm = new T.Vector3(),
          finger = new T.Vector3();
        figure.bones['hand' + side].getWorldPosition(palm);
        figure.bones['middle1' + side].getWorldPosition(finger);
        return palm.lerp(finger, 0.75);
      };
    figure.root.add(place);
    return { place, box, rod, ring, hand };
  };
  const THINGS = {
    briefcase({ box, ring, hand }) {
      const { x, y, z } = hand('R');
      ring(0.026, 0.007, Math.PI, '#4A2A18', x, y - 0.018, z, [0, Math.PI / 2, 0]);
      box(0.05, 0.13, 0.19, '#7A4526', x, y - 0.085, z);
      box(0.054, 0.012, 0.194, '#5A3018', x, y - 0.06, z);
      for (const side of [-0.05, 0.05]) box(0.058, 0.022, 0.016, '#E8B84A', x, y - 0.06, z + side);
    },
    handbag({ box, ring, hand }) {
      const { x, y, z } = hand('R');
      ring(0.045, 0.006, Math.PI, '#C79A5A', x, y - 0.06, z - 0.045, [0, 0.3, 0]);
      box(0.11, 0.085, 0.045, '#F3E4C8', x, y - 0.1, z - 0.045, [0, 0.3, 0]);
      box(0.114, 0.03, 0.05, '#E3CDA4', x, y - 0.072, z - 0.045, [0, 0.3, 0]);
      box(0.018, 0.014, 0.056, '#F2C94C', x, y - 0.088, z - 0.043, [0, 0.3, 0]);
    },
    cane({ rod, ring, hand }) {
      const { x, y, z } = hand('R');
      rod(0.0095, y, '#8A5A34', x, y / 2, z);
      ring(0.024, 0.0095, Math.PI, '#8A5A34', x, y, z - 0.024, [0, Math.PI / 2, 0]);
      rod(0.013, 0.02, '#3A2A20', x, 0.01, z);
    },
    menu(things) {
      openBook(things, '#B3262E', '#FFF6E2');
    },
    book(things) {
      openBook(things, '#2F6B4F', '#FFFDF5');
    },
    notes(things) {
      openBook(things, '#2A2A34', '#FFFFFF');
    },
    phone({ box, hand }) {
      const { x, y, z } = hand('R');
      box(0.022, 0.13, 0.062, '#23252F', x - 0.012, y + 0.05, z, [-0.3, 0, 0]);
      box(0.006, 0.112, 0.05, '#FF5C8A', x - 0.025, y + 0.05, z, [-0.3, 0, 0]);
    },
    fork({ rod, box, hand }) {
      const { x, y, z } = hand('R');
      rod(0.006, 0.09, '#C9D0DB', x, y + 0.03, z + 0.006, [-0.5, 0, 0]);
      box(0.026, 0.036, 0.008, '#C9D0DB', x, y + 0.078, z - 0.02, [-0.5, 0, 0]);
    },
  };
  /* two covers with pages, open towards the face */
  const openBook = ({ place, box, hand }, cover, page) => {
    const left = hand('L'),
      right = hand('R'),
      x = (left.x + right.x) / 2,
      y = (left.y + right.y) / 2 + 0.03,
      z = Math.max(left.z, right.z) + 0.012;
    for (const side of [-1, 1]) {
      box(0.085, 0.12, 0.007, cover, x + side * 0.042, y, z + 0.008, [-0.35, side * 0.22, 0]);
      box(0.076, 0.11, 0.005, page, x + side * 0.041, y + 0.003, z + 0.001, [-0.35, side * 0.22, 0]);
    }
    return place;
  };
  /* how far the front of a sweater stands out at every spot: measured once, it is the same on everybody */
  let chestFront = null;
  const measureChest = (T, figure) => {
    const spots = [],
      point = new T.Vector3();
    const sweater = [figure.meshes.mk_sweater_body].flat()[0],
      count = sweater.geometry.attributes.position.count;
    for (let i = 0; i < count; i++) {
      sweater.getVertexPosition(i, point).applyMatrix4(sweater.matrixWorld);
      if (point.z > 0 && Math.abs(point.x) < 0.09 && point.y > 0.4 && point.y < 0.66)
        spots.push([point.x, point.y, point.z]);
    }
    if (!spots.length) throw new Error('no sweater to put the shirt on');
    return (x, y) => {
      let front = 0;
      for (const spot of spots)
        if (spot[2] > front && Math.abs(spot[0] - x) < 0.02 && Math.abs(spot[1] - y) < 0.02) front = spot[2];
      return front || 0.05;
    };
  };
  /* white shirt, dark lapels and a tie: laid over the front of the top, point by point */
  const suitFront = (T, figure) => {
    const front = chestFront || (chestFront = measureChest(T, figure)),
      chest = figure.bones.chest;
    const lay = (corners, colour, lift, rows = 10) => {
      /* corners: [y, left x, right x] from top to bottom */
      const points = [],
        faces = [],
        columns = 4;
      for (let r = 0; r <= rows; r++) {
        const at = (r / rows) * (corners.length - 1),
          i = Math.min(corners.length - 2, Math.floor(at)),
          part = at - i,
          mix = n => corners[i][n] + (corners[i + 1][n] - corners[i][n]) * part;
        for (let c = 0; c <= columns; c++) {
          const x = mix(1) + ((mix(2) - mix(1)) * c) / columns,
            y = mix(0);
          points.push(x, y, front(x, y) + lift);
          if (r && c) {
            const n = r * (columns + 1) + c;
            faces.push(n - columns - 2, n - 1, n, n - columns - 2, n, n - columns - 1);
          }
        }
      }
      const shape = new T.BufferGeometry();
      shape.setAttribute('position', new T.Float32BufferAttribute(points, 3));
      shape.setIndex(faces);
      shape.computeVertexNormals();
      const part = new T.Mesh(shape, new T.MeshStandardMaterial({ color: colour, roughness: 0.8, side: T.DoubleSide }));
      figure.root.add(part);
      figure.root.updateMatrixWorld(true);
      chest.attach(part);
    };
    const top = 0.612,
      low = 0.455,
      dark = 'rgb(38,42,66)';
    lay(
      [
        [top, -0.036, 0.036],
        [0.57, -0.04, 0.04],
        [low, -0.002, 0.002],
      ],
      '#FFFFFF',
      0.006,
    );
    lay(
      [
        [0.6, -0.062, -0.036],
        [0.545, -0.06, -0.024],
        [low, -0.008, 0.002],
      ],
      dark,
      0.0085,
    );
    lay(
      [
        [0.6, 0.036, 0.062],
        [0.545, 0.024, 0.06],
        [low, -0.002, 0.008],
      ],
      dark,
      0.0085,
    );
    lay(
      [
        [0.604, -0.013, 0.013],
        [0.582, -0.008, 0.008],
        [low + 0.03, -0.014, 0.014],
        [low + 0.006, -0.001, 0.001],
      ],
      '#D22B3A',
      0.011,
      14,
    );
  };
  /* a mouth you can read from across the room, laid on the front of the face */
  const mouthOn = (T, head) => {
    const spots = head.geometry.attributes.position,
      at = (x, y, lift) => {
        let front = 0,
          near = 1;
        for (let i = 0; i < spots.count; i++) {
          const far = Math.hypot(spots.getX(i) - x, spots.getY(i) - y);
          if (spots.getZ(i) > 0.05 && far < 0.014 && far < near) [near, front] = [far, spots.getZ(i)];
        }
        return new T.Vector3(x, y, front + lift);
      },
      add = (shape, color) => {
        const part = new T.Mesh(shape, new T.MeshStandardMaterial({ color, roughness: 0.7, side: T.DoubleSide }));
        part.userData.noShadow = true;
        head.add(part);
      },
      /* the surface between two curves over x = -1 to 1 */
      fill = (wide, upper, lower, lift, color) => {
        const points = [],
          faces = [],
          steps = 14,
          rows = 4;
        for (let k = 0; k <= steps; k++)
          for (let r = 0; r <= rows; r++) {
            const part = (k / steps) * 2 - 1,
              y = upper(part) + ((lower(part) - upper(part)) * r) / rows;
            points.push(...at(part * wide, y, lift).toArray());
            if (k && r) {
              const n = k * (rows + 1) + r;
              faces.push(n - rows - 2, n - 1, n, n - rows - 2, n, n - rows - 1);
            }
          }
        const shape = new T.BufferGeometry();
        shape.setAttribute('position', new T.Float32BufferAttribute(points, 3));
        shape.setIndex(faces);
        shape.computeVertexNormals();
        add(shape, color);
      };
    return {
      /* the corners hang down */
      frown(wide, deep) {
        const points = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map(k =>
          at((k / 6) * wide, 0.062 - deep * (k / 6) ** 2, 0.004),
        );
        add(new T.TubeGeometry(new T.CatmullRomCurve3(points), 30, 0.0052, 8), '#6B2A2A');
      },
      /* an open smile with the upper teeth */
      smile(wide, deep) {
        const upper = part => 0.06 + 0.008 * part ** 2,
          lower = part => 0.068 - deep * (1 - part ** 2);
        fill(wide, upper, lower, 0.004, '#8A2B3A');
        fill(wide * 0.84, upper, part => Math.max(lower(part), upper(part) - 0.007), 0.0055, '#FFFFFF');
      },
    };
  };
  /* a figure that is asked for several poses, one after the other: put(options) gives the group to photograph */
  const actor = async (kit, guest) => {
    const { T } = kit,
      figure = kit.make(guest.person);
    kit.people.delete(figure);
    if (figure.shadow) figure.shadow.visible = false;
    // the shading of the hair is worked out a moment later
    while (figure.busy) await new Promise(done => setTimeout(done, 30));
    figure.play('idle');
    figure.update(0.001);
    await new Promise(done => setTimeout(done, 60));
    figure.root.updateMatrixWorld(true);
    if (guest.suit) suitFront(T, figure);
    for (const mouth of ['smile', 'frown']) if (guest[mouth]) mouthOn(T, figure.head)[mouth](...guest[mouth]);
    const size = guest.size || 1,
      round = guest.round || 1;
    let held = null;
    return {
      figure,
      put({ anim = 'idle', t = 0, poses = [], things = [], turn = 0, half = null }) {
        if (held) held.place.removeFromParent();
        figure.root.scale.setScalar(1);
        figure.root.position.set(0, 0, 0);
        figure.root.rotation.set(0, 0, 0);
        figure.over = null;
        figure.play(anim);
        /* the pose before has faded out after a second, then the clock of the movement is set */
        figure.update(0.001);
        figure.mixer.update(1.5);
        for (const action of Object.values(figure.acts)) if (action.time !== undefined) action.time = t;
        /* on the way from one movement to another */
        if (half) {
          const other = figure.acts[half];
          other.reset().play();
          other.setEffectiveWeight(0.5);
          figure.acts[anim].setEffectiveWeight(0.5);
        }
        figure.mixer.update(0);
        if (half) figure.acts[half].stop();
        figure.over = poseOf([guest.bent && 'bent', ...poses]);
        if (turn) figure.over = { ...figure.over, head: [...(figure.over.head || []), ['y', turn]] };
        figure.applyOver();
        /* somebody round: the body grows, head and hands keep their size */
        if (round > 1) {
          figure.bones.hips.scale.set(round, 1, round);
          figure.bones.head.scale.set(1 / round, 1, 1 / round);
        }
        figure.root.updateMatrixWorld(true);
        held = thingsFor(T, figure);
        for (const name of things.filter(Boolean)) THINGS[name](held);
        figure.root.scale.setScalar(size);
        return figure.root;
      },
    };
  };
  /* how somebody looks when they are glad, tired of waiting, or about to leave */
  const MOODS = {
    glad: { brows: 'default', fBrowY: 3, fBrowRot: -4, mouth: 'small', fMouthSize: -4 },
    tired: { brows: 'worried', fBrowRot: -4, fBrowSize: 2, mouth: 'small', fMouthSize: -4 },
    angry: { brows: 'angry', fBrowY: -3, fBrowRot: 4, fBrowSize: 4, mouth: 'small', fMouthSize: -4, blush: 1 },
  };
  window.dinerGuests = { MOODS, dress, actor, POSES, THINGS };
})();
