/*
 * Heads Up on ONE phone, passed around the room. The guesser holds the phone on their forehead,
 * screen facing out. Others give clues. Tilt down = got it, tilt up = pass (or tap the right / left
 * half). 60 s each, everyone takes a turn. Same word decks as the TV game. Pays coins like any game
 * (one record in the room history).
 */
(function () {
  const BANK = {
    Animals: [
      'penguin',
      'kangaroo',
      'giraffe',
      'octopus',
      'sloth',
      'flamingo',
      'elephant',
      'monkey',
      'chicken',
      'snake',
      'frog',
      'horse',
      'bunny',
      'squirrel',
      'bat',
      'owl',
      'crab',
      'shark',
      'dolphin',
      'turtle',
      'lion',
      'bear',
      'koala',
      'peacock',
      'gorilla',
      'duck',
      'goat',
      'pig',
      'cow',
      'camel',
      'seal',
      'hedgehog',
      'raccoon',
      'skunk',
      'spider',
      'bee',
      'butterfly',
      'mosquito',
      'worm',
      'parrot',
      'Chameleon',
      'Jellyfish',
      'Pelican',
      'Llama',
      'Woodpecker',
      'Ostrich',
      'zebra',
      'hippo',
      'rhino',
      'cheetah',
      'panda',
      'polar bear',
      'walrus',
      'beaver',
      'moose',
      'reindeer',
      'lobster',
      'starfish',
      'seahorse',
      'whale',
      'puppy',
      'kitten',
      'hamster',
      'goldfish',
      'mouse',
      'rooster',
      'turkey',
      'swan',
      'eagle',
      'vulture',
      'hummingbird',
      'ladybug',
      'ant',
      'grasshopper',
      'scorpion',
      'crocodile',
      'alligator',
      'lizard',
      'tortoise',
      'porcupine',
      'armadillo',
      'otter',
      'platypus',
      'meerkat',
      'lemur',
      'toucan',
    ],
    Actions: [
      'brushing teeth',
      'surfing',
      'bowling',
      'juggling',
      'skydiving',
      'ice skating',
      'knitting',
      'rowing a boat',
      'fishing',
      'doing laundry',
      'walking a dog',
      'changing a diaper',
      'building a snowman',
      'riding a horse',
      'playing guitar',
      'playing drums',
      'doing yoga',
      'lifting weights',
      'jump rope',
      'hula hoop',
      'karate',
      'taking a selfie',
      'sneezing',
      'yawning',
      'crying at a movie',
      'hiccups',
      'getting a shot',
      'opening a stuck jar',
      'parallel parking',
      'running late',
      'baking a cake',
      'flipping pancakes',
      'mopping',
      'painting nails',
      'blowing bubbles',
      'climbing a ladder',
      'swatting a fly',
      'Doing the worm',
      'Hula hooping',
      'Folding a fitted sheet',
      'Assembling IKEA furniture',
      'texting',
      'whistling',
      'sweeping',
      'ironing a shirt',
      'shoveling snow',
      'wrapping a present',
      'decorating a tree',
      'hanging lights',
      'sledding',
      'tying shoes',
      'sword fighting',
      'rock climbing',
      'golfing',
      'swimming',
      'diving',
      'singing karaoke',
      'conducting an orchestra',
      'playing piano',
      'typing',
      'eating spaghetti',
      'drinking through a straw',
      'blowing out candles',
      'peeling a banana',
      'making a snow angel',
      'hailing a taxi',
      'stepping on a Lego',
      'chopping wood',
      'milking a cow',
      'riding a roller coaster',
      'waving goodbye',
      'sleepwalking',
      'tightrope walking',
      'brushing a horse',
      'changing a light bulb',
      'shaking a snow globe',
    ],
    Jobs: [
      'firefighter',
      'dentist',
      'chef',
      'pilot',
      'astronaut',
      'magician',
      'mail carrier',
      'lifeguard',
      'hairdresser',
      'barista',
      'nurse',
      'teacher',
      'police officer',
      'zookeeper',
      'construction worker',
      'scientist',
      'cowboy',
      'pirate',
      'librarian',
      'waiter',
      'photographer',
      'plumber',
      'farmer',
      'clown',
      'mime',
      'ballerina',
      'referee',
      'judge',
      'doctor',
      'news anchor',
      'DJ',
      'Weather reporter',
      'Personal trainer',
      'Tattoo artist',
      'Crossing guard',
      'bus driver',
      'mechanic',
      'electrician',
      'carpenter',
      'veterinarian',
      'surgeon',
      'lawyer',
      'cashier',
      'baker',
      'butcher',
      'florist',
      'gardener',
      'painter',
      'sculptor',
      'singer',
      'actor',
      'comedian',
      'dancer',
      'author',
      'reporter',
      'detective',
      'spy',
      'soldier',
      'sailor',
      'flight attendant',
      'taxi driver',
      'truck driver',
      'delivery driver',
      'janitor',
      'security guard',
      'park ranger',
      'coach',
      'cheerleader',
      'tour guide',
      'Santa',
      'elf',
      'lumberjack',
      'beekeeper',
      'fisherman',
      'window washer',
    ],
    'At home': [
      'vacuum',
      'toaster',
      'blender',
      'microwave',
      'washing machine',
      'shower',
      'ceiling fan',
      'alarm clock',
      'remote control',
      'blanket fort',
      'bunk bed',
      'fridge',
      'stuck drawer',
      'squeaky door',
      'doorbell',
      'smoke alarm',
      'litter box',
      'houseplant',
      'fish tank',
      'night light',
      'hair dryer',
      'curling iron',
      'toothpaste',
      'Shower curtain',
      'Junk drawer',
      'Laundry basket',
      'Bean bag',
      'Lava lamp',
      'Bathtub',
      'Welcome mat',
      'Toilet plunger',
      'Air fryer',
      'couch',
      'recliner',
      'lamp',
      'bookshelf',
      'coffee maker',
      'dishwasher',
      'oven',
      'stove',
      'kettle',
      'can opener',
      'cutting board',
      'spatula',
      'rolling pin',
      'oven mitt',
      'ironing board',
      'broom',
      'dustpan',
      'mop bucket',
      'trash can',
      'recycling bin',
      'mailbox',
      'garage door',
      'stairs',
      'closet',
      'mirror',
      'hamper',
      'pillow',
      'comforter',
      'crib',
      'rocking chair',
      'piano',
      'Christmas tree',
      'fireplace',
      'thermostat',
      'light switch',
      'extension cord',
      'phone charger',
      'Wi-Fi router',
      'game console',
      'vacuum robot',
    ],
    Food: [
      'spaghetti',
      'taco',
      'hot dog',
      'ice cream cone',
      'corn on the cob',
      'popcorn',
      'sushi',
      'lemon',
      'watermelon',
      'pizza',
      'cotton candy',
      'pancakes',
      'burrito',
      'cereal',
      'soup',
      'bubble gum',
      'hot sauce',
      'marshmallow',
      'pickle',
      'birthday cake',
      'coffee',
      'banana',
      'Waffle',
      'Lollipop',
      'Jello',
      'Pretzel',
      'Ramen',
      'Nachos',
      'Boba tea',
      'cheeseburger',
      'french fries',
      'chicken nuggets',
      'mac and cheese',
      'grilled cheese',
      'peanut butter and jelly',
      'bacon',
      'eggs',
      'toast',
      'bagel',
      'donut',
      'cupcake',
      'cookie',
      'brownie',
      'apple pie',
      'cheesecake',
      "s'mores",
      'candy cane',
      'gingerbread man',
      'hot chocolate',
      'eggnog',
      'fruitcake',
      'mashed potatoes',
      'turkey dinner',
      'cranberry sauce',
      'corn dog',
      'fried chicken',
      'lobster',
      'salad',
      'broccoli',
      'carrot',
      'onion',
      'garlic',
      'avocado',
      'pineapple',
      'strawberry',
      'grapes',
      'coconut',
      'popsicle',
      'milkshake',
      'lemonade',
      'smoothie',
    ],
    'Cat life': [
      'zoomies',
      'knocking a cup off the table',
      'hairball',
      'sitting in a box',
      'chasing a laser pointer',
      'kneading biscuits',
      '3am meowing',
      'hiding under the bed',
      'bath time',
      'vet visit',
      'catnip',
      'scratching the couch',
      'bird watching',
      'sunbeam nap',
      'chasing its tail',
      'slow blink',
      'stuck in a tree',
      'hissing at a cucumber',
      'Laser pointer',
      'Litter box',
      'Scratching post',
      'Cardboard box',
      'Making biscuits',
      'Knocking a glass off',
      'Window bird watching',
      'Cat tree',
      'Treat bag',
      '3 AM zoomies',
      'purring',
      'napping in the laundry',
      'sitting on the keyboard',
      'staring at a wall',
      'meowing at the door',
      'ignoring its name',
      'chasing a bug',
      'sleeping in a sink',
      'getting the cat carrier out',
      'hiding presents under the tree',
      'climbing the Christmas tree',
      'batting an ornament',
      'stealing a hair tie',
      'licking a paw',
      'loafing',
      'belly up trap',
      'tail flick',
      'head bump',
      'ear scratches',
      'wet food time',
      'empty food bowl',
      'cat grass',
      'feather wand',
      'crinkle ball',
      'bird on TV',
      'chirping at birds',
      'getting stuck in a bag',
      'squeezing into a tiny box',
      'cat in a sweater',
      'sleeping on your head',
      'slow walk past',
      'sudden pounce',
      'hunting a sock',
      'playing with a ribbon',
      'Lavi',
    ],
    Christmas: [
      'wrapping presents',
      'decorating the tree',
      'reindeer',
      'snowball fight',
      'hanging stockings',
      'ugly sweater',
      'sledding',
      'gingerbread house',
      'caroling',
      'Santa down the chimney',
      'untangling lights',
      'hot cocoa',
      'mistletoe',
      'opening a gift you hate',
      'snow angel',
      'nutcracker',
      'elf',
      'candy cane',
      'Snowman',
      'Wrapping paper',
      'Stocking',
      'Christmas lights',
      'Fruitcake',
      'Rudolph',
      'Frosty the Snowman',
      'Christmas morning',
      'sleigh bells',
      'North Pole',
      "Santa's workshop",
      'milk and cookies',
      'advent calendar',
      'tinsel',
      'ornament',
      'star on top of the tree',
      'wreath',
      'eggnog',
      'fireplace',
      'pajamas on Christmas',
      'kissing under the mistletoe',
      'Christmas movie marathon',
      'shopping mall Santa',
      'writing a letter to Santa',
      'ice skating',
      'building a snowman',
      'shaking a present',
      'stuck in the chimney',
      'reindeer games',
      'sugar cookies',
      'Christmas dinner',
      'pulling a cracker',
      'snowflake',
      'mittens',
      'tree lights going out',
      'ugly Christmas pajamas',
      'jingle bells',
      'The Grinch',
      'fighting over the last cookie',
      'regifting',
      'waking up too early',
      'hiding presents',
      'Secret Santa',
      'candy canes on the tree',
      'Christmas carols',
      'wrapping the cat by mistake',
      'snow day',
      'hot chocolate with marshmallows',
      "Santa's naughty list",
      'elf on the shelf',
      'opening one present on Christmas Eve',
      'turkey leftovers',
      'nap after dinner',
      'kids tearing paper',
      'family photo',
    ],
    Halloween: [
      'zombie',
      'vampire',
      'mummy',
      'werewolf',
      'trick or treating',
      'carving a pumpkin',
      'haunted house',
      'witch on a broom',
      'ghost',
      'black cat',
      'scarecrow',
      'dancing skeleton',
      'jump scare',
      'bobbing for apples',
      'candy corn',
      'spider web',
      'monster',
      'Trick or treat',
      'Jack-o-lantern',
      'Broomstick',
      'Skeleton',
      'Witch',
      'Costume party',
      'Graveyard',
      'Frankenstein',
      'pumpkin patch',
      'hayride',
      'corn maze',
      'candy bucket',
      'full-size candy bar',
      'toilet paper a house',
      'fog machine',
      'glow stick',
      'bat cave',
      'cauldron',
      'magic wand',
      'potion',
      'crystal ball',
      'fortune teller',
      'werewolf howl',
      'full moon',
      'coffin',
      'tombstone',
      'creaky stairs',
      'cobweb',
      'eyeball',
      'slime',
      'spell book',
      'ghost story',
      'scary movie',
      'superhero costume',
      'princess costume',
      'pirate costume',
      'bedsheet ghost',
      'caramel apple',
      'haunted hayride',
      'monster mash',
      'zombie walk',
      'pumpkin pie',
      'black cat crossing',
      'owl hoot',
      'hocus pocus',
      'headless horseman',
      'Dracula',
      'Casper the ghost',
      'candy trade',
      'sugar rush',
      'porch light',
      'broom crash',
      'witch hat',
      'creepy doll',
      'flashlight under the chin',
      'howling wind',
    ],
    Movies: [
      'Titanic',
      'Jaws',
      'The Lion King',
      'Jurassic Park',
      'Home Alone',
      'Mean Girls',
      'Frozen',
      'Grease',
      'Ghostbusters',
      'The Wizard of Oz',
      'Finding Nemo',
      'Rocky',
      'Shrek',
      'Mamma Mia',
      'Legally Blonde',
      'Twilight',
      'Barbie',
      'Toy Story',
      'Elf',
      'The Polar Express',
      'The Grinch',
      'A Christmas Story',
      "It's a Wonderful Life",
      'Miracle on 34th Street',
      'The Santa Clause',
      'Love Actually',
      'Frosty the Snowman',
      'Rudolph the Red-Nosed Reindeer',
      'Star Wars',
      'Harry Potter',
      'E.T.',
      'Back to the Future',
      'Moana',
      'Encanto',
      'Spider-Man',
      'The Little Mermaid',
      'Beauty and the Beast',
      'Aladdin',
      'Up',
      'Coco',
      'Cinderella',
      'Top Gun',
      'The Incredibles',
      'Inside Out',
      'Ratatouille',
      'WALL-E',
      'Cars',
      'Monsters Inc',
      'Zootopia',
      'Despicable Me',
      'Minions',
      'Kung Fu Panda',
      'Madagascar',
      'Ice Age',
      'The Princess Bride',
      'Annie',
      'The Sound of Music',
      'Mary Poppins',
      'Willy Wonka',
      'Matilda',
      'Hocus Pocus',
      'Beetlejuice',
      'The Parent Trap',
      'Freaky Friday',
      'Clueless',
      'The Devil Wears Prada',
      'Pitch Perfect',
      'Hairspray',
      'High School Musical',
      'The Greatest Showman',
      'La La Land',
      'Wicked',
      'Avatar',
      'The Avengers',
      'Black Panther',
      'Wonder Woman',
      'Pirates of the Caribbean',
      'Night at the Museum',
      'Jumanji',
      'Paddington',
      'Klaus',
    ],
    'Harry Potter': [
      'Harry Potter',
      'Hermione',
      'Ron Weasley',
      'Dumbledore',
      'Hagrid',
      'Voldemort',
      'Snape',
      'Draco Malfoy',
      'Dobby',
      'Hedwig',
      'Sirius Black',
      'Luna Lovegood',
      'Neville',
      'McGonagall',
      'Bellatrix',
      'Fred and George',
      'Ginny',
      'Hogwarts',
      'Hogwarts Express',
      'Platform 9 3/4',
      'Diagon Alley',
      'Hogsmeade',
      'Gringotts',
      'The Burrow',
      'Forbidden Forest',
      'Quidditch',
      'Golden Snitch',
      'Sorting Hat',
      'Gryffindor',
      'Slytherin',
      'Hufflepuff',
      'Ravenclaw',
      'Wand',
      'Invisibility Cloak',
      "Marauder's Map",
      'Butterbeer',
      'Chocolate Frog',
      "Bertie Bott's Beans",
      'Howler',
      'Dementor',
      'Patronus',
      'Expelliarmus',
      'Wingardium Leviosa',
      'Lumos',
      'Basilisk',
      'Hippogriff',
      'Owl post',
      'Potions class',
      'Golden Egg',
      "Philosopher's Stone",
      'Horcrux',
      'Nearly Headless Nick',
      'Whomping Willow',
      'Flying broomstick',
      'Polyjuice Potion',
      'Mandrake',
      'Floo powder',
      'Fluffy the three-headed dog',
    ],
    'Universal Studios': [
      'Universal Studios',
      'Theme park',
      'Roller coaster',
      'Fast pass',
      'Theme park map',
      'Churros',
      'Giant turkey leg',
      'Souvenir shop',
      'Waiting in line',
      'Getting soaked',
      'Studio tour',
      'Jurassic World ride',
      'Velociraptor',
      'T-Rex',
      'Minions',
      'Despicable Me ride',
      'Gru',
      'Shrek',
      'Donkey',
      'Puss in Boots',
      'Jaws ride',
      'King Kong',
      'The Mummy',
      'E.T. bike ride',
      'Back to the Future',
      'DeLorean',
      'Men in Black',
      'Transformers',
      'Optimus Prime',
      'The Simpsons ride',
      'Homer Simpson',
      'Krusty Burger',
      'Lard Lad donut',
      'Hogwarts castle',
      'Butterbeer',
      'Super Nintendo World',
      'Mario Kart ride',
      'Power-up band',
      'Toadstool cafe',
      'Halloween Horror Nights',
      'Fast and Furious',
      'Kung Fu Panda',
      'Trolls',
      'Secret Life of Pets',
      'Water ride poncho',
      'Ride photo',
      'Front row seat',
      'Hands up on the drop',
      'Lost kid',
      'Character parade',
    ],
    Marvel: [
      'Iron Man',
      'Captain America',
      'Thor',
      'Hulk',
      'Black Widow',
      'Hawkeye',
      'Spider-Man',
      'Black Panther',
      'Doctor Strange',
      'Captain Marvel',
      'Ant-Man',
      'Wasp',
      'Scarlet Witch',
      'Vision',
      'Loki',
      'Thanos',
      'Groot',
      'Rocket Raccoon',
      'Star-Lord',
      'Gamora',
      'Drax',
      'Nick Fury',
      'Wolverine',
      'Deadpool',
      'Storm',
      'Wakanda',
      'Mjolnir',
      "Captain America's shield",
      'Infinity Gauntlet',
      'Infinity Stones',
      'Snap your fingers',
      'Web shooters',
      'Spider sense',
      'Iron Man suit',
      'Arc reactor',
      'Hulk smash',
      'Avengers assemble',
      'Avengers Tower',
      'Quinjet',
      'Shrinking',
      'Super soldier',
      'Time travel',
      'Stan Lee cameo',
      'Post-credits scene',
      'Asgard',
      'Bifrost',
      'Venom',
      'Green Goblin',
      'Shuri',
      'Pepper Potts',
      'Happy Hogan',
      'Baby Groot',
      'I am Groot',
      'Superhero landing',
    ],
  };
  const KEY = 'gn-hu1',
    ROUND = 60;
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const sfx = k => {
    try {
      gnSfx(k);
    } catch (e) {
      report(e);
    }
  };
  const myName = () => {
    try {
      return nameOf(me) || 'Me';
    } catch (_) {
      return 'Me';
    }
  };
  let S = null,
    el = null,
    tmr = 0,
    raf = 0,
    tilt = null;
  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    } catch (_) {
      return {};
    }
  }
  function save(o) {
    try {
      localStorage.setItem(KEY, JSON.stringify(Object.assign(load(), o)));
    } catch (e) {
      report(e);
    }
  }
  function close() {
    stopTilt();
    clearInterval(tmr);
    cancelAnimationFrame(raf);
    if (el) el.remove();
    el = null;
    S = null;
    document.documentElement.classList.remove('hu1on');
  }
  function shell() {
    if (el) return el;
    el = document.createElement('div');
    el.className = 'hu1';
    document.body.appendChild(el);
    document.documentElement.classList.add('hu1on');
    el.addEventListener('click', onClick);
    return el;
  }
  function open() {
    const L = load();
    const mine = myName();
    let names = (L.names || []).filter(Boolean);
    if (!names.length) names = [mine, ''];
    if (names[0] !== mine) {
      names = [mine, ...names.filter(n => n !== mine)];
    }
    S = { phase: 'setup', names: names.slice(0, 8), cat: BANK[L.cat] ? L.cat : 'Animals', rounds: L.rounds || 1 };
    shell();
    draw();
  }
  /* screens ( the TV Heads Up phone look: deck cards, striped forehead card, CORRECT/PASS flashes) */
  const DECK = {
    Animals: ['🦁', '#FF9F1C', '#FFC56B'],
    Actions: ['🤸', '#FF4F7B', '#FF8FA8'],
    Jobs: ['👩‍🚒', '#1F8BFF', '#6BB5FF'],
    'At home': ['🏠', '#2BB673', '#6BDDA0'],
    Food: ['🍕', '#FF6B35', '#FFA07A'],
    'Cat life': ['🐈', '#9B5CFF', '#C49BFF'],
    Christmas: ['🎄', '#D7263D', '#F2667A'],
    Halloween: ['🎃', '#F77F00', '#FFB04D'],
    Movies: ['🎬', '#3A86FF', '#8AB8FF'],
    'Harry Potter': ['⚡', '#7A1F2B', '#B8434F'],
    'Universal Studios': ['🎢', '#1F5FBF', '#5E95E8'],
    Marvel: ['🦾', '#C8102E', '#F0505F'],
  };
  const HERO = `<svg viewBox="0 0 100 110" class="huhero"><defs><linearGradient id="hhr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0505F"/><stop offset="1" stop-color="#A50E22"/></linearGradient><linearGradient id="hhg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE58A"/><stop offset="1" stop-color="#D9A21E"/></linearGradient></defs><path d="M50 4C24 4 10 22 10 48c0 26 12 46 24 54l16 6 16-6c12-8 24-28 24-54C90 22 76 4 50 4z" fill="url(#hhr)" stroke="#5a0610" stroke-width="3"/><path d="M50 22c-16 0-26 10-26 26 0 6 1 12 3 18l9 22 14 6 14-6 9-22c2-6 3-12 3-18 0-16-10-26-26-26z" fill="url(#hhg)" stroke="#7a5200" stroke-width="2.5"/><path d="M30 50l16 5-2 6-15-4z M70 50l-16 5 2 6 15-4z" fill="#7FF6FF" stroke="#0a6f86" stroke-width="1.5"/><path d="M40 80h20M43 87h14" stroke="#7a5200" stroke-width="3" stroke-linecap="round"/><path d="M28 34c6-8 14-11 22-11" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5" fill="none"/></svg>`;
  const dk = k => DECK[k] || ['🃏', '#1F8BFF', '#6BB5FF'],
    ico = k => (k === 'Marvel' ? HERO : `<i>${dk(k)[0]}</i>`);
  const deckCard = (k, on) => {
    const [e, c, c2] = dk(k);
    return `<button class="hudk ${on ? 'on' : ''}" style="--c:${c};--c2:${c2}" data-h="cat" data-c="${esc(k)}"><div class="face"><span class="hugloss"></span><div class="oval">${ico(k)}</div><b class="${k.length > 12 ? 'lg' : ''}">${esc(k)}</b></div></button>`;
  };
  const COLS = ['#1F6BFF', '#FF2D87', '#22A653', '#F5821F', '#8E44C9', '#16B2C6', '#E5322B', '#F7C51E'];
  const face = (i, big) => {
    const n = String(S.names[i] || '?');
    return `<span class="hu1f${big ? ' big' : ''}" style="--c:${COLS[i % 8]}">${esc(n.slice(0, 1).toUpperCase())}</span>`;
  };
  const wk = w => {
    const ws = w.split(/\s+/),
      mx = Math.max(...ws.map(x => x.length), 1),
      k1 = Math.min(22, 84 / (0.68 * Math.max(w.length, 1)));
    return k1 >= 10 ? k1 : Math.min(15, 84 / (0.68 * mx), 27 / ws.length);
  };
  function head(inner, rdy) {
    const [, d, d2] = dk(S.cat);
    return `<div class="huhead v2 v3 hx4${rdy ? ' rdy' : ''}" style="--d:${d};--d2:${d2}" data-h="tap"><div class="hurot${S.flip ? ' f' : ''}">${inner}</div></div>`;
  }
  function draw() {
    if (!el) return;
    const P = S.phase;
    el.dataset.ph = P;
    el.classList.toggle('hu1g', P === 'count' || P === 'act');
    if (P === 'setup') {
      const cats = Object.keys(BANK);
      el.innerHTML = `<div class="hu1in"><button class="hu1x" data-h="x" aria-label="Close">✕</button><div class="hxph">
    <h3>Heads Up</h3><p class="sub">One phone, passed around the room. No TV needed.</p>
    <div class="hu1box"><div class="hu1lbl">Who's playing?</div>${S.names.map((n, i) => `<div class="hu1prow">${face(i)}<input data-i="${i}" maxlength="14" placeholder="Name" value="${esc(n)}">${S.names.length > 2 ? `<button data-h="rm" data-i="${i}" aria-label="Remove">✕</button>` : ''}</div>`).join('')}
    ${S.names.length < 8 ? '<button class="hu1add" data-h="add">+ Add a player</button>' : ''}</div>
    <h3 class="hu1h">Pick a deck</h3><div class="hxmini">${cats.map(c => deckCard(c, c === S.cat)).join('')}</div>
    <p class="sub">Turns each (60 seconds)</p><div class="hxseg">${[1, 2, 3].map(r => `<button class="${r === S.rounds ? 'on' : ''}" data-h="rd" data-r="${r}">${r}</button>`).join('')}</div>
    <button class="hxbtn p" data-h="start">Start</button></div></div>`;
      el.querySelectorAll('.hu1prow input').forEach(i =>
        i.addEventListener('input', () => {
          S.names[+i.dataset.i] = i.value;
          const f = i.previousElementSibling;
          if (f) f.textContent = (i.value || '?').slice(0, 1).toUpperCase();
        }),
      );
      return;
    }
    if (P === 'pass') {
      const n = S.order[S.turn],
        [e] = dk(S.cat);
      el.innerHTML = `<div class="hu1in"><button class="hu1x" data-h="quit" aria-label="Stop">✕</button><div class="hxph hu1mid">
    <p class="sub">Turn ${S.turn + 1} of ${S.order.length} · ${e} ${esc(S.cat)}</p>
    <div class="hxcard">${face(n, 1)}<span>Pass the phone to</span><b class="hu1nm">${esc(S.names[n])}</b><span>Hold it sideways on your forehead, screen facing out. Everyone else gives clues, no saying the word!</span></div>
    <div class="hu1tips"><div><b>⬇️ Tilt down</b><span>Got it</span></div><div><b>⬆️ Tilt up</b><span>Pass</span></div></div>
    <button class="hxbtn p" data-h="ready">I'm ready</button><p class="sub">No tilt? The others tap the right side for Got it, the left side for Pass.</p></div></div>`;
      return;
    }
    if (P === 'count') {
      const [e] = dk(S.cat);
      el.innerHTML = head(
        `<div class="hdeck">${e} ${esc(S.cat)}</div><div class="hw rd">Place on forehead</div><i class="hucd">${S.cd}</i><div class="hsub">${esc(S.names[S.order[S.turn]])}, hold the phone sideways, screen facing out.</div>`,
        1,
      );
      return;
    }
    if (P === 'act') {
      el.innerHTML = head(
        `<div class="htm">1:00</div><div class="hw"></div><div class="hsub">Tilt down: got it · Tilt up: pass</div><div class="hn">0 right</div><div class="hu1fl"></div>`,
      );
      word();
      return;
    }
    if (P === 'done') {
      const n = S.order[S.turn],
        L = S.log,
        ok = L.filter(x => x.ok).length;
      el.innerHTML = `<div class="hu1in"><div class="hxph hu1mid"><div class="hxcard">${face(n, 1)}<b>${esc(S.names[n])} got ${ok}!</b><span>${S.turn + 1 < S.order.length ? 'Next up: ' + esc(S.names[S.order[S.turn + 1]]) : 'That was the last turn'}</span></div>
    <div class="hxrec">${L.map(x => `<span class="${x.ok ? '' : 'x'}">${x.ok ? '✓' : '✗'} ${esc(x.w)}</span>`).join('') || '<span class="x">No cards this time</span>'}</div>
    <button class="hxbtn p" data-h="next">${S.turn + 1 < S.order.length ? 'Pass to ' + esc(S.names[S.order[S.turn + 1]]) : 'See who won'}</button></div></div>`;
      return;
    }
    if (P === 'end') {
      const r = S.names.map((n, i) => ({ n, i, s: S.score[i] })).sort((a, b) => b.s - a.s),
        top = r[0].s,
        tie = r.filter(x => x.s === top).length > 1;
      el.innerHTML = `<div class="hu1in"><div class="hxph hu1mid"><div class="hu1crown">${tie ? '🤝' : '👑'}</div><div class="hxcard">${tie ? '' : face(r[0].i, 1)}<b>${tie ? 'Tie game!' : esc(r[0].n) + ' wins!'}</b><span class="big">${top}</span><span>${top === 1 ? 'card' : 'cards'}</span></div>
    <div class="hu1rank">${r.map((x, k) => `<div class="${x.s === top ? 'top' : ''}"><em>${k + 1}</em>${face(x.i)}<b>${esc(x.n)}</b><strong>${x.s}</strong></div>`).join('')}</div>
    <button class="hxbtn p" data-h="again">Play again</button><button class="hu1lnk" data-h="x">Done</button></div></div>`;
      return;
    }
  }
  function rot() {
    const p = el && el.querySelector('.hurot');
    if (p) p.classList.toggle('f', !!S.flip);
  }
  /* game */
  function onClick(e) {
    const b = e.target.closest('[data-h]');
    if (!b) return;
    const h = b.dataset.h;
    if (h === 'x') {
      sfx('tap');
      close();
      return;
    }
    if (h === 'quit') {
      sfx('tap');
      S.phase = 'setup';
      draw();
      return;
    }
    if (h === 'add') {
      S.names.push('');
      sfx('tap');
      draw();
      const ins = el.querySelectorAll('.hu1prow input');
      if (ins.length) ins[ins.length - 1].focus();
      return;
    }
    if (h === 'rm') {
      S.names.splice(+b.dataset.i, 1);
      sfx('tap');
      draw();
      return;
    }
    if (h === 'cat') {
      S.cat = b.dataset.c;
      sfx('tap');
      draw();
      return;
    }
    if (h === 'rd') {
      S.rounds = +b.dataset.r;
      sfx('tap');
      draw();
      return;
    }
    if (h === 'start') {
      start();
      return;
    }
    if (h === 'ready') {
      askTilt().then(countdown);
      return;
    }
    if (h === 'tap') {
      if (S.phase !== 'act' || S.lock) return;
      const x = e.clientX,
        y = e.clientY;
      let right = x > innerWidth / 2;
      if (innerHeight > innerWidth) right = S.flip ? y < innerHeight / 2 : y > innerHeight / 2;
      mark(right);
      return;
    }
    if (h === 'next') {
      S.turn++;
      if (S.turn >= S.order.length) {
        finish();
        return;
      }
      S.phase = 'pass';
      sfx('tap');
      draw();
      return;
    }
    if (h === 'again') {
      sfx('tap');
      start();
      return;
    }
  }
  function start() {
    const nm = S.names.map(n => String(n || '').trim()).map((n, i) => n || 'Player ' + (i + 1));
    if (nm.length < 2) {
      try {
        toast('Heads Up needs at least 2 players.');
      } catch (e) {
        report(e);
      }
      return;
    }
    S.names = nm;
    save({ names: nm, cat: S.cat, rounds: S.rounds });
    const P = nm.map((_, i) => i);
    S.order = [];
    for (let r = 0; r < S.rounds; r++) S.order.push(...P);
    S.turn = 0;
    S.score = nm.map(() => 0);
    S.seen = new Set(load().seen || []);
    S.deck = deck();
    S.phase = 'pass';
    sfx('start');
    draw();
  }
  function deck() {
    let w = (BANK[S.cat] || []).filter(x => !S.seen.has(x));
    if (w.length < 15) {
      (BANK[S.cat] || []).forEach(x => S.seen.delete(x));
      w = (BANK[S.cat] || []).slice();
    }
    for (let i = w.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [w[i], w[j]] = [w[j], w[i]];
    }
    return w;
  }
  function word() {
    if (!S.deck.length) S.deck = deck();
    S.cur = S.deck.pop();
    S.seen.add(S.cur);
    const w = el.querySelector('.hurot .hw');
    if (w) {
      w.textContent = S.cur;
      w.style.setProperty('--k', wk(S.cur).toFixed(1));
    }
    const n = el.querySelector('.hurot .hn');
    if (n) n.textContent = S.score[S.order[S.turn]] + ' right';
  }
  function countdown() {
    S.phase = 'count';
    S.cd = 3;
    S.flip = false;
    draw();
    sfx('tap');
    clearInterval(tmr);
    tmr = setInterval(() => {
      if (!S) return;
      S.cd--;
      if (S.cd <= 0) {
        clearInterval(tmr);
        go();
        return;
      }
      draw();
      sfx('tap');
    }, 1000);
  }
  function go() {
    S.phase = 'act';
    S.log = [];
    S.end = performance.now() + ROUND * 1000 * 1;
    S.lock = false;
    S.need0 = true;
    draw();
    sfx('ding');
    loop();
  }
  function loop() {
    cancelAnimationFrame(raf);
    const f = () => {
      if (!S || S.phase !== 'act') return;
      const left = Math.max(0, S.end - performance.now()),
        sec = Math.ceil(left / 1000);
      const t = el.querySelector('.hurot .htm'),
        tx = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
      if (t && t.textContent !== tx) {
        t.textContent = tx;
        t.classList.toggle('low', sec <= 10);
        if (sec <= 5 && sec > 0) sfx('tap');
      }
      if (left <= 0) {
        timeUp();
        return;
      }
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  }
  function mark(ok) {
    if (!S || S.phase !== 'act' || S.lock) return;
    S.lock = true;
    S.log.push({ w: S.cur, ok });
    if (ok) S.score[S.order[S.turn]]++;
    sfx(ok ? 'ding' : 'lose');
    const fl = el.querySelector('.hu1fl');
    if (fl) {
      const n = S.score[S.order[S.turn]];
      fl.outerHTML = `<div class="hu1fl huflash ${ok ? 'ok' : 'no'}"><b>${ok ? 'CORRECT!' : 'PASS'}</b><span>${esc(S.cur)} · ${n} right</span></div>`;
    }
    setTimeout(() => {
      if (!S || S.phase !== 'act') return;
      const fl = el.querySelector('.hu1fl');
      if (fl) fl.outerHTML = '<div class="hu1fl"></div>';
      word();
      S.lock = false;
      S.need0 = true;
    }, 800);
  }
  function timeUp() {
    S.phase = 'done';
    save({ seen: [...S.seen].slice(-400) });
    sfx('win');
    draw();
  }
  function finish() {
    S.phase = 'end';
    draw();
    sfx('win');
    pay();
  }
  /* tilt: the screen's up/down facing = cos(beta)*cos(gamma) (1 = facing the ceiling, -1 = the floor) */
  function askTilt() {
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') {
      return D.requestPermission().then(
        () => startTilt(),
        () => startTilt(),
      );
    }
    startTilt();
    return Promise.resolve();
  }
  function startTilt() {
    stopTilt();
    tilt = e => {
      if (e.beta == null || e.gamma == null || !S) return;
      const r = Math.PI / 180,
        v = Math.cos(e.beta * r) * Math.cos(e.gamma * r);
      if (S.phase === 'count' || S.phase === 'act') {
        const port = innerHeight > innerWidth;
        if (port && Math.abs(e.gamma) > 50) {
          const fl = e.gamma > 0;
          if (fl !== S.flip) {
            S.flip = fl;
            rot();
          }
        }
      }
      if (S.phase !== 'act' || S.lock) return;
      if (S.need0) {
        if (Math.abs(v) < 0.35) S.need0 = false;
        return;
      }
      if (v < -0.6) mark(true);
      else if (v > 0.6) mark(false);
    };
    addEventListener('deviceorientation', tilt);
  }
  function stopTilt() {
    if (tilt) removeEventListener('deviceorientation', tilt);
    tilt = null;
  }
  /* coins: one record in the room history, like a TV game (the phone's owner is player 1) */
  function pay() {
    try {
      const D =
        store.db && shared
          ? store.db
          : {
              collection: () => ({
                doc: id => ({
                  set: x => {
                    GNOUT.later(id, x);
                    return Promise.resolve();
                  },
                }),
              }),
            };
      let rs = null;
      try {
        rs = localStorage.getItem('gn2-real-me');
      } catch (e) {
        report(e);
      }
      if (me === 'p1' || me === 'p2') rs = me;
      if (rs !== 'p1' && rs !== 'p2') return;
      const top = Math.max(...S.score),
        tie = S.score.filter(x => x === top).length > 1,
        t = Date.now();
      const w = S.score[0] === top ? (tie ? 'tie' : rs) : 'other';
      const doc = {
        type: 'tv-headsup',
        tv: true,
        hu1: true,
        title: 'Heads Up (one phone)',
        status: 'done',
        winner: w,
        pl: [rs],
        n: S.names.length,
        createdAt: t,
        finishedAt: t,
        updatedAt: t,
        res: { [rs]: { score: S.score[0] } },
      };
      D.collection('games')
        .doc('hu1-' + t.toString(36))
        .set(doc)
        .then(
          () => {
            window.headsUpPaid = (window.headsUpPaid || 0) + 1;
          },
          e => console.warn('hu1 pay', e && e.message),
        );
    } catch (e) {
      console.warn('hu1 pay', e && e.message);
    }
  }
  addEventListener('resize', () => {
    if (S && (S.phase === 'act' || S.phase === 'count')) rot();
  });
  window.GNHU = { open, close, _S: () => S, _mark: mark };
})();
