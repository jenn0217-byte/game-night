/* Made by tools/one-phone-rules.js from server/games/tvpuz.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Word Search and Crossword on the TV.
// Word Search: one big grid on the TV, everyone races on their own phone (drag across a word), most words wins.
// Crossword: The Mini (5x5) solved together. Pick a clue on your phone and type the answer; right answers fill in on the TV.
'use strict';
const shuffle = (function(){var module={exports:{}};
// Mixes a list fairly, in place: every order is equally likely.
module.exports = function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

;return module.exports})();
const D = {
  WS: {
    food: [
      'Food',
      [
        'TACOS',
        'SUSHI',
        'PASTA',
        'BURGER',
        'RAMEN',
        'WAFFLES',
        'BAGEL',
        'NACHOS',
        'CURRY',
        'DONUT',
        'BROWNIE',
        'NOODLES',
        'SALAD',
        'CHEESE',
        'PANCAKES',
      ],
    ],
    breakfast: [
      'Breakfast',
      [
        'BACON',
        'EGGS',
        'TOAST',
        'WAFFLE',
        'PANCAKE',
        'SYRUP',
        'COFFEE',
        'MUFFIN',
        'OATMEAL',
        'CEREAL',
        'BAGEL',
        'OMELET',
        'SAUSAGE',
        'HASHBROWN',
        'YOGURT',
        'GRITS',
      ],
    ],
    dessert: [
      'Desserts',
      [
        'CAKE',
        'COOKIE',
        'BROWNIE',
        'CUPCAKE',
        'PIE',
        'SUNDAE',
        'FUDGE',
        'CHEESECAKE',
        'MACARON',
        'CHURRO',
        'TIRAMISU',
        'PUDDING',
        'CANNOLI',
        'SORBET',
        'TRUFFLE',
        'ECLAIR',
      ],
    ],
    candy: [
      'Candy',
      [
        'GUMMY',
        'LOLLIPOP',
        'TAFFY',
        'CARAMEL',
        'TOFFEE',
        'NOUGAT',
        'LICORICE',
        'JELLYBEAN',
        'CANDYCORN',
        'MINTS',
        'GUMDROP',
        'FUDGE',
        'BONBON',
        'SPRINKLES',
        'TRUFFLE',
      ],
    ],
    fruit: [
      'Fruit',
      [
        'APPLE',
        'BANANA',
        'MANGO',
        'PEACH',
        'CHERRY',
        'GRAPE',
        'LEMON',
        'LIME',
        'KIWI',
        'PAPAYA',
        'PLUM',
        'PEAR',
        'ORANGE',
        'MELON',
        'BERRY',
        'COCONUT',
        'GUAVA',
      ],
    ],
    veg: [
      'Veggies',
      [
        'CARROT',
        'BROCCOLI',
        'SPINACH',
        'ONION',
        'GARLIC',
        'PEPPER',
        'CELERY',
        'POTATO',
        'TOMATO',
        'LETTUCE',
        'KALE',
        'RADISH',
        'PEAS',
        'CORN',
        'SQUASH',
        'BEET',
        'ZUCCHINI',
      ],
    ],
    pizza: [
      'Pizza night',
      [
        'CHEESE',
        'PEPPERONI',
        'MUSHROOM',
        'OLIVES',
        'SAUSAGE',
        'BASIL',
        'ONION',
        'PEPPERS',
        'CRUST',
        'OREGANO',
        'PINEAPPLE',
        'HAM',
        'ANCHOVY',
        'GARLIC',
        'BACON',
        'DOUGH',
      ],
    ],
    snacks: [
      'Snacks',
      [
        'CHIPS',
        'POPCORN',
        'PRETZEL',
        'CRACKERS',
        'SALSA',
        'QUESO',
        'PEANUTS',
        'JERKY',
        'TRAILMIX',
        'HUMMUS',
        'NACHOS',
        'COOKIES',
        'GRANOLA',
        'CHEETOS',
        'DIP',
      ],
    ],
    zoo: [
      'Cute animals',
      [
        'OTTER',
        'PENGUIN',
        'KOALA',
        'FOX',
        'PANDA',
        'BUNNY',
        'KITTEN',
        'PUPPY',
        'SLOTH',
        'LLAMA',
        'HEDGEHOG',
        'TURTLE',
        'GIRAFFE',
        'OWL',
      ],
    ],
    wild: [
      'Wild animals',
      [
        'LION',
        'TIGER',
        'BEAR',
        'WOLF',
        'ZEBRA',
        'RHINO',
        'HIPPO',
        'GORILLA',
        'CHEETAH',
        'ELEPHANT',
        'LEOPARD',
        'MOOSE',
        'BISON',
        'JAGUAR',
        'HYENA',
        'CAMEL',
      ],
    ],
    farm: [
      'Farm animals',
      [
        'COW',
        'PIG',
        'HORSE',
        'SHEEP',
        'GOAT',
        'CHICKEN',
        'ROOSTER',
        'DUCK',
        'TURKEY',
        'DONKEY',
        'GOOSE',
        'LLAMA',
        'PONY',
        'LAMB',
        'CALF',
        'PIGLET',
      ],
    ],
    pets: [
      'Pets',
      [
        'DOG',
        'CAT',
        'HAMSTER',
        'GOLDFISH',
        'PARROT',
        'RABBIT',
        'GERBIL',
        'TURTLE',
        'FERRET',
        'LIZARD',
        'GUINEAPIG',
        'CANARY',
        'PUPPY',
        'KITTEN',
        'SNAKE',
      ],
    ],
    dogs: [
      'Dog breeds',
      [
        'BEAGLE',
        'POODLE',
        'BOXER',
        'HUSKY',
        'CORGI',
        'PUG',
        'BULLDOG',
        'TERRIER',
        'LABRADOR',
        'DACHSHUND',
        'COLLIE',
        'GREYHOUND',
        'CHIHUAHUA',
        'SHIHTZU',
        'DOODLE',
      ],
    ],
    birds: [
      'Birds',
      [
        'EAGLE',
        'ROBIN',
        'OWL',
        'PARROT',
        'FLAMINGO',
        'PELICAN',
        'HERON',
        'CARDINAL',
        'BLUEJAY',
        'HAWK',
        'SWAN',
        'PEACOCK',
        'CROW',
        'FINCH',
        'SPARROW',
        'TOUCAN',
      ],
    ],
    sea: [
      'Ocean',
      [
        'WHALE',
        'CORAL',
        'SHARK',
        'OCTOPUS',
        'JELLYFISH',
        'SEAHORSE',
        'WAVE',
        'TIDE',
        'REEF',
        'SQUID',
        'CRAB',
        'STARFISH',
        'KELP',
        'ANCHOR',
      ],
    ],
    bugs: [
      'Bugs',
      [
        'BEE',
        'ANT',
        'BEETLE',
        'BUTTERFLY',
        'MOTH',
        'LADYBUG',
        'CRICKET',
        'FIREFLY',
        'SPIDER',
        'DRAGONFLY',
        'WASP',
        'SNAIL',
        'WORM',
        'MOSQUITO',
        'TERMITE',
      ],
    ],
    beach: [
      'Beach day',
      [
        'TOWEL',
        'SAND',
        'WAVES',
        'SHELLS',
        'SUNSCREEN',
        'COOLER',
        'UMBRELLA',
        'BIKINI',
        'SURF',
        'KAYAK',
        'DUNES',
        'SEAGULL',
        'SANDALS',
        'TAN',
        'TIDE',
      ],
    ],
    camp: [
      'Camping',
      [
        'TENT',
        'CAMPFIRE',
        'LANTERN',
        'SMORES',
        'CANOE',
        'TRAIL',
        'COMPASS',
        'FOREST',
        'SLEEPING',
        'BACKPACK',
        'HIKE',
        'CABIN',
        'LAKE',
        'STARS',
        'FIREWOOD',
      ],
    ],
    sports: [
      'Sports',
      [
        'SOCCER',
        'TENNIS',
        'GOLF',
        'HOCKEY',
        'BASEBALL',
        'FOOTBALL',
        'BOXING',
        'SURFING',
        'SKIING',
        'BOWLING',
        'RUGBY',
        'CYCLING',
        'KARATE',
        'ARCHERY',
        'RACING',
      ],
    ],
    space: [
      'Space',
      [
        'PLANET',
        'COMET',
        'GALAXY',
        'ROCKET',
        'NEBULA',
        'ORBIT',
        'ASTEROID',
        'METEOR',
        'SATURN',
        'MARS',
        'ECLIPSE',
        'STAR',
        'MOON',
        'ALIEN',
      ],
    ],
    music: [
      'Music',
      [
        'GUITAR',
        'PIANO',
        'DRUMS',
        'LYRICS',
        'CHORUS',
        'MELODY',
        'CONCERT',
        'VIOLIN',
        'BASS',
        'PLAYLIST',
        'VINYL',
        'RHYTHM',
        'TEMPO',
        'SING',
      ],
    ],
    garden: [
      'Garden',
      [
        'SHOVEL',
        'SEEDS',
        'HOSE',
        'ROSES',
        'TULIP',
        'SOIL',
        'WEEDS',
        'RAKE',
        'SUNFLOWER',
        'BASIL',
        'VINES',
        'COMPOST',
        'TROWEL',
        'BLOOMS',
        'PATIO',
      ],
    ],
    weather: [
      'Weather',
      [
        'SUNNY',
        'CLOUDY',
        'RAIN',
        'STORM',
        'THUNDER',
        'LIGHTNING',
        'SNOW',
        'HAIL',
        'BREEZE',
        'FOG',
        'RAINBOW',
        'TORNADO',
        'HUMID',
        'DRIZZLE',
        'FORECAST',
      ],
    ],
    colors: [
      'Colors',
      [
        'RED',
        'BLUE',
        'GREEN',
        'YELLOW',
        'PURPLE',
        'ORANGE',
        'PINK',
        'TEAL',
        'MAROON',
        'LILAC',
        'CORAL',
        'BEIGE',
        'NAVY',
        'GOLD',
        'SILVER',
        'MAGENTA',
      ],
    ],
    jobs: [
      'Jobs',
      [
        'NURSE',
        'TEACHER',
        'CHEF',
        'PILOT',
        'DOCTOR',
        'LAWYER',
        'FARMER',
        'BAKER',
        'DENTIST',
        'PLUMBER',
        'ARTIST',
        'WRITER',
        'BARBER',
        'DRIVER',
        'CASHIER',
      ],
    ],
    school: [
      'School',
      [
        'PENCIL',
        'ERASER',
        'BACKPACK',
        'TEACHER',
        'RECESS',
        'LOCKER',
        'HOMEWORK',
        'CRAYONS',
        'RULER',
        'LUNCH',
        'LIBRARY',
        'QUIZ',
        'NOTEBOOK',
        'BUS',
        'DESK',
      ],
    ],
  },
  XW: [
    ['##POT', 'PROVE', 'LOSES', 'ALERT', 'YES##'],
    ['#STAR', '#CAGE', 'HOPED', 'OPEN#', 'WEST#'],
    ['VAST#', 'ARCH#', 'TEARS', '#AREA', '#SEED'],
    ['BOTH#', 'ECHO#', 'DEEMS', '#AREA', '#NEST'],
    ['##JAM', 'SCORE', 'TAKES', 'AREAS', 'YES##'],
    ['DID##', 'ADOPT', 'FLOOR', 'TERSE', '##SEE'],
    ['##LOG', 'SCENE', 'WOMEN', 'AROSE', 'PEN##'],
    ['HALT#', 'AREA#', 'SIGNS', '#SAKE', '#ELSE'],
    ['##WEE', 'STRAY', 'ARISE', 'NESTS', 'GET##'],
    ['ARMS#', 'ROOT#', 'CURES', '#TAME', '#ELSE'],
    ['#PURE', '#AREA', 'SUGAR', 'USED#', 'MESS#'],
    ['#EASE', '#AWAY', 'STALE', 'HERE#', 'ENDS#'],
    ['##CAP', 'WHOLE', 'REUSE', 'ERROR', 'NET##'],
    ['#SLIP', '#WADE', 'SOBER', 'AREA#', 'WELL#'],
    ['##HIS', 'SHADE', 'NOBLE', 'ALIEN', 'GET##'],
    ['LIMB#', 'AREA#', 'BADLY', '#TILE', '#EAST'],
    ['#DEAF', '#RAGE', 'NOTED', 'EVEN#', 'WENT#'],
    ['#ARCH', '#ROLE', 'SOLAR', 'USES#', 'MESS#'],
    ['#SHOT', 'SHAPE', 'EATEN', 'AMEND', 'LESS#'],
    ['#GUTS', 'METRO', 'UNTIL', 'CREED', 'HERD#'],
    ['YAWN#', 'ECHO#', 'STAIR', '#ELSE', '#DEED'],
    ['#AWAY', '#SOLE', 'LIMIT', 'IDEA#', 'TENS#'],
    ['##BUT', 'THESE', 'EAGER', 'CHARM', 'HAN##'],
    ['##OFF', 'CORAL', 'ANGLE', 'SCALE', 'TEN##'],
    ['#PLEA', '#HAND', 'POSED', 'ITEM#', 'TORY#'],
    ['#SAFE', '#TWIN', 'BRAND', 'RARE#', 'OWED#'],
    ['##TIP', 'LOOSE', 'ANKLE', 'STEEL', 'TON##'],
    ['##FEW', 'SHAVE', 'OUTER', 'FLARE', 'ALL##'],
    ['#TACO', '#OVAL', 'STAND', 'PAID#', 'ALLY#'],
    ['GRAB#', 'YOUR#', 'MADAM', '#DIVE', '#SOON'],
    ['#COLA', '#AMEN', 'BREAD', 'EGGS#', 'GOAT#'],
    ['##MAP', 'GLOBE', 'RAILS', 'ONSET', 'WET##'],
    ['##LOT', 'GLOVE', 'RAVEN', 'EVENT', 'WAS##'],
    ['##ADS', 'PILOT', 'ANIME', 'STEEP', 'SON##'],
    ['ACRE#', 'SOUR#', 'HUMAN', '#LOSE', '#DREW'],
    ['##VAN', 'STAGE', 'TALES', 'EXIST', 'MID##'],
    ['#ODDS', '#PEEK', 'RELAY', 'ORAL#', 'WAYS#'],
    ['#VALE', '#IDEA', 'FLOAT', 'ALPS#', 'RATE#'],
    ['AID##', 'IDEAS', 'MOVIE', 'SLIDE', '##LED'],
    ['##FLU', 'ATLAS', 'CRIME', 'TUNED', 'SET##'],
    ['##BIN', 'STARE', 'ARROW', 'LIONS', 'TON##'],
    ['##JET', 'CLEAR', 'HORSE', 'AGREE', 'TOY##'],
    ['##BUS', 'SHARE', 'HEDGE', 'URGES', 'TOE##'],
    ['SPA##', 'COLOR', 'ALONE', 'RENTS', '##GOT'],
    ['ADDS#', 'ROOT#', 'MINOR', '#NOVA', '#GREW'],
    ['UNIT#', 'GONE#', 'HIDES', '#SINK', '#EASY'],
    ['#THAT', '#RACE', 'CABIN', 'ACID#', 'NETS#'],
    ['##PUT', 'BORNE', 'ABIDE', 'LEMON', 'EYE##'],
    ['##JOB', 'SHOVE', 'CAKES', 'ALERT', 'NOR##'],
    ['##CAB', 'SIEGE', 'ADDED', 'LEADS', 'EAR##'],
    ['#INCH', '#MORE', 'RADAR', 'AGES#', 'MESH#'],
    ['ASH##', 'ROOFS', 'TITLE', 'SLEEP', '##LET'],
    ['ANTS#', 'DARE#', 'DIARY', '#LIVE', '#STEP'],
    ['##PAD', 'SCALE', 'WORSE', 'ACTOR', 'YAY##'],
    ['##HUH', 'PHASE', 'LOVER', 'USERS', 'MEN##'],
    ['#CRAB', '#HUGE', 'AIRED', 'CLAN#', 'TILT#'],
    ['##SHE', 'DECAY', 'ADORE', 'TIRED', 'ATE##'],
    ['#PEST', '#EXPO', 'RATIO', 'ACRE#', 'PEAS#'],
    ['##BIT', 'SLATE', 'TAKEN', 'ITEMS', 'RED##'],
    ['##PEN', 'STOLE', 'HOUSE', 'OWNED', 'END##'],
    ['##OFF', 'THREE', 'EAGLE', 'SHALL', 'TAN##'],
    ['SWAP#', 'URGE#', 'BIRTH', '#SEEM', '#TERM'],
    ['#DRAW', '#ROSE', 'HABIT', 'AMID#', 'SANE#'],
  ],
  CL: {
    ABIDE: 'Put up with',
    ABLE: 'Ready, willing and ___',
    ACID: 'Lemon juice, for one',
    ACIDS: 'Vinegar and lemon juice',
    ACRE: 'Farm measurement',
    ACT: 'Be in a play',
    ACTED: 'Played a part',
    ACTOR: 'Movie star, for one',
    ACTS: 'Parts of a play',
    ADD: 'Do a sum',
    ADDED: 'Put in',
    ADDS: 'Uses the plus sign',
    ADOPT: 'Bring home a shelter pet',
    ADORE: 'Love a lot',
    ADS: 'TV interruptions',
    AGED: 'Like fancy cheese',
    AGENT: 'Secret ___ (spy)',
    AGES: 'A really long time',
    AGREE: 'Say "you\'re right"',
    AID: 'Help',
    AIDE: 'Helper',
    AIMS: 'Points at the target',
    AIRED: 'Was on TV',
    ALERT: 'Wide awake',
    ALIAS: 'Fake name',
    ALIEN: 'E.T., for one',
    ALL: 'Every bit',
    ALLY: 'Friend on your side',
    ALONE: 'By yourself',
    ALONG: 'Sing-___',
    ALPS: 'Swiss mountains',
    ALSO: 'In addition',
    AMEN: 'Last word of a prayer',
    AMEND: 'Change, as a rule',
    AMID: 'In the middle of',
    AND: '"Salt ___ pepper"',
    ANGLE: 'Corner of a triangle',
    ANIME: 'Cartoons from Japan',
    ANKLE: 'Joint above your foot',
    ANTS: 'Picnic pests',
    ARC: "Rainbow's shape",
    ARCH: 'Curved doorway',
    AREA: 'Length times width',
    AREAS: 'Zones',
    ARISE: 'Get up',
    ARM: 'It has an elbow',
    ARMS: 'Hug givers',
    AROSE: 'Got out of bed',
    ARROW: 'It goes with a bow',
    ARTS: '___ and crafts',
    ASH: "What's left after a fire",
    ASIDE: 'Off to one side',
    ATE: 'Had dinner',
    ATLAS: 'Book of maps',
    AUDIO: 'The sound part',
    AVAIL: 'To no ___ (without luck)',
    AWARD: 'Trophy or medal',
    AWARE: 'Paying attention',
    AWAY: 'Not home',
    BADGE: "Sheriff's star",
    BADLY: 'Not well at all',
    BAKED: 'Made cookies',
    BALE: 'Bundle of hay',
    BALLS: 'Bowling or beach items',
    BARON: 'Noble below a viscount',
    BED: 'Where you sleep',
    BEDS: 'Hotel room furniture',
    BEG: 'Ask like a hungry dog',
    BEGAN: 'Started',
    BEST: 'Better than all the rest',
    BIN: 'Recycling ___',
    BIRTH: 'First day of life',
    BIT: 'Tiny piece',
    BORNE: 'Carried',
    BOTH: 'The two together',
    BRAND: 'Nike or Pepsi',
    BRAVO: '"Well done!"',
    BREAD: 'Sandwich need',
    BRO: "Sis's sibling",
    BUS: 'School ride',
    BUT: '"No ifs, ands or ___s"',
    CAB: 'Taxi',
    CABIN: 'Log house',
    CAGE: "Bird's home",
    CAKES: 'Bakery buys',
    CAN: 'Soup container',
    CANDY: 'Halloween haul',
    CAP: 'Baseball hat',
    CARE: 'Look after',
    CARGO: 'Load on a ship',
    CAST: 'All the actors',
    CEDAR: 'Tree with nice-smelling wood',
    CHARM: 'Bracelet trinket',
    CHAT: 'Friendly talk',
    CHILI: 'Spicy bowl with beans',
    CLAN: 'Big family group',
    CLASS: 'School period',
    CLEAR: 'Easy to see through',
    COCA: '___-Cola',
    COLA: 'Fizzy brown drink',
    COLOR: 'Purple or pink',
    CORAL: 'Reef builder',
    CORE: 'Apple center',
    COULD: 'Was able to',
    COURT: 'Tennis surface',
    CRAB: 'Beach animal that walks sideways',
    CRASH: 'Loud smash',
    CREED: 'Set of beliefs',
    CRIME: "Detective's concern",
    CURES: 'Makes better',
    DAFT: 'Silly',
    DARE: 'Truth or ___',
    DATA: 'Facts and numbers',
    DEAF: "Can't hear",
    DEALS: 'Hands out cards',
    DECAY: 'What brushing helps your teeth avoid',
    DEED: 'Good ___ (kind act)',
    DEEMS: 'Judges to be',
    DEER: 'Bambi, for one',
    DELAY: 'Airport problem',
    DEVIL: 'Red one with a pitchfork',
    DIARY: 'Private daily book',
    DID: 'Finished, as a chore',
    DIVE: 'Go in headfirst',
    DOING: '"What are you ___?"',
    DOME: 'Rounded roof',
    DONOR: 'Person who gives',
    DOORS: 'They open and close',
    DRAMA: 'Not a comedy',
    DRAW: 'Use a crayon',
    DREW: 'Made a picture',
    DROVE: 'Took the car',
    EAGER: "Can't wait",
    EAGLE: 'Bald bird of the U.S.',
    EAR: 'Corn ___',
    EASE: 'Comfort',
    EAST: 'Where the sun rises',
    EASY: 'Not hard',
    EAT: 'Have a meal',
    EATEN: 'All gone, like a snack',
    ECHO: 'Sound that comes back',
    EDIT: 'Fix a paper',
    EGGS: 'Easter basket fillers',
    ELSE: 'Or ___!',
    END: 'Last page word',
    ENDS: 'Finishes',
    ENEMY: 'Not a friend',
    ERASE: 'Rub out pencil',
    ERROR: 'Oops!',
    EVEN: 'Like 2, 4 or 6',
    EVENT: 'Something on the calendar',
    EVER: 'Happily ___ after',
    EXIST: 'Be real',
    EXPO: 'Big show for new products',
    EXTRA: 'More than you need',
    EYE: 'Wink maker',
    EYED: 'Looked at',
    EYES: 'Lavi has one green one',
    FALL: 'Autumn',
    FAR: 'Not near',
    FATAL: 'Kind of flaw that ruins the plan',
    FED: 'Gave dinner to',
    FEEL: 'Touch',
    FELL: 'Tripped',
    FEW: 'Not many',
    FINED: 'Charged for a late book',
    FLARE: 'Emergency light',
    FLEE: 'Run away',
    FLINT: 'Stone that makes sparks',
    FLOAT: 'Parade ride',
    FLOOR: 'Place to sit in a pinch',
    FLU: 'Winter bug',
    GENE: 'DNA piece',
    GENRE: 'Rom-com or horror',
    GET: 'Receive',
    GLOBE: 'Round map',
    GLOVE: "Baseball catcher's need",
    GOAT: 'Billy or nanny',
    GONE: 'All out',
    GOT: 'Received',
    GRAB: 'Take quickly',
    GREW: 'Got taller',
    GROW: 'Get bigger',
    GUTS: 'Courage',
    GYM: 'Place with treadmills',
    HABIT: 'Thing you do daily',
    HAHA: 'Text message laugh',
    HALO: "Angel's ring",
    HALT: 'Stop!',
    HAN: '___ Solo of Star Wars',
    HAND: 'It has five fingers',
    HARE: "Tortoise's rival",
    HAS: 'Owns',
    HATES: "Can't stand",
    HAVEN: 'Safe place',
    HEDGE: 'Bush wall',
    HER: 'Not him',
    HERD: 'Group of cows',
    HERE: 'Not there',
    HERO: 'One who saves the day',
    HERS: 'Not his',
    HIDES: 'Stays out of sight',
    HIS: 'Not hers',
    HMM: '"Let me think..."',
    HOLE: 'Golf cup',
    HOMES: 'Houses',
    HOPED: 'Wished',
    HORSE: 'Animal in a stable',
    HOSE: 'Garden waterer',
    HOTEL: 'Place with room service',
    HOUSE: 'Place to live',
    HOW: '___ are you?',
    HUGE: 'Very, very big',
    HUH: '"What did you say?"',
    HULL: 'Bottom of a ship',
    HUMAN: 'You, for one',
    IDEA: 'Light bulb moment',
    IDEAL: 'Perfect',
    IDEAS: 'Brainstorm results',
    IDLE: 'Doing nothing',
    IDOL: 'American ___',
    IMAGE: 'Picture',
    INCH: 'Ruler part',
    INDIA: 'Home of the Taj Mahal',
    INTO: 'Not out of',
    IRATE: 'Very mad',
    IRON: 'Wrinkle remover',
    ISLE: 'Small island',
    ITEM: 'Thing on a list',
    ITEMS: 'Things in your cart',
    JAM: 'Toast topper',
    JERRY: "Tom's cartoon mouse",
    JET: 'Fast plane',
    JOB: 'Paycheck source',
    JOKER: 'Wild card',
    JOKES: 'Knock-knock ones',
    LAB: 'Science room, for short',
    LABEL: 'Name tag',
    LAME: 'Like a bad excuse',
    LANE: 'Bowling alley strip',
    LASER: 'Kind of tag with light',
    LAST: 'At the end of the line',
    LATE: 'After the bell',
    LAVA: 'Hot stuff from a volcano',
    LEADS: 'Goes first',
    LEASE: "Renter's contract",
    LEAST: 'Not the most',
    LED: 'Was in front',
    LEGAL: 'Allowed by law',
    LEMON: 'Sour fruit',
    LESS: 'Not more',
    LET: 'Allow',
    LIMB: 'Tree branch',
    LIMIT: 'Speed ___',
    LIONS: 'Pride members',
    LIT: 'Like candles on a cake',
    LIVE: 'Not recorded',
    LOG: 'Fireplace piece',
    LOGO: 'Company symbol',
    LOOSE: 'Like a baby tooth',
    LOSE: 'Misplace',
    LOSES: "Doesn't win",
    LOT: 'Parking ___',
    LOVER: 'One who adores',
    LOVES: 'Is crazy about',
    MADAM: "Polite word that's a palindrome",
    MAP: "Treasure hunter's need",
    MEDIA: 'News outlets',
    MEN: 'Kings and princes',
    MESH: 'Net-like cloth',
    MESS: 'Sticky situation',
    METRO: 'City train',
    MID: 'In the middle',
    MINOR: 'Not major',
    MOIST: 'Like good cake',
    MORAL: 'Lesson of a story',
    MORE: '"Please, sir, I want some ___"',
    MOVIE: 'Popcorn time',
    MUCH: 'A lot',
    NAILS: "Hammer's targets",
    NEED: 'Must have',
    NEST: 'Robin’s home',
    NESTS: 'Bird homes',
    NET: 'Soccer goal part',
    NETS: 'Fishing gear',
    NEW: 'Never used',
    NEWS: 'Headline stuff',
    NOBLE: 'Like a king or queen',
    NODES: 'Points in a network',
    NOISE: 'Racket',
    NOR: "Neither's partner",
    NOTED: 'Wrote down',
    NOVA: 'Bright burst of a star',
    OBEY: 'Follow the rules',
    OCEAN: 'The Atlantic, for one',
    ODDS: 'Chances',
    OFF: 'Not on',
    OLD: 'Not new',
    OMEGA: 'Last Greek letter',
    ONCE: 'One time',
    ONES: 'Dollar bills',
    ONSET: 'Beginning',
    ONTO: 'Climb ___ the bus',
    OPEN: 'Not closed',
    OPENS: 'Unlocks',
    OPERA: 'Show with lots of singing',
    ORAL: 'Kind of report you say out loud',
    ORGAN: 'Church instrument with pipes',
    OUTER: '___ space',
    OVAL: "Egg's shape",
    OVEN: 'Cookie baker',
    OVER: 'Finished',
    OWED: 'Had to pay back',
    OWNED: 'Had',
    PAD: "Frog's lily seat",
    PAID: 'Handed over the money',
    PARTY: 'Birthday event',
    PASS: 'Hall ___',
    PAUSE: 'Stop for a sec',
    PEACE: 'What a dove stands for',
    PEAS: 'Green veggies in a pod',
    PEEK: 'Quick look',
    PEEL: 'Banana skin',
    PEER: 'Look closely',
    PEN: 'Writing tool',
    PER: 'Each',
    PEST: 'Mosquito, for one',
    PETER: '___ Pan',
    PHASE: "The moon's full, for one",
    PHOTO: 'Picture from a camera',
    PILOT: 'Cockpit worker',
    PIT: 'Peach center',
    PLAY: 'Game night activity',
    PLEA: 'Serious ask',
    PLUM: 'Purple fruit',
    POLE: 'North ___',
    POSE: 'Strike a ___',
    POSED: 'Smiled for the camera',
    POSES: 'Smiles for photos',
    POT: 'Soup holder',
    POUND: 'About 16 ounces',
    PRIME: 'Like 2, 3, 5 or 7',
    PROVE: "Show it's true",
    PURE: 'Clean and clear',
    PUT: 'Placed',
    RACE: 'Kart Dash, for one',
    RADAR: 'Weather map tool',
    RAGE: 'Fury',
    RAILS: 'Train track parts',
    RAM: 'Male sheep',
    RAP: 'Music with rhymes',
    RARE: 'Hard to find',
    RATE: 'Give stars to',
    RATIO: '2 to 1, for one',
    RAVEN: '"Nevermore" bird',
    RAW: 'Like sushi fish',
    READS: 'Turns pages',
    RED: 'Stop sign color',
    RELAY: 'Race with a baton',
    RENTS: 'Pays the landlord',
    REST: 'Take a break',
    REUSE: 'Use again',
    ROADS: 'Streets',
    ROBIN: 'Red-breasted bird',
    ROLE: 'Part in a movie',
    ROLES: 'Parts in a play',
    ROOFS: 'House tops',
    ROOT: "Tree's underground part",
    ROSE: 'Valentine flower',
    ROUTE: 'Way to go',
    ROW: 'Line of seats',
    RUMOR: 'Gossip',
    RURAL: 'Out in the country',
    SAD: 'Blue',
    SAFE: 'Place for valuables',
    SAKE: 'For goodness ___!',
    SALE: '50 percent off event',
    SALES: 'Black Friday events',
    SALT: "Pepper's partner",
    SANE: 'Not crazy',
    SANG: 'Did karaoke',
    SAT: 'Took a seat',
    SAW: 'Caught sight of',
    SCALE: 'Bathroom weigher',
    SCAN: 'Use a barcode reader',
    SCAR: "Simba's uncle",
    SCARE: 'Jump out and say boo',
    SCENE: 'Part of a movie',
    SCOPE: 'Mouthwash brand',
    SCORE: 'Points total',
    SEAL: 'Barking sea animal',
    SEE: 'Look at',
    SEED: 'It grows into a plant',
    SEEM: 'Look like',
    SEEN: 'Spotted',
    SEES: 'Spots',
    SEPT: 'Month after Aug.',
    SERVE: 'Start a tennis point',
    SET: 'Tennis part',
    SHADE: 'Spot under a tree',
    SHALL: '"___ we dance?"',
    SHAME: 'What a ___!',
    SHAPE: 'Circle or square',
    SHARE: 'Split a cookie',
    SHAVE: 'Use a razor',
    SHE: 'Not he',
    SHOE: 'Sock cover',
    SHOT: 'Basketball try',
    SHOVE: 'Big push',
    SHUT: 'Closed',
    SIEGE: 'Long castle attack',
    SIGNS: 'Traffic ___',
    SINK: 'Kitchen basin',
    SKY: "It's blue on a nice day",
    SLATE: 'Chalkboard stone',
    SLEEP: 'Eight hours, with luck',
    SLIDE: 'Playground ride',
    SLIP: 'Banana peel accident',
    SNAG: 'Catch',
    SOBER: 'Serious',
    SOFA: 'Couch',
    SOIL: 'Garden dirt',
    SOLAR: '___ panel',
    SOLD: 'Gone at auction',
    SOLE: 'Bottom of a shoe',
    SON: "Mother's boy",
    SOON: 'In a little while',
    SOUR: 'Like a lemon',
    SPA: 'Place for a massage',
    SPIES: 'Secret agents',
    STAGE: 'Where plays happen',
    STAIR: 'Step',
    STALE: 'Not fresh, like old bread',
    STAND: 'Lemonade ___',
    STAR: 'Twinkle twinkle one',
    STARE: 'Look without blinking',
    STAY: 'Sit, ___, good dog',
    STEEL: 'Strong metal',
    STEEP: 'Like a hard hill to climb',
    STEM: 'Flower part',
    STEMS: 'Flower stalks',
    STEP: 'Stair',
    STIR: 'Use a spoon',
    STOLE: 'Took second base, maybe',
    STOVE: 'Where the pots go',
    STRAW: 'Milkshake need',
    STRAY: 'Lost cat',
    SUB: 'Long sandwich',
    SUGAR: 'Sweet stuff',
    SUM: 'Total',
    SWAP: 'Trade',
    SWAY: 'Move side to side',
    SWORE: 'Promised',
    TACO: 'Folded Mexican food',
    TAKEN: "Like a seat that isn't free",
    TAKES: 'Grabs',
    TALES: 'Stories',
    TAME: 'Not wild',
    TAN: 'Beach souvenir',
    TANKS: 'Fish homes',
    TAPES: 'Old cassettes',
    TAXI: 'Yellow city ride',
    TEARS: 'Crying drops',
    TECH: 'Gadgets, for short',
    TEEN: '13-year-old, for one',
    TEENS: 'High schoolers',
    TEN: 'Bowling pin count',
    TEND: 'Take care of',
    TENS: 'Ten-dollar bills',
    TENT: "Camper's shelter",
    TERM: 'Semester',
    TERSE: 'Short and blunt',
    TEST: 'Quiz',
    THAT: '"___\'s all, folks!"',
    THERE: 'Not here',
    THESE: 'The ones right here',
    THREE: 'Number of little pigs',
    TILE: 'Bathroom floor square',
    TILT: 'Lean',
    TIP: 'Extra for the waiter',
    TIRED: 'Ready for bed',
    TITLE: "Book's name",
    TOE: 'Stubbed thing, often',
    TOKEN: 'Monopoly piece',
    TON: '2,000 pounds',
    TOO: 'Also',
    TORY: 'British party member',
    TOTAL: 'Whole amount',
    TOWN: 'Smaller than a city',
    TOY: 'Yo-yo, for one',
    TRACE: 'Copy over the lines',
    TRAIT: 'Being shy, for one',
    TREE: 'Christmas ___',
    TRIED: 'Gave it a shot',
    TRIO: 'Group of three',
    TRUE: 'Not false',
    TUNED: 'Fixed the piano',
    TWIN: 'Look-alike sibling',
    UGH: '"Gross!"',
    UNDO: 'Ctrl+Z',
    UNIT: 'Inch or mile',
    UNTIL: 'Up to the time',
    URGE: 'Strong wish',
    URGES: 'Cravings',
    USED: 'Secondhand',
    USER: 'One with a password',
    USERS: 'People with accounts',
    USES: 'Puts to work',
    UTTER: 'Say',
    VALE: 'Valley, in a poem',
    VALID: 'Good, like a ticket',
    VAN: 'Moving day ride',
    VAST: 'Huge',
    VAT: 'Big tub',
    VILLA: 'Fancy vacation house',
    WADE: 'Walk in shallow water',
    WAS: 'Used to be',
    WAYS: 'Paths',
    WEE: 'Tiny',
    WELL: 'Wishing ___',
    WENT: 'Left',
    WERE: '"Wish you ___ here"',
    WEST: 'Where the sun sets',
    WET: 'Soaked',
    WHALE: 'Biggest sea animal',
    WHOLE: 'All of it',
    WOMEN: 'Ladies',
    WORSE: 'Not better',
    WREN: 'Little songbird',
    WRIST: 'Where a watch goes',
    YAWN: 'Sleepy sign',
    YAY: '"Hooray!"',
    YEP: '"Sure is!"',
    YES: 'Not no',
    YET: 'So far',
    YOUR: '"Mind ___ manners"',
  },
};
const nmOf = (ctx, s) => (ctx.names || {})[s] || s;
function fin(st, ctx, w, sum, hl) {
  if (st.phase === 'end') return;
  st.phase = 'end';
  st.win = w;
  if (st.tm) ctx.cancel(st.tm);
  ctx.finish(w, sum, hl || []);
}
function best(st) {
  const P = st.P,
    sc = st.scores,
    top = Math.max(...P.map(s => sc[s])),
    lead = P.filter(s => sc[s] === top);
  return lead.length === 1 ? lead[0] : 'tie';
}
/* Word Search */
const N = 12,
  DIRS = [
    [0, 1],
    [1, 0],
    [1, 1],
    [-1, 1],
  ];
