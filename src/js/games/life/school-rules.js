/* Wizard school, the House Cup board: each player is in a school house of their own, flies through seven school years and
   collects house points. The most points at the end win the cup. Word for word the rules of the big screen (server/school-life.js) */
const LifeSchool = (() => {
  /* six houses for six players: two players never share one */
  const HOUSES = ['Emberfox', 'Stormowl', 'Moonhare', 'Thornbear', 'Sunstag', 'Frostlynx'];
  /* what the spaces are: c class, a adventure, r creature, m mischief, s spell, t treasure, b match, d duel, F feast, S stop */
  const YEARS = [
    'acrmsScatF',
    'caSsrcbmatdF',
    'camrSscabrmF',
    'cdasrtcmacF',
    'camrscdSbarF',
    'cmadsSramcF',
    'casrtmbdasFS',
  ];
  const LONG_YEARS = [
    'acrmsScatF',
    'caSsrcbmatdacrsmaF',
    'camrSscabrmcatsadF',
    'cdasrtcmacbrsamcaF',
    'camrscdSbarcasmtaF',
    'cmadsSramcabcrsdaF',
    'casrtmbdascarsmctaFS',
  ];
  /* a class: its points at every feast, and what else it does */
  const CLASSES = [
    ['Potions', 15, 'Mischief costs you 10 more', 'potion'],
    ['Dragon Care', 15, 'A lost duel costs you 10', 'dragon'],
    ['Spells', 10, '5 points on Spell spaces', 'wand'],
    ['Creatures', 10, '5 more on Creature spaces', 'owl'],
    ['Flying', 10, '10 more when you win a match', 'broom'],
    ['Dueling', 10, '10 more when you win a duel', 'hat'],
    ['History', 10, '5 more on Adventure spaces', 'scroll'],
    ['Night Sky', 5, 'Your lucky number gives 5 more', 'moon'],
    ['Maps', 10, '10 points on Treasure spaces', 'chest'],
    ['Magic Plants', 5, 'Each pet gives 5 more at feasts', 'mushroom'],
    ['Riddles', 10, '5 more on Class spaces', 'spellbook'],
    ['Crystal Ball', 5, '20 points each time you spin a 7', 'crystal'],
  ];
  const LESSONS = [
    ['Brew a potion that hums', 'Stir the cauldron to the left', 'Bottle a little moonlight'],
    ['Feed the baby dragons', 'Polish a dragon’s scales', 'Teach a dragon to sit'],
    ['Make a feather dance', 'Light a candle from across the room', 'Turn a teacup into a hat'],
    ['Brush the winged horse', 'Learn what owls are saying', 'Count the legs of a thousand-legger'],
    ['Fly a figure eight', 'Land on one foot', 'Race the clouds'],
    ['Practice the spark shield', 'Learn the tickle spell', 'Bow before you duel'],
    ['The ghost teacher falls asleep', 'Read a diary that writes back', 'Meet a king in a painting'],
    ['Name a new star', 'Draw the map of the moon', 'Stay awake for the comet'],
    ['Map the moving stairs', 'Find the room that hides', 'Draw the forest from above'],
    ['Repot a singing flower', 'Trade seeds with a tree', 'Water the sleepy vines'],
    ['Answer the stone sphinx', 'Solve the door with no handle', 'Guess what the mirror thinks'],
    ['See tomorrow’s dinner in the glass', 'Read the tea leaves', 'Find a lost sock in the crystal'],
  ];
  const ADVENTURES = [
    ['Find a secret passage', 15, 0, 'lantern'],
    ['Ride with the lake giant', 15, 0, 'frog'],
    ['Cross the whispering forest', 20, 0, 'moon'],
    ['Help a lost ghost find its room', 10, 0, 'ghost'],
    ['Climb the tallest tower', 10, 0, 'castle'],
    ['Calm a storm with a song', 15, 0, 'wand'],
    ['Win the riddle of the old bridge', 20, 0, 'scroll'],
    ['Catch the runaway cauldron', 10, 0, 'cauldron'],
    ['Save the school choir of toads', 10, 0, 'frog'],
    ['Talk a troll out of the kitchen', 15, 0, 'cookie'],
    ['Find the door behind the waterfall', 15, 0, 'lantern'],
    ['Ride the night train to the end', 10, 0, 'star'],
    ['Free a star stuck in the old tree', 15, 0, 'star'],
    ['Skate across the frozen lake', 10, 0, 'moon'],
    ['Bring the snowman his hat back', 10, 0, 'hat'],
    ['Light all the lanterns with one spell', 15, 0, 'lantern'],
    ['Sneak a dragon back to its nest', 20, 0, 'dragon'],
    ['Play chess against the statue', 15, 0, 'castle'],
    ['Return a book that is 300 years late', 10, 0, 'spellbook'],
    ['Follow the map that draws itself', 15, 0, 'scroll'],
    ['Find the kitchen behind a painting', 10, 0, 'cake'],
    ['Repair the big clock', 15, 0, 'star'],
    ['Wake the sleeping stairs', 10, 0, 'castle'],
    ['Win the pumpkin boat race', 15, 0, 'cup'],
    ['Carry a letter through the snowstorm', 15, 0, 'owl'],
    ['Learn the secret handshake of the knights', 10, 0, 'hat'],
    ['Dance with the ghosts at midnight', 15, 0, 'ghost'],
    ['Spend a night in the haunted hut', 20, 0, 'candle'],
    ['Sell candy on the train', 0, 20, 'cookie'],
    ['Help out in the joke shop', 0, 20, 'gift'],
    ['Win a bet against a goblin', 0, 30, 'coins'],
    ['Deliver owls on a rainy day', 0, 20, 'owl'],
    ['Find gold in an old robe', 0, 30, 'coins'],
    ['Sell your magic fudge', 0, 20, 'cake'],
    ['Polish cups for the headmaster', 0, 20, 'cup'],
    ['Paint a portrait that winks', 0, 30, 'crystal'],
  ];
  /* the pets: what each one costs in the shop, its points at every feast, and its picture */
  const PETS = [
    ['Owl', 10, 7, 'owl'],
    ['Cat', 5, 6, 'cat'],
    ['Toad', 0, 5, 'frog'],
    ['Fox Cub', 15, 8, 'fox'],
    ['Bat', 20, 9, 'bat'],
    ['Dragon', 30, 10, 'dragon'],
  ];
  /* a creature that follows you from now on, or, if you have one, what it does for your house */
  const CREATURES = [
    ['An owl brings you a letter and stays', 'Your owl finds a lost exam'],
    ['An owl falls asleep on your broom', 'Your owl wins the letter race'],
    ['An owl thinks your hat is its nest', 'Your owl wakes the whole class on time'],
    ['A cat follows you out of the library', 'Your cat catches the cheese thief'],
    ['A cat sits on your homework and stays', 'Your cat guards the door all night'],
    ['A cat picks your bed as its bed', 'Your cat makes the headmaster smile'],
    ['A toad hops into your pocket', 'Your toad sings at the concert'],
    ['A toad jumps out of your cauldron', 'Your toad wins the big jump'],
    ['A toad wants to hear your story', 'Your toad finds the missing ring'],
    ['A fox cub follows your footprints', 'Your fox cub digs up an old cup'],
    ['A fox cub steals your scarf and your heart', 'Your fox cub leads you out of the maze'],
    ['A fox cub waits for you in the snow', 'Your fox cub scares off a troll'],
    ['A bat moves into your sleeve', 'Your bat finds the way in the dark'],
    ['A bat hangs itself on your broom', 'Your bat hears the secret password'],
    ['A bat likes your late night reading', 'Your bat wins the night flight'],
    ['A dragon egg hatches in your hands', 'Your dragon lights the great fireplace'],
    ['A tiny dragon hides in your bag', 'Your dragon warms the whole class'],
    ['A lonely dragon wants to play', 'Your dragon roasts the best nuts'],
  ];
  const CREATURE_POINTS = 10,
    MOST_PETS = 4;
  const MISCHIEF = [
    ['Out of bed after midnight', 10, 'lantern'],
    ['Your potion blows up', 10, 'potion'],
    ['You sleep through History', 5, 'moon'],
    ['A frog in the teacher’s hat', 10, 'hat'],
    ['You fly through the great hall', 15, 'broom'],
    ['Your homework runs away', 5, 'scroll'],
    ['Giggling in the library', 5, 'spellbook'],
    ['You wake the grumpy painting', 5, 'ghost'],
    ['The soup turns blue', 10, 'cauldron'],
    ['Snowball through the window', 10, 'star'],
    ['You turn the class green', 15, 'frog'],
    ['Caught in the secret kitchen', 10, 'cookie'],
    ['Your broom knocks over a knight', 10, 'broom'],
    ['You feed the dragon your essay', 10, 'dragon'],
    ['The singing book will not stop', 5, 'spellbook'],
    ['You shrink the school mop', 5, 'wand'],
    ['Late for the train', 5, 'lantern'],
    ['Fireworks in the hallway', 15, 'star'],
    ['You glue the chess pieces down', 10, 'castle'],
    ['A ghost tells on you', 10, 'ghost'],
    ['Bubbles all over the stairs', 5, 'potion'],
    ['You swap the signs on the doors', 10, 'scroll'],
  ];
  /* where a spell card comes from */
  const SPELL_PLACES = [
    ['An old book opens by itself', 'spellbook'],
    ['A ghost tells you a secret', 'ghost'],
    ['Your wand does something new', 'wand'],
    ['A note falls out of a clock', 'scroll'],
    ['The mirror whispers to you', 'crystal'],
    ['You learn it in a dream', 'moon'],
    ['A teacher shows you a trick', 'hat'],
    ['You read the stars right', 'star'],
    ['The old tree teaches you', 'mushroom'],
    ['It is written under your desk', 'lantern'],
    ['A wizard in a painting shows you', 'castle'],
    ['You mix up two spells, and it works', 'potion'],
    ['The wind writes it in the snow', 'star'],
    ['A parrot repeats it all day', 'owl'],
  ];
  const SPELLS = [
    ['Tickling feet', 10],
    ['Warm socks', 10],
    ['Endless candy', 10],
    ['Talking shoes', 10],
    ['Floating', 15],
    ['Invisible ink', 15],
    ['Instant snow', 15],
    ['Singing flowers', 15],
    ['Cat language', 20],
    ['Light in the dark', 20],
    ['Two places at once', 20],
    ['Dragon friend', 25],
    ['Stop the clock', 25],
    ['Walk through walls', 30],
    ['The oldest spell', 30],
  ];
  const TREASURES = [
    ['A chest at the bottom of the lake', 40],
    ['A goblin pays you back', 30],
    ['Gold behind a loose brick', 30],
    ['A wishing well gives back', 20],
    ['A ring in the dragon’s nest', 50],
    ['A crown in the lost and found', 50],
    ['A bag of gold in the old tree', 30],
    ['The pirate ghost shares', 40],
    ['A coin that never runs out', 40],
    ['Pearls from the mermaids', 30],
  ];
  const MATCHES = [
    'Sky race',
    'Match in the rain',
    'Night match',
    'Match on the frozen lake',
    'Match over the forest',
    'Cup match',
  ];
  const DUELS = [
    'Duel on the bridge',
    'Duel in the great hall',
    'Duel at midnight',
    'Duel in the snow',
    'Duel on the tower',
    'Duel in the library, very quietly',
    'Duel by the lake',
  ];
  const FEASTS = [
    'Welcome Feast',
    'Pumpkin Feast',
    'Snow Feast',
    'Lantern Feast',
    'Spring Feast',
    'Dragon Feast',
    'Farewell Feast',
  ];
  /* clubs: what to join at the third stop */
  const CLUBS = [
    ['Choir', '5 points at every feast', 'ghost'],
    ['Explorers', '10 more on Adventure spaces', 'lantern'],
    ['Dueling Club', '15 more for each duel you win', 'hat'],
    ['Prank Club', 'Mischief gives you 10 points', 'potion'],
    ['Flying Club', '15 more for each match you win', 'broom'],
  ];
  const QUESTIONS = [
    [
      'A door in the castle has no handle. What do you do?',
      'Knock politely',
      'Look for a secret switch',
      'Ask the painting beside it',
    ],
    ['What is in your school bag?', 'Snacks for everyone', 'Three books and a lantern', 'Nobody knows, and it moves'],
    ['A dragon blocks the hallway. And now?', 'Tickle it', 'Tell it a story', 'Take the window'],
    ['Which smell do you like best?', 'Old books', 'Rain on the forest', 'Warm cookies'],
    ['You find a potion without a name. What now?', 'Smell it first', 'Ask a teacher', 'One small sip'],
    ['Where do you like to read?', 'High up in a tower', 'Under the old tree', 'In bed with a lantern'],
    ['What would you ask a ghost?', 'What is the best hiding place?', 'Are you lonely?', 'Can you teach me that?'],
    ['Pick a sound.', 'A crackling fire', 'Wind in the sails', 'An owl at night'],
    ['Your friend lost a hat in the lake. You…', 'jump right in', 'ask the lake giant', 'build a fishing rod'],
    ['Which power would you take?', 'Talk to animals', 'Fly without a broom', 'Never be cold again'],
    ['What makes a good wizard?', 'Courage', 'Curiosity', 'Kindness'],
    [
      'It is midnight and you are hungry. You…',
      'sneak to the kitchen',
      'wait for breakfast',
      'have a secret cookie jar',
    ],
  ];
  const WANDS = ['Oak', 'Willow', 'Cherry', 'Birch', 'Silver', 'Maple', 'Moonwood', 'Ebony', 'Ivy', 'Apple'];
  const CLOAK_PRICE = 20,
    CLASS_POINTS = 10,
    OTHERS_CLASS = 5,
    LUCKY = 5,
    DUEL_POINTS = 15,
    MATCH_POINTS = 20,
    TOURNAMENT = [30, 15, 5],
    CUP_BONUS = [20, 15, 10, 5, 0, 0],
    GOLD_FOR_A_POINT = 10;
  const SPIN_MS = 2400,
    TILE_MS = 330,
    CARD_MS = 3400,
    SORTED_MS = 4600,
    CAST_MS = 15000,
    CONTEST_MS = 2600;

  const shuffled = (list, rng) => {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const k = Math.floor(rng() * (i + 1));
      [out[i], out[k]] = [out[k], out[i]];
    }
    return out;
  };
  const pickOne = (list, rng) => list[Math.floor(rng() * list.length)];
  const numbered = list => list.map((_, k) => k);
  const plus = n => (n < 0 ? '−' : '+') + Math.abs(n);
  const points = n => `${plus(n)} point${Math.abs(n) === 1 ? '' : 's'}`;
  const withA = word => (/^[AEIOU]/i.test(word) ? 'an ' : 'a ') + word;
  /* no name ends up as "Chris's" in one place and "Chris’" in another */
  const whose = name => name + '’s';

  /* a new road: stops and feasts keep their place, the other spaces of a year change places, and no story comes twice */
  function dealSchool(rng, long) {
    const pile = {
      c: shuffled(numbered(LESSONS.flat()), rng),
      a: shuffled(numbered(ADVENTURES), rng),
      r: shuffled(numbered(CREATURES), rng),
      m: shuffled(numbered(MISCHIEF), rng),
      s: shuffled(numbered(SPELL_PLACES), rng),
      t: shuffled(numbered(TREASURES), rng),
      b: shuffled(numbered(MATCHES), rng),
      d: shuffled(numbered(DUELS), rng),
    };
    const used = {},
      next = kind => {
        const n = (used[kind] = (used[kind] || 0) + 1) - 1;
        if (kind === 'S' || kind === 'F') return kind + n;
        return kind + pile[kind][n % pile[kind].length];
      };
    return (long ? LONG_YEARS : YEARS).flatMap(year => {
      const fixed = kind => kind === 'S' || kind === 'F',
        free = [...year].filter(kind => !fixed(kind));
      let best = null,
        fewest = Infinity;
      /* the same kind twice in a row is dull: of a few tries, the one with the fewest */
      for (let k = 0; k < 12 && fewest; k++) {
        const mixed = shuffled(free, rng),
          kinds = [...year].map(kind => (fixed(kind) ? kind : mixed.shift())),
          twins = kinds.filter((kind, i) => kind === kinds[i - 1]).length;
        if (twins < fewest) [best, fewest] = [kinds, twins];
      }
      return best.map(next);
    });
  }
  const kindAt = (state, i) => state.board[i][0];
  const storyAt = (state, i) => +state.board[i].slice(1);

  const newStudent = () => ({
    order: null,
    points: 0,
    gold: 20,
    classes: [],
    exam: 0,
    pets: [],
    spells: [],
    cloak: 0,
    wand: 0,
    club: null,
    champion: 0,
  });
  const has = (player, name) => player.classes.some(id => CLASSES[id][0] === name);
  const inClub = (player, name) => player.club != null && CLUBS[player.club][0] === name;
  const petPoints = player =>
    player.pets.reduce((sum, pet) => sum + PETS[pet][2] + (has(player, 'Magic Plants') ? 5 : 0), 0);
  const feastPoints = player =>
    player.classes.reduce((sum, id) => sum + CLASSES[id][1], 0) +
    player.exam +
    petPoints(player) +
    (inClub(player, 'Choir') ? 5 : 0);
  const spellPoints = player => player.spells.reduce((sum, id) => sum + SPELLS[id][1], 0);
  const goldPoints = player => Math.floor(player.gold / GOLD_FOR_A_POINT);
  const total = player => player.points + spellPoints(player) + goldPoints(player);
  /* nobody has fewer than no points */
  function give(player, amount) {
    const before = player.points;
    player.points = Math.max(0, before + amount);
    return player.points - before;
  }

  /* what the game does next is told through `table`: rng, names, say(text), lock(ms), next() and contest(offer) */
  function begin(state, seat, table) {
    state.questions = state.questions || shuffled(numbered(QUESTIONS), table.rng);
    const question = QUESTIONS[state.questions.pop() ?? 0];
    state.offer = {
      k: 'sort',
      q: question[0],
      o: question.slice(1).map(name => ({ name })),
    };
  }
  /* the hat listens to the answer, and only ever picks a house that nobody has */
  function sortInto(state, seat, answer, table) {
    const taken = state.P.map(q => state.pl[q].order),
      free = numbered(HOUSES).filter(house => !taken.includes(house));
    state.hat = state.hat ?? Math.floor(table.rng() * 60);
    const player = state.pl[seat];
    player.order = free[(answer + state.hat) % free.length];
    player.path = 'college';
    player.pos = -1;
    state.choose = 0;
    state.mv = {
      by: seat,
      k: (state.mvk = (state.mvk || 0) + 1),
      from: { pos: null, path: null },
      to: { pos: -1, path: 'college' },
    };
    card(state, seat, { k: 'sorted', house: player.order });
    table.say(`${table.names[seat]} is in ${HOUSES[player.order]}!`);
    const lucky = state.P.map(q => state.pl[q].wand),
      wands = shuffled(
        numbered(WANDS).filter(k => !lucky.includes(k + 1)),
        table.rng,
      ).slice(0, 3);
    state.offer = {
      k: 'wand',
      q: 'Pick your wand',
      hint: `Each time anyone spins its lucky number, you get ${LUCKY} points.`,
      o: wands.map(k => ({ name: WANDS[k], text: 'Lucky number', amt: k + 1, pic: 'wand' })),
    };
    table.lock(SORTED_MS);
  }
  /* the card that the big screen shows, and whose it is */
  function card(state, seat, event) {
    state.ev = { k: 'school', ...event, s: seat, n: (state.evn = (state.evn || 0) + 1) };
    return state.ev;
  }
  const classCard = id => ({
    name: CLASSES[id][0],
    text: CLASSES[id][2],
    amt: CLASSES[id][1],
    pic: CLASSES[id][3],
    id,
  });
  function offerClasses(state, seat, table) {
    const taken = state.P.flatMap(q => state.pl[q].classes),
      free = numbered(CLASSES).filter(id => !taken.includes(id)),
      first = !state.pl[seat].classes.length;
    state.offer = {
      k: 'class',
      q: first ? 'Pick your first class' : 'And your second class',
      hint: 'The number is what you get at every feast.',
      o: shuffled(free, table.rng).slice(0, 4).map(classCard),
    };
  }
  function offerPets(state, seat) {
    const player = state.pl[seat];
    state.offer = {
      k: 'pet',
      q: 'Pick a pet',
      hint: `It follows you from now on and gives points at every feast. You have ${player.gold} gold.`,
      o: numbered(PETS)
        .filter(id => !player.pets.includes(id))
        .map(id => ({
          name: PETS[id][0],
          text: `${PETS[id][2]} points at every feast`,
          pic: PETS[id][3],
          gold: PETS[id][1],
          off: PETS[id][1] > player.gold ? 1 : 0,
          id,
        })),
    };
  }
  function offerClubs(state, table) {
    state.offer = {
      k: 'club',
      q: 'Join a club',
      o: shuffled(numbered(CLUBS), table.rng)
        .slice(0, 3)
        .map(id => ({ name: CLUBS[id][0], text: CLUBS[id][1], pic: CLUBS[id][2], id })),
    };
  }
  const offerRivals = (state, seat, title) => ({
    k: 'rival',
    q: title,
    hint: `Pick who you duel. Both spin, and the higher number wins ${DUEL_POINTS} points.`,
    title,
    o: state.P.filter(q => q !== seat).map(rival => ({ rival })),
  });
  const contest = (kind, by, who, title) => ({ k: 'contest', kind, by, who, title, cast: {} });
  function addPet(player, id) {
    player.pets.push(id);
  }

  /* a choice on the phone */
  function pick(state, seat, index, table) {
    const offer = state.offer,
      player = state.pl[seat],
      name = table.names[seat],
      choice = offer.o && offer.o[index];
    if (!choice || choice.off) return;
    if (offer.k === 'sort') return sortInto(state, seat, index, table);
    if (offer.k === 'wand') {
      player.wand = choice.amt;
      table.say(`${name} has ${withA(choice.name)} wand: lucky number ${choice.amt}`);
      state.offer = null;
      return table.next();
    }
    if (offer.k === 'class') {
      player.classes.push(choice.id);
      table.say(`${name} takes ${choice.name}: ${choice.amt} points at every feast`);
      if (player.classes.length < 2) return offerClasses(state, seat, table);
      return stopDone(state, table);
    }
    if (offer.k === 'pet') {
      player.gold -= choice.gold;
      addPet(player, choice.id);
      table.say(`${name} has a new pet: ${withA(choice.name.toLowerCase())}`);
      card(state, seat, {
        band: 'A NEW PET',
        title: `${withA(choice.name).replace(/^a/, 'A')} follows you now`,
        pic: choice.pic,
        big: `${plus(PETS[choice.id][2] + (has(player, 'Magic Plants') ? 5 : 0))} at every feast`,
        mood: 'cheer',
      });
      table.lock(CARD_MS);
      return stopDone(state, table);
    }
    if (offer.k === 'club') {
      player.club = choice.id;
      table.say(`${name} joins the ${choice.name.replace(/ Club$/, '')} club`);
      card(state, seat, { band: 'A NEW CLUB', title: choice.name, pic: choice.pic, note: choice.text, mood: 'cheer' });
      table.lock(CARD_MS);
      return stopDone(state, table);
    }
    if (offer.k === 'rival') {
      state.offer = null;
      table.contest(contest('duel', seat, [seat, choice.rival], offer.title));
    }
  }
  /* after a choice at a stop the same player spins again */
  function stopDone(state, table) {
    state.offer = null;
    state.again = 1;
    table.again();
  }
  function buyCloak(state, seat, table) {
    const player = state.pl[seat];
    if (state.offer || player.cloak || player.gold < CLOAK_PRICE || player.order == null) return;
    player.gold -= CLOAK_PRICE;
    player.cloak = 1;
    table.say(`${table.names[seat]} has a hiding cloak`);
    state.buy = { s: seat, k: 'cloak', text: state.msg, at: (state.buyN = (state.buyN || 0) + 1) };
  }

  /* lucky numbers and the crystal ball, whenever a wheel stops */
  function luckOf(state, seat, n, table) {
    const calls = [];
    state.P.forEach(q => {
      const player = state.pl[q];
      if (player.wand !== n) return;
      const amount = LUCKY + (has(player, 'Night Sky') ? 5 : 0);
      give(player, amount);
      calls.push({ c: 'pay', s: q, t: `Lucky ${n}! ${points(amount)} for ${table.names[q]}` });
    });
    if (n === 7 && has(state.pl[seat], 'Crystal Ball')) {
      give(state.pl[seat], 20);
      calls.push({ c: 'pay', s: seat, t: `The crystal ball saw it! +20 points for ${table.names[seat]}` });
    }
    return calls;
  }
  /* the wheel has stopped at n: fly there, and the space says what happens */
  function fly(state, seat, n, table) {
    const player = state.pl[seat],
      from = { pos: player.pos, path: player.path },
      last = state.board.length - 1,
      paid = [],
      luck = luckOf(state, seat, n, table);
    let pos = player.pos;
    for (let k = 0; k < n && pos < last; k++) {
      pos++;
      const kind = kindAt(state, pos);
      if (kind === 'F') {
        const amt = feastPoints(player);
        give(player, amt);
        paid.push({ i: pos, amt });
      }
      if (kind === 'S') break;
    }
    player.pos = pos;
    state.again = 0;
    state.offer = null;
    const story = land(state, seat, pos, table),
      event = card(state, seat, { i: pos, move: 1, ...story.card });
    state.spin = n;
    state.spinId++;
    state.sx = luck;
    state.paid = paid;
    state.again = story.again ? 1 : 0;
    state.mv = {
      by: seat,
      k: (state.mvk = (state.mvk || 0) + 1),
      from,
      to: { pos: player.pos, path: player.path },
      spin: n,
    };
    table.say(`${table.names[seat]} spun ${n}. ${event.title}${event.big ? ': ' + event.big : ''}`);
    const steps = player.pos - from.pos,
      wait = SPIN_MS + 400 + steps * TILE_MS + 220 + CARD_MS + luck.length * 600;
    table.lock(wait);
    if (story.contest) return table.contest(story.contest, wait);
    if (story.match) return table.match(wait);
    if (!state.offer && !story.again) table.next();
  }
  /* big exams: the same wheel, but the broom stays where it is */
  function takeExam(state, seat, n, table) {
    const player = state.pl[seat],
      better = n >= 8 ? 10 : n >= 4 ? 5 : 0,
      at = { pos: player.pos, path: player.path };
    state.sx = luckOf(state, seat, n, table);
    player.exam += better;
    const gain = give(player, better ? n * 2 : 5);
    card(state, seat, {
      move: 1,
      band: 'BIG EXAMS',
      title: better === 10 ? 'Top of the class!' : better ? 'You passed!' : 'At least you tried',
      pic: 'scroll',
      big: points(gain),
      note: better ? `And ${better} more at every feast` : 'An 8, 9 or 10 is the best result',
      mood: better ? 'cheer' : 'happy',
    });
    state.offer = null;
    state.spin = n;
    state.spinId++;
    state.paid = [];
    state.mv = { by: seat, k: (state.mvk = (state.mvk || 0) + 1), from: at, to: at, spin: n };
    table.say(`${table.names[seat]} spun ${n}. ${state.ev.title}`);
    table.lock(SPIN_MS + 620 + CARD_MS + state.sx.length * 600);
    table.next();
  }
  function land(state, seat, i, table) {
    const player = state.pl[seat],
      { rng, names } = table,
      kind = kindAt(state, i),
      story = storyAt(state, i);
    if (kind === 'c') {
      const id = Math.floor(story / 3),
        owner = state.P.find(q => state.pl[q].classes.includes(id)),
        gain = give(player, CLASS_POINTS + (owner === seat ? OTHERS_CLASS : 0) + (has(player, 'Riddles') ? 5 : 0));
      if (owner && owner !== seat) give(state.pl[owner], OTHERS_CLASS);
      return {
        card: {
          band: CLASSES[id][0].toUpperCase() + ' CLASS',
          title: LESSONS.flat()[story],
          pic: CLASSES[id][3],
          big: points(gain),
          note:
            owner === seat
              ? 'It is your own class: 5 more'
              : owner
                ? `It is ${whose(names[owner])} class: +${OTHERS_CLASS} for ${names[owner]}`
                : '',
          mood: 'cheer',
        },
      };
    }
    if (kind === 'a') {
      const [title, amount, gold, pic] = ADVENTURES[story],
        more = (has(player, 'History') ? 5 : 0) + (inClub(player, 'Explorers') ? 10 : 0),
        gain = give(player, amount + more);
      player.gold += gold;
      return {
        card: {
          band: 'ADVENTURE',
          title,
          pic,
          big: [gold ? `+${gold} gold` : '', gain ? points(gain) : ''].filter(Boolean).join(' and '),
          mood: 'cheer',
        },
      };
    }
    if (kind === 'r') {
      const id = Math.floor(story / 3),
        [joins, helps] = CREATURES[story],
        extra = has(player, 'Creatures') ? 5 : 0;
      if (!player.pets.includes(id) && player.pets.length < MOST_PETS) {
        addPet(player, id);
        if (extra) give(player, extra);
        return {
          card: {
            band: 'A NEW PET',
            title: joins,
            pic: PETS[id][3],
            big: `${plus(PETS[id][2] + (has(player, 'Magic Plants') ? 5 : 0))} at every feast`,
            note: extra ? `${points(extra)} for your Creatures class` : '',
            mood: 'cheer',
            pet: id,
          },
        };
      }
      const gain = give(player, CREATURE_POINTS + extra);
      return {
        card: {
          band: 'CREATURE',
          title: player.pets.includes(id) ? helps : `You help ${withA(PETS[id][0].toLowerCase())} find its way home`,
          pic: PETS[id][3],
          big: points(gain),
          mood: 'cheer',
        },
      };
    }
    if (kind === 'm') {
      const [title, amount, pic] = MISCHIEF[story],
        base = { band: 'MISCHIEF', title, pic };
      if (inClub(player, 'Prank Club'))
        return { card: { ...base, big: points(give(player, 10)), note: 'The Prank Club loves it', mood: 'cheer' } };
      if (player.cloak) {
        player.cloak = 0;
        return { card: { ...base, big: 'Nobody saw you', note: 'Your hiding cloak is used up', mood: 'happy' } };
      }
      const lost = give(player, -amount - (has(player, 'Potions') ? 10 : 0));
      return {
        card: {
          ...base,
          big: lost ? points(lost) : 'No points to lose',
          note: lost ? '' : 'Lucky you',
          mood: lost ? 'lose' : 'happy',
        },
      };
    }
    if (kind === 's') {
      const [title, pic] = SPELL_PLACES[story],
        own = state.P.flatMap(q => state.pl[q].spells),
        left = numbered(SPELLS).filter(id => !own.includes(id)),
        gain = has(player, 'Spells') ? give(player, 5) : 0;
      player.spells.push(pickOne(left.length ? left : numbered(SPELLS), rng));
      return {
        card: {
          band: 'SPELL CARD',
          title,
          pic,
          big: 'A secret spell card',
          note: gain ? `And ${points(gain)} for your Spells class` : 'It adds points at the end',
          mood: 'cheer',
        },
      };
    }
    if (kind === 't') {
      const [title, gold] = TREASURES[story],
        gain = has(player, 'Maps') ? give(player, 10) : 0;
      player.gold += gold;
      return {
        card: {
          band: 'TREASURE',
          title,
          pic: 'chest',
          big: `+${gold} gold` + (gain ? ` and ${points(gain)}` : ''),
          mood: 'cheer',
        },
      };
    }
    if (kind === 'F')
      return {
        card: {
          band: 'GREAT FEAST',
          title: FEASTS[story],
          pic: 'cake',
          big: points(feastPoints(player)),
          note: player.classes.length ? 'From your classes and pets' : 'Your classes and pets give points here',
          mood: 'cheer',
        },
      };
    if (kind === 'b')
      return {
        match: 1,
        card: {
          band: 'BROOM MATCH',
          title: MATCHES[story],
          pic: 'broom',
          big: `${MATCH_POINTS} points to win`,
          note: 'Everyone picks a number on their phone',
          mood: 'cheer',
        },
      };
    if (kind === 'd') {
      const title = DUELS[story],
        rivals = state.P.filter(q => q !== seat),
        only = rivals.length === 1 ? rivals[0] : null;
      if (!only) state.offer = offerRivals(state, seat, title);
      return {
        contest: only ? contest('duel', seat, [seat, only], title) : null,
        card: {
          band: 'DUEL',
          title,
          pic: 'wand',
          big: `${DUEL_POINTS} points to win`,
          note: only ? `You against ${names[only]}` : 'Pick who you duel on your phone',
          mood: 'cheer',
        },
      };
    }
    return stop(state, seat, story, table);
  }
  /* the six stops, where nobody flies past */
  function stop(state, seat, number, table) {
    const player = state.pl[seat],
      { names } = table;
    if (number === 0) {
      offerClasses(state, seat, table);
      return {
        card: {
          band: 'STOP',
          title: 'Time to pick your classes',
          pic: 'spellbook',
          note: 'Two of them, on your phone',
          mood: 'cheer',
        },
      };
    }
    if (number === 1) {
      offerPets(state, seat);
      return {
        card: { band: 'STOP', title: 'The creature shop', pic: 'owl', note: 'Pick a pet on your phone', mood: 'cheer' },
      };
    }
    if (number === 2) {
      offerClubs(state, table);
      return {
        card: {
          band: 'STOP',
          title: 'Time to join a club',
          pic: 'star',
          note: 'Pick one on your phone',
          mood: 'cheer',
        },
      };
    }
    if (number === 3) {
      state.offer = { k: 'exam', q: 'Big exams: spin!', hint: 'The higher, the better your feasts.' };
      return {
        card: { band: 'STOP', title: 'The big exams', pic: 'scroll', note: 'Spin as high as you can', mood: 'happy' },
      };
    }
    if (number === 4) {
      const champion = state.P.find(q => state.pl[q].champion);
      if (!champion)
        return {
          contest: contest('tournament', seat, state.P.slice(), 'The Tournament'),
          card: {
            band: 'STOP',
            title: 'The Tournament begins!',
            pic: 'cup',
            big: '30 points to win',
            note: 'Everybody spins',
            mood: 'cheer',
          },
        };
      return {
        contest: contest('champion', seat, [seat, champion], 'Beat the champion'),
        card: {
          band: 'STOP',
          title: `${names[champion]} is the champion`,
          pic: 'cup',
          big: `${DUEL_POINTS} points to win`,
          note: 'Duel for the title',
          mood: 'cheer',
        },
      };
    }
    player.retired = 1;
    const place = state.P.filter(q => state.pl[q].retired).length,
      bonus = CUP_BONUS[place - 1];
    player.retPlace = place;
    if (bonus) give(player, bonus);
    return {
      card: {
        band: 'THE HOUSE CUP',
        title: `${['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'][place - 1]} in the great hall`,
        pic: 'cup',
        big: bonus ? points(bonus) : 'You made it!',
        note: 'The cup goes to the most points',
        mood: 'cheer',
      },
    };
  }
  /* one more number in a duel or the tournament; nobody gets a number twice, so there is always one winner */
  function cast(state, seat, rng) {
    const offer = state.offer,
      used = Object.values(offer.cast),
      free = Array.from({ length: 10 }, (_, k) => k + 1).filter(n => !used.includes(n));
    offer.cast[seat] = pickOne(free, rng);
    return offer.who.every(q => offer.cast[q]);
  }
  function settle(state, table) {
    const offer = state.offer,
      { names } = table,
      rank = offer.who.slice().sort((a, b) => offer.cast[b] - offer.cast[a]),
      [winner, second] = rank,
      gains = {},
      gain = (seat, amount) => (gains[seat] = (gains[seat] || 0) + give(state.pl[seat], amount)),
      isDuel = offer.kind !== 'tournament';
    if (isDuel) {
      const player = state.pl[winner];
      gain(winner, DUEL_POINTS + (has(player, 'Dueling') ? 10 : 0) + (inClub(player, 'Dueling Club') ? 15 : 0));
      if (has(state.pl[second], 'Dragon Care')) gain(second, -10);
    } else rank.slice(0, Math.min(3, rank.length - 1 || 1)).forEach((seat, k) => gain(seat, TOURNAMENT[k]));
    if (offer.kind !== 'duel') state.P.forEach(q => (state.pl[q].champion = q === winner ? 1 : 0));
    state.offer = null;
    card(state, winner, {
      k: 'contest',
      kind: offer.kind,
      who: offer.who,
      cast: offer.cast,
      title: offer.title,
      win: winner,
      rank,
      gains,
      card: {
        band: isDuel ? (offer.kind === 'champion' ? 'THE CHAMPION' : 'DUEL') : 'THE TOURNAMENT',
        title: offer.kind === 'champion' ? 'The champion!' : isDuel ? 'Wins the duel!' : 'Wins the tournament!',
        pic: offer.kind === 'duel' ? 'wand' : 'cup',
        big: points(gains[winner]),
        note: rank
          .slice(1)
          .filter(q => gains[q])
          .map(q => `${names[q]}: ${points(gains[q])}`)
          .join(' · '),
        mood: 'cheer',
      },
    });
    table.say(
      isDuel
        ? `${names[winner]} beats ${names[second]}: ${points(gains[winner])}`
        : `${names[winner]} wins the tournament: ${points(gains[winner])}`,
    );
    table.lock(CONTEST_MS + CARD_MS);
    table.next();
  }
  /* the winner of a broom match */
  function winMatch(player) {
    return give(player, MATCH_POINTS + (has(player, 'Flying') ? 10 : 0) + (inClub(player, 'Flying Club') ? 15 : 0));
  }
  /* what a computer player chooses */
  function botChoice(state, seat, rng) {
    const offer = state.offer,
      open = numbered(offer.o).filter(k => !offer.o[k].off);
    if (offer.k === 'class') return open.sort((a, b) => offer.o[b].amt - offer.o[a].amt + (rng() - 0.5) * 8)[0];
    return pickOne(open, rng);
  }
  /* who wins, and what stands beside each player at the end */
  function results(state) {
    const final = Object.fromEntries(state.P.map(q => [q, total(state.pl[q])])),
      top = Math.max(...Object.values(final)),
      best = state.P.filter(q => final[q] === top);
    return {
      final,
      top,
      best,
      parts: Object.fromEntries(
        state.P.map(q => [
          q,
          { points: state.pl[q].points, spells: spellPoints(state.pl[q]), gold: goldPoints(state.pl[q]) },
        ]),
      ),
    };
  }

  return {
    HOUSES,
    CLASSES,
    LESSONS,
    ADVENTURES,
    PETS,
    CREATURES,
    MISCHIEF,
    SPELL_PLACES,
    SPELLS,
    TREASURES,
    CLUBS,
    QUESTIONS,
    YEARS,
    LONG_YEARS,
    CAST_MS,
    CARD_MS,
    CLOAK_PRICE,
    MATCH_POINTS,
    dealSchool,
    newStudent,
    begin,
    pick,
    buyCloak,
    fly,
    takeExam,
    cast,
    settle,
    winMatch,
    botChoice,
    feastPoints,
    results,
  };
})();