function wsMake(r, theme) {
  const keys = Object.keys(D.WS),
    k = theme && D.WS[theme] ? theme : keys[Math.floor(r() * keys.length)],
    [label, all] = D.WS[k];
  for (let tries = 0; tries < 40; tries++) {
    const pool = shuffle(all.slice(), r),
      g = Array(N * N).fill(''),
      words = [];
    for (const w of pool) {
      if (words.length >= 10) break;
      for (let t = 0; t < 60; t++) {
        const [dr, dc] = DIRS[Math.floor(r() * DIRS.length)],
          L = w.length;
        const r0 = Math.floor(r() * N),
          c0 = Math.floor(r() * N),
          r1 = r0 + dr * (L - 1),
          c1 = c0 + dc * (L - 1);
        if (r1 < 0 || r1 >= N || c1 < 0 || c1 >= N) continue;
        let ok = true;
        const cells = [];
        for (let i = 0; i < L; i++) {
          const j = (r0 + dr * i) * N + c0 + dc * i;
          if (g[j] && g[j] !== w[i]) {
            ok = false;
            break;
          }
          cells.push(j);
        }
        if (!ok) continue;
        cells.forEach((j, i) => (g[j] = w[i]));
        words.push({ w, cells });
        break;
      }
    }
    if (words.length < 8) continue;
    const AB = 'ABCDEFGHIJKLMNOPRSTUWY';
    for (let i = 0; i < g.length; i++) if (!g[i]) g[i] = AB[Math.floor(r() * AB.length)];
    words.sort((a, b) => (a.w < b.w ? -1 : 1));
    return { theme: k, label, grid: g.join(''), words };
  }
  throw new Error('ws grid');
}
function lineCells(a, b) {
  const r0 = Math.floor(a / N),
    c0 = a % N,
    r1 = Math.floor(b / N),
    c1 = b % N,
    dr = Math.sign(r1 - r0),
    dc = Math.sign(c1 - c0),
    L = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)) + 1;
  if (!(r1 === r0 || c1 === c0 || Math.abs(r1 - r0) === Math.abs(c1 - c0))) return null;
  return Array.from({ length: L }, (_, i) => (r0 + dr * i) * N + c0 + dc * i);
}
/* nobody has found a word for a while: ring the first letter of one */
function hintIn(st, ctx) {
  if (st.htm) ctx.cancel(st.htm);
  st.htm = ctx.after(45000, () => {
    if (st.phase !== 'play') return;
    const x = st.words.find(w => !st.found[w.w]);
    if (!x) return;
    st.hint = { w: x.w, i: x.cells[0] };
    ctx.push && ctx.push();
  });
}
const tvws = {
  key: 'tvws',
  title: 'Word Search',
  icon: '🔎',
  cat: 'Party',
  min: 1,
  max: 5,
  hideHost: true,
  blurb: 'One big puzzle on the TV. Drag across a word on your phone to circle it. Most words found wins.',
  create(ctx, o) {
    const r = ctx.rng || Math.random,
      P = (ctx.players || ['p1']).slice(0, 5),
      m = wsMake(r, o && o.theme);
    const st = {
      P,
      phase: 'play',
      k: 0,
      theme: m.label,
      about: m.theme,
      grid: m.grid,
      words: m.words,
      found: {},
      scores: Object.fromEntries(P.map(s => [s, 0])),
      last: null,
      miss: {},
      row: null, // who found the last words, and how many in a row
      at: {}, // seat -> the letters under their finger right now
      opts: o,
    };
    st.dl = Date.now() + 240000;
    return st;
  },
  begin(st, ctx) {
    if (st.begun) return;
    st.begun = 1;
    st.dl = Date.now() + 240000;
    st.tm = ctx.after(240000, () => tvws._t.timeUp(st, ctx));
    hintIn(st, ctx);
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'play' || !st.P.includes(s)) return;
    const a = Math.round(+m.s),
      b = Math.round(+m.e);
    if (m.a === 'at') {
      if (a >= 0 && a < N * N && b >= 0 && b < N * N && lineCells(a, b)) st.at[s] = { s: a, e: b };
      else delete st.at[s];
      return;
    }
    if (m.a !== 'find') return;
    delete st.at[s];
    if (!(a >= 0 && a < N * N && b >= 0 && b < N * N) || a === b) return;
    const cells = lineCells(a, b);
    if (!cells) return;
    const txt = cells.map(i => st.grid[i]).join(''),
      rev = txt.split('').reverse().join('');
    const hit = st.words.find(
      x =>
        !st.found[x.w] &&
        (x.w === txt || x.w === rev) &&
        (x.cells.join() === cells.join() || x.cells.slice().reverse().join() === cells.join()),
    );
    st.k++;
    if (!hit) {
      st.miss[s] = st.k;
      return;
    }
    st.found[hit.w] = s;
    st.scores[s]++;
    st.last = { w: hit.w, by: s, k: st.k };
    st.row = st.row && st.row.s === s ? { s, n: st.row.n + 1 } : { s, n: 1 };
    st.hint = null;
    hintIn(st, ctx);
    if (st.words.every(x => st.found[x.w])) {
      const w = best(st),
        sum =
          st.P.length === 1
            ? `You found all ${st.words.length} words`
            : w === 'tie'
              ? 'Every word found. A tie'
              : `${nmOf(ctx, w)} found the most words (${st.scores[w]})`;
      // the finished puzzle gets its own moment before the results
      st.phase = 'solved';
      st.at = {};
      if (st.tm) ctx.cancel(st.tm);
      if (st.htm) ctx.cancel(st.htm);
      ctx.after(2800, () => fin(st, ctx, w, sum));
    }
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      theme: st.theme,
      about: st.about,
      row: st.row,
      at: st.at,
      n: N,
      grid: st.grid,
      words: st.words,
      found: st.found,
      last: st.last,
      hint: st.hint || null,
      miss: st.miss,
      dl: st.dl,
      k: st.k,
      scores: st.scores,
    };
  },
  _t: {
    timeUp(st, ctx) {
      if (st.phase !== 'play') return;
      const w = best(st),
        n = Object.keys(st.found).length;
      if (st.P.length === 1)
        return fin(st, ctx, n ? w : 'coop-lose', `Time! You found ${n} of ${st.words.length} words`);
      fin(
        st,
        ctx,
        w,
        w === 'tie'
          ? `Time! ${n} of ${st.words.length} words found. A tie`
          : `Time! ${nmOf(ctx, w)} found the most words (${st.scores[w]})`,
      );
    },
    lineCells,
    N,
  },
};
/* Crossword (The Mini, solved together) */
function xwMake(r) {
  const rows = D.XW[Math.floor(r() * D.XW.length)],
    R = rows.length,
    C = rows[0].length,
    words = [];
  for (let y = 0; y < R; y++) {
    let x = 0;
    while (x < C) {
      if (rows[y][x] === '#') {
        x++;
        continue;
      }
      const s = x;
      while (x < C && rows[y][x] !== '#') x++;
      if (x - s >= 2) words.push({ w: rows[y].slice(s, x), r: y, c: s, d: 0 });
    }
  }
  for (let x = 0; x < C; x++) {
    let y = 0;
    while (y < R) {
      if (rows[y][x] === '#') {
        y++;
        continue;
      }
      const s = y;
      let w = '';
      while (y < R && rows[y][x] !== '#') {
        w += rows[y][x];
        y++;
      }
      if (w.length >= 2) words.push({ w, r: s, c: x, d: 1 });
    }
  }
  const starts = new Set(words.map(w => w.r * C + w.c));
  let n = 0;
  const num = {};
  for (let i = 0; i < R * C; i++) if (rows[Math.floor(i / C)][i % C] !== '#' && starts.has(i)) num[i] = ++n;
  words.forEach((w, i) => {
    w.id = i;
    w.n = num[w.r * C + w.c];
    w.cl = D.CL[w.w] || w.w;
    w.cells = Array.from({ length: w.w.length }, (_, j) => (w.r + (w.d ? j : 0)) * C + w.c + (w.d ? 0 : j));
  });
  words.sort((a, b) => a.d - b.d || a.n - b.n);
  return { R, C, rows, words };
}
const tvxw = {
  key: 'tvxw',
  title: 'Crossword',
  icon: '✏️',
  cat: 'Party',
  min: 1,
  max: 5,
  hideHost: true,
  blurb:
    'A mini crossword everyone solves together. Pick a clue on your phone and type the answer. Right answers fill in on the TV.',
  create(ctx, o) {
    const r = ctx.rng || Math.random,
      P = (ctx.players || ['p1']).slice(0, 5),
      m = xwMake(r);
    const st = {
      P,
      phase: 'play',
      k: 0,
      R: m.R,
      C: m.C,
      rows: m.rows,
      words: m.words,
      solved: {},
      cellBy: {},
      scores: Object.fromEntries(P.map(s => [s, 0])),
      last: null,
      wrong: {},
      at: {}, // seat -> the word they are on and how many letters they have typed
      opts: o,
    };
    st.t0 = Date.now();
    st.dl = st.t0 + 480000;
    return st;
  },
  begin(st, ctx) {
    if (st.begun) return;
    st.begun = 1;
    st.t0 = Date.now();
    st.dl = st.t0 + 480000;
    st.tm = ctx.after(480000, () => tvxw._t.timeUp(st, ctx));
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'play' || !st.P.includes(s)) return;
    const w = st.words.find(x => x.id === Math.round(+m.id));
    if (!w || st.solved[w.id] != null) return;
    if (m.a === 'at') {
      const typed = Math.round(+m.n) || 0;
      st.at[s] = { id: w.id, n: Math.max(0, Math.min(w.w.length, typed)) };
      return;
    }
    if (m.a !== 'solve') return;
    const txt = String(m.txt || '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 12);
    if (!txt) return;
    st.k++;
    if (txt !== w.w) {
      st.wrong[s] = { id: w.id, txt, k: st.k };
      st.last = { id: w.id, by: s, ok: false, k: st.k };
      st.at[s] = { id: w.id, n: 0 };
      return;
    }
    st.solved[w.id] = s;
    st.scores[s]++;
    w.cells.forEach(i => {
      if (!st.cellBy[i]) st.cellBy[i] = s;
    });
    st.last = { id: w.id, by: s, ok: true, ans: w.w, k: st.k };
    delete st.wrong[s];
    for (const x of st.words)
      if (st.solved[x.id] == null && x.cells.every(i => st.cellBy[i])) {
        st.solved[x.id] = s;
        st.scores[s]++;
      } // crossing letters can finish a word on their own: credit the solver
    for (const seat of Object.keys(st.at)) if (st.solved[st.at[seat].id] != null) delete st.at[seat];
    if (st.words.every(x => st.solved[x.id] != null)) {
      const secs = Math.round((Date.now() - st.t0) / 1000),
        t = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`,
        b = best(st);
      const sum =
        st.P.length === 1
          ? `Solved in ${t}!`
          : b === 'tie'
            ? `Solved together in ${t}!`
            : `Solved together in ${t}. ${nmOf(ctx, b)} filled in the most words (${st.scores[b]})`;
      // the finished puzzle gets its own moment before the results
      st.phase = 'solved';
      ctx.after(2600, () => fin(st, ctx, b, sum));
    }
  },
  pub(st) {
    const fill = {};
    for (const i in st.cellBy) fill[i] = st.rows[Math.floor(i / st.C)][i % st.C];
    const words = st.words.map(w => ({
      id: w.id,
      n: w.n,
      d: w.d,
      cl: w.cl,
      len: w.w.length,
      cells: w.cells,
      by: st.solved[w.id] ?? null,
      ans: st.phase === 'end' ? w.w : null,
    }));
    const block = [];
    for (let i = 0; i < st.R * st.C; i++) if (st.rows[Math.floor(i / st.C)][i % st.C] === '#') block.push(i);
    if (st.phase === 'end')
      for (let i = 0; i < st.R * st.C; i++)
        if (!block.includes(i) && !fill[i]) fill[i] = st.rows[Math.floor(i / st.C)][i % st.C];
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      R: st.R,
      C: st.C,
      block,
      fill,
      cellBy: st.cellBy,
      words,
      last: st.last,
      wrong: st.wrong,
      at: st.at,
      dl: st.dl,
      k: st.k,
      scores: st.scores,
    };
  },
  _t: {
    timeUp(st, ctx) {
      if (st.phase !== 'play') return;
      const n = Object.keys(st.solved).length,
        b = best(st);
      fin(
        st,
        ctx,
        st.P.length === 1 && !n ? 'coop-lose' : b,
        `Time! ${n} of ${st.words.length} words filled in${b === 'tie' || st.P.length === 1 ? '' : `. ${nmOf(ctx, b)} filled in the most`}`,
      );
    },
  },
};
module.exports = [tvws, tvxw];

(window.TV3D_MODS=window.TV3D_MODS||{})["tvpuz"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvws"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvws"})||module.exports})();
