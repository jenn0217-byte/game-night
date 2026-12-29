/* CO-OP CROSSWORD (themed criss-cross, filled in together; your letters in your color) */
const CROSSWORD_PACKS = [
  [
    'Date Night',
    [
      ['MOVIE', "Popcorn's favorite place to be watched"],
      ['DINNER', 'Evening meal for two'],
      ['CANDLE', 'Gives a romantic glow'],
      ['DESSERT', 'Sweet end to a meal'],
      ['WINE', 'Red or white, poured in a glass'],
      ['DANCE', 'Move to the music together'],
      ['ROSES', 'Red flowers with thorns'],
      ['PASTA', 'Spaghetti or penne'],
      ['BLANKET', 'Cozy thing for the couch'],
      ['KISS', 'Goodnight smooch'],
    ],
  ],
  [
    'Breakfast',
    [
      ['PANCAKE', 'Stack it and add syrup'],
      ['BACON', 'Crispy strips from a pig'],
      ['COFFEE', 'Morning cup of joe'],
      ['TOAST', "Bread that's been browned"],
      ['WAFFLE', 'Has little squares for syrup'],
      ['EGGS', 'Scrambled or sunny side up'],
      ['JUICE', 'Orange drink in a glass'],
      ['CEREAL', 'Poured into a bowl with milk'],
      ['BAGEL', 'Round bread with a hole'],
      ['MUFFIN', 'Blueberry ___'],
    ],
  ],
  [
    'Beach Day',
    [
      ['SAND', 'What a castle is built from'],
      ['WAVES', 'They crash on the shore'],
      ['TOWEL', 'Dry off after a swim'],
      ['SUNSCREEN', 'Lotion that stops a burn'],
      ['SHELL', 'Hold it to your ear to hear the sea'],
      ['OCEAN', 'The big blue water'],
      ['SEAGULL', 'Bird that steals your fries'],
      ['BIKINI', 'Two-piece swimsuit'],
      ['COOLER', 'Keeps the drinks cold'],
      ['TAN', 'Sun-kissed skin color'],
    ],
  ],
  [
    'Christmas',
    [
      ['SANTA', 'Man in the red suit'],
      ['REINDEER', 'Rudolph is one'],
      ['TINSEL', 'Shiny strands on the tree'],
      ['COOKIES', 'Left out with milk'],
      ['STOCKING', 'Hung by the chimney'],
      ['SLEIGH', "Santa's ride"],
      ['ELF', "Santa's little helper"],
      ['WREATH', 'Ring of greens on the door'],
      ['GIFTS', "What's under the tree"],
      ['SNOWMAN', 'Frosty is one'],
    ],
  ],
  [
    'Pets',
    [
      ['PUPPY', 'Baby dog'],
      ['KITTEN', 'Baby cat'],
      ['LEASH', 'Clip it on for a walk'],
      ['TREAT', 'Reward for a good boy'],
      ['BARK', 'Woof sound'],
      ['PURR', 'Happy cat rumble'],
      ['FETCH', 'Throw the ball and bring it back'],
      ['COLLAR', "Goes around a pet's neck"],
      ['HAMSTER', 'Runs on a little wheel'],
      ['TAIL', 'It wags when happy'],
    ],
  ],
  [
    'Movie Night',
    [
      ['POPCORN', 'Buttery snack for a film'],
      ['COUCH', 'Where you sit to watch'],
      ['REMOTE', 'Always lost in the cushions'],
      ['SEQUEL', 'Part two'],
      ['TRAILER', 'Preview before the film'],
      ['HORROR', 'Scary kind of movie'],
      ['COMEDY', 'Funny kind of movie'],
      ['SNACKS', 'Candy and chips'],
      ['CREDITS', 'Names at the end'],
      ['TICKET', 'Buy one at the theater'],
    ],
  ],
  [
    'Home',
    [
      ['KITCHEN', 'Room with the stove'],
      ['PILLOW', 'Rest your head on it'],
      ['CARPET', 'Soft floor covering'],
      ['LAMP', 'Turn it on to read'],
      ['SOFA', 'Another word for couch'],
      ['MIRROR', 'See yourself in it'],
      ['GARDEN', 'Grows flowers and veggies'],
      ['DOOR', 'Knock on it'],
      ['SHOWER', 'Rinse off in it'],
      ['ATTIC', 'Room under the roof'],
    ],
  ],
  [
    'Travel',
    [
      ['PASSPORT', 'Needed for a trip abroad'],
      ['LUGGAGE', 'Bags for a trip'],
      ['HOTEL', 'Place to sleep on vacation'],
      ['PLANE', 'It takes off from a runway'],
      ['MAP', 'Shows the way'],
      ['BEACH', 'Sandy spot by the sea'],
      ['CAMERA', 'Takes vacation photos'],
      ['ROADTRIP', 'Long drive with snacks'],
      ['TICKET', 'Boarding pass, kind of'],
      ['ISLAND', 'Land with water all around'],
    ],
  ],
  [
    'Games',
    [
      ['DICE', 'Roll them'],
      ['CARDS', 'Shuffle the deck'],
      ['BOARD', 'Monopoly comes on one'],
      ['WINNER', 'Who gets the crown'],
      ['PUZZLE', 'Fit the pieces'],
      ['CHESS', 'Game with a king and queen'],
      ['TURN', 'Your ___!'],
      ['SCORE', 'Keep track of points'],
      ['RIVAL', 'Your favorite opponent'],
      ['TEAM', 'Players on the same side'],
    ],
  ],
  [
    'Halloween',
    [
      ['PUMPKIN', 'Carve a face in it'],
      ['GHOST', 'Says boo'],
      ['CANDY', 'Trick or treat prize'],
      ['WITCH', 'Rides a broom'],
      ['COSTUME', 'What you dress up in'],
      ['SPIDER', 'Has eight legs'],
      ['BAT', 'Flies at night'],
      ['SKELETON', 'All bones'],
      ['MOON', 'Full one on a spooky night'],
      ['CAT', 'Black one is bad luck'],
    ],
  ],
  [
    'Kitchen',
    [
      ['SPOON', 'Stir with it'],
      ['OVEN', 'Bake in it'],
      ['FORK', 'Has prongs'],
      ['PLATE', 'Food goes on it'],
      ['KNIFE', 'Cuts things'],
      ['BLENDER', 'Makes smoothies'],
      ['TOASTER', 'Pops up bread'],
      ['FRIDGE', 'Keeps food cold'],
      ['SPATULA', 'Flips pancakes'],
      ['KETTLE', 'Whistles when the water boils'],
    ],
  ],
  [
    'Weather',
    [
      ['RAIN', 'Water from the clouds'],
      ['SNOW', 'Cold white flakes'],
      ['THUNDER', 'Boom after lightning'],
      ['CLOUD', 'Fluffy thing in the sky'],
      ['RAINBOW', 'Colors after a storm'],
      ['WIND', 'It blows'],
      ['SUNNY', 'Bright day'],
      ['STORM', 'Wild weather'],
      ['FOG', 'Hard to see through'],
      ['HURRICANE', "Florida's big storm"],
    ],
  ],
];
const CROSSWORD_MINIS = [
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
  CROSSWORD_CLUES = {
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
  };
// `mini` is the number of small crosswords there were when the game began, so a longer list never changes a
// game in progress. Games from before December 29, 2026 say 1 and had 22.
function crosswordMini(seed, mini) {
  const rows = CROSSWORD_MINIS[seed % (mini > 1 ? mini : 22)],
    rowCount = rows.length,
    count = rows[0].length,
    sol = {},
    words = [];
  for (let r = 0; r < rowCount; r++)
    for (let c = 0; c < count; c++) if (rows[r][c] !== '#') sol[r * count + c] = rows[r][c];
  for (let r = 0; r < rowCount; r++) {
    let c = 0;
    while (c < count) {
      if (rows[r][c] === '#') {
        c++;
        continue;
      }
      const s = c;
      while (c < count && rows[r][c] !== '#') c++;
      if (c - s >= 2) {
        const w = rows[r].slice(s, c);
        words.push({ w, cl: CROSSWORD_CLUES[w] || w, r, c: s, d: 0 });
      }
    }
  }
  for (let c = 0; c < count; c++) {
    let r = 0;
    while (r < rowCount) {
      if (rows[r][c] === '#') {
        r++;
        continue;
      }
      const s = r;
      let w = '';
      while (r < rowCount && rows[r][c] !== '#') {
        w += rows[r][c];
        r++;
      }
      if (w.length >= 2) words.push({ w, cl: CROSSWORD_CLUES[w] || w, r: s, c, d: 1 });
    }
  }
  const starts = {};
  words.forEach(word => (starts[word.r * count + word.c] = 1));
  let n = 0;
  const num = {};
  Object.keys(sol)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach(i => {
      if (starts[i]) num[i] = ++n;
    });
  words.forEach(word => (word.n = num[word.r * count + word.c]));
  return { theme: 'The Mini', rows: rowCount, cols: count, sol, words };
}
function crosswordBuild(seed, mini) {
  if (mini) return crosswordMini(seed, mini);
  const randomInt = arcRng(seed),
    pk = CROSSWORD_PACKS[Math.floor(randomInt() * CROSSWORD_PACKS.length)],
    ws = pk[1]
      .slice()
      .sort(() => randomInt() - 0.5)
      .slice(0, 9)
      .sort((a, b) => b[0].length - a[0].length);
  const size = 13,
    grid = {},
    placed = [],
    letterAt = (r, c) => grid[r + ',' + c];
  const fits = (w, r, c, d) => {
    let cross = 0;
    for (let i = 0; i < w.length; i++) {
      const rr = r + (d ? i : 0),
        cc = c + (d ? 0 : i);
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) return -1;
      const letter = letterAt(rr, cc);
      if (letter && letter !== w[i]) return -1;
      if (letter) cross++;
      else {
        // no side-by-side neighbors
        const n1 = d ? letterAt(rr, cc - 1) : letterAt(rr - 1, cc),
          n2 = d ? letterAt(rr, cc + 1) : letterAt(rr + 1, cc);
        if (n1 || n2) return -1;
      }
    }
    const b = d ? letterAt(r - 1, c) : letterAt(r, c - 1),
      e = d ? letterAt(r + w.length, c) : letterAt(r, c + w.length);
    if (b || e) return -1;
    return cross;
  };
  const put = (w, cl, r, c, d) => {
    for (let i = 0; i < w.length; i++) grid[r + (d ? i : 0) + ',' + (c + (d ? 0 : i))] = w[i];
    placed.push({ w, cl, r, c, d });
  };
  put(ws[0][0], ws[0][1], 6, Math.floor((size - ws[0][0].length) / 2), 0);
  for (const [w, cl] of ws.slice(1)) {
    let best = null;
    for (const p of placed)
      for (let i = 0; i < p.w.length; i++)
        for (let j = 0; j < w.length; j++) {
          if (p.w[i] !== w[j]) continue;
          const d = p.d ? 0 : 1,
            r = p.d ? p.r + i : p.r - j,
            c = p.d ? p.c - j : p.c + i;
          const f = fits(w, r, c, d);
          if (f > 0 && (!best || f > best.f || (f === best.f && randomInt() < 0.3))) best = { r, c, d, f };
        }
    if (best) put(w, cl, best.r, best.c, best.d);
  }
  // crop to the used area
  let minRow = size,
    minColumn = size,
    r1 = 0,
    c1 = 0;
  Object.keys(grid).forEach(k => {
    const [r, c] = k.split(',').map(Number);
    minRow = Math.min(minRow, r);
    minColumn = Math.min(minColumn, c);
    r1 = Math.max(r1, r);
    c1 = Math.max(c1, c);
  });
  const rows = r1 - minRow + 1,
    cols = c1 - minColumn + 1,
    sol = {};
  Object.entries(grid).forEach(([k, v]) => {
    const [r, c] = k.split(',').map(Number);
    sol[(r - minRow) * cols + (c - minColumn)] = v;
  });
  const words = placed.map(p => ({ ...p, r: p.r - minRow, c: p.c - minColumn }));
  // numbering like a real crossword
  const starts = {};
  words.forEach(word => {
    const i = word.r * cols + word.c;
    starts[i] = 1;
  });
  let n = 0;
  const num = {};
  Object.keys(sol)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach(i => {
      if (starts[i]) num[i] = ++n;
    });
  words.forEach(word => (word.n = num[word.r * cols + word.c]));
  return { theme: pk[0], rows, cols, sol, words };
}
function crosswordCells(w, cols) {
  return Array.from({ length: w.w.length }, (_, i) => (w.r + (w.d ? i : 0)) * cols + w.c + (w.d ? 0 : i));
}
/* the word being filled in: the one tapped, or the first one that still has a gap */
function crosswordSelected(game, words, cols) {
  if (ui.g.xwSel && ui.g.xwSel.id === game.id) return ui.g.xwSel;
  const w = Math.max(
    0,
    words.findIndex(word => crosswordCells(word, cols).some(i => !game['x' + i])),
  );
  return (ui.g.xwSel = { id: game.id, w, k: crosswordGap(game, crosswordCells(words[w], cols), 0) });
}
/* the first empty square from place k on, else k itself */
function crosswordGap(game, cells, k) {
  const gap = cells.findIndex((cell, n) => n >= k && !game['x' + cell]);
  return gap < 0 ? Math.min(k, cells.length - 1) : gap;
}
/* the next (step 1) or previous (step -1) word, passing over full ones while any has a gap */
function crosswordStep(game, words, cols, from, step) {
  const open = words.map(word => crosswordCells(word, cols).some(i => !game['x' + i])),
    any = open.some((o, k) => o && k !== from);
  let w = from;
  do w = (w + step + words.length) % words.length;
  while (any && !open[w]);
  return { id: game.id, w, k: crosswordGap(game, crosswordCells(words[w], cols), 0) };
}
G.xword = {
  title: 'Crossword',
  blurb: 'One crossword, both of you filling it in. Your letters in your color.',
  async start() {
    await create(
      base('xword', { seed: Math.floor(Math.random() * 2147483646) + 1, t0: now(), mini: CROSSWORD_MINIS.length }),
    );
  },
  myMove: game => false,
  sub: game => {
    const P = crosswordBuild(game.seed, game.mini),
      filled = Object.keys(P.sol).filter(i => game['x' + i]).length;
    return `${P.theme} · ${filled} of ${Object.keys(P.sol).length} letters`;
  },
  view(game) {
    const P = crosswordBuild(game.seed, game.mini),
      { rows, cols, sol, words } = P,
      opp = other(me);
    const done = game.status === 'done',
      sel = done ? null : crosswordSelected(game, words, cols);
    this.at = sel;
    const cur = sel ? words[sel.w] : null,
      cells = cur ? crosswordCells(cur, cols) : [],
      bad = ui.g.xwBad && ui.g.xwBad.id === game.id ? ui.g.xwBad.set : new Set();
    let grid = '';
    const num = {};
    words.forEach(word => {
      num[word.r * cols + word.c] = word.n;
    });
    for (let i = 0; i < rows * cols; i++) {
      if (sol[i] == null) {
        grid += '<i class="xwb"></i>';
        continue;
      }
      const v = game['x' + i],
        own = v ? v.slice(1) : '';
      grid += `<button class="xwc${cells.includes(i) ? ' on' : ''}${sel && cells[sel.k] === i ? ' at' : ''}${own ? ' ' + own : ''}${bad.has(i) ? ' bad' : ''}${done ? ' ok' : ''}" style="--n:${Math.floor(i / cols) + (i % cols)}" data-act="xword-cell" data-i="${i}" ${done ? 'disabled' : ''}>${num[i] ? `<small>${num[i]}</small>` : ''}${v ? v[0] : ''}</button>`;
    }
    const clue = cur
      ? `<div class="xwclue"><button data-act="xword-step" data-by="-1" aria-label="Previous clue">‹</button><span><b>${cur.n} ${cur.d ? 'Down' : 'Across'}</b>${esc(cur.cl)}</span><button data-act="xword-step" data-by="1" aria-label="Next clue">›</button></div>`
      : '';
    const list = d =>
      words
        .map((word, k) =>
          word.d === d
            ? `<button class="xwli${sel && sel.w === k ? ' on' : ''}${crosswordCells(word, cols).every(i => game['x' + i]) ? ' fill' : ''}" data-act="xword-clue" data-w="${k}"><b>${word.n}</b> ${esc(word.cl)}</button>`
            : '',
        )
        .join('');
    const filled = Object.keys(sol).filter(i => game['x' + i]).length,
      tot = Object.keys(sol).length;
    const kb = done
      ? `<div class="tfoot">${rematchButton(game, '<button class="btn" data-act="xword-again">New crossword</button>')}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`
      : keyboardHtml('xword-k', () => ({}), { enter: 'xword-check', del: 'xword-del' }).replace('>ENTER<', '>CHECK<');
    const mine = Object.keys(sol).filter(i => (game['x' + i] || '').slice(1) === me).length,
      theirs = Object.keys(sol).filter(i => (game['x' + i] || '').slice(1) === opp).length;
    return `${head('Crossword')}<div class="tsc xwsc"><div class="thud">${ticTacToePlayerBadge(me, 'You', '', false, `<span class="bgnear">${mine} letters</span>`)}<div class="tmid"><span class="tcap ${done ? 'win' : ''}">${done ? 'SOLVED TOGETHER!' : esc(P.theme.toUpperCase())}</span><small class="tnote">${filled} of ${tot} letters${done && game.t1 ? ` · ${Math.round((game.t1 - game.t0) / 60000)} min` : ''}</small></div>${ticTacToePlayerBadge(opp, nameHtml(opp), '', false, `<span class="bgnear">${theirs} letters</span>`)}</div>
      <div class="xwgrid" style="--c:${cols};--r:${rows}">${grid}</div>${done ? '' : clue}${done ? '' : `<details class="xwall"><summary>All clues</summary><div><h4>Across</h4>${list(0)}<h4>Down</h4>${list(1)}</div></details>`}<div class="wgw xwkb">${kb}</div></div>`;
  },
  after(game) {
    showRematchToast(game);
    const element = document.querySelector('#view .tsc.xwsc');
    if (element) {
      const viewport = window.visualViewport,
        vh = viewport ? viewport.height : innerHeight,
        top = element.getBoundingClientRect().top,
        pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
      element.style.minHeight = Math.max(300, Math.floor(vh - top - pb)) + 'px';
    }
    const P = crosswordBuild(game.seed, game.mini);
    const open = Object.keys(P.sol).some(i => !game['x' + i]);
    if (open) ui.g.xwFull = 0;
    else if (
      game.status === 'active' &&
      ui.g.xwFull !== game.id &&
      Object.entries(P.sol).some(([i, l]) => game['x' + i][0] !== l)
    ) {
      ui.g.xwFull = game.id;
      toast('So close! Tap Check to see which letters to fix');
    }
    if (
      game.status === 'active' &&
      Object.entries(P.sol).every(([i, l]) => (game['x' + i] || '')[0] === l) &&
      !ui.g.xwFin
    ) {
      ui.g.xwFin = 1;
      throwConfetti(80);
      playSound('win');
      store.update(game.id, { status: 'done', winner: 'tie', t1: now() }).finally(() => {
        ui.g.xwFin = 0;
      });
    }
  },
  async act(action, element, game) {
    if (action === 'xword-start') return this.start();
    if (!game) return;
    if (action === 'xword-again') {
      await startRematch(game, () => this.start());
      return;
    }
    if (game.status !== 'active') return;
    const P = crosswordBuild(game.seed, game.mini),
      { cols, words } = P;
    const sel = crosswordSelected(game, words, cols);
    if (action === 'xword-step') {
      ui.g.xwSel = crosswordStep(game, words, cols, sel.w, +element.dataset.by);
      render();
      return;
    }
    if (action === 'xword-cell') {
      const i = +element.dataset.i;
      const ws = words.map((word, k) => ({ k, cs: crosswordCells(word, cols) })).filter(o => o.cs.includes(i));
      if (!ws.length) return;
      let pick = ws[0];
      if (sel && ws.length > 1 && ws.some(o => o.k === sel.w) && crosswordCells(words[sel.w], cols)[sel.k] === i)
        pick = ws.find(o => o.k !== sel.w) || ws[0];
      else if (sel && ws.some(o => o.k === sel.w)) pick = ws.find(o => o.k === sel.w);
      ui.g.xwSel = { id: game.id, w: pick.k, k: pick.cs.indexOf(i) };
      render();
      return;
    }
    if (action === 'xword-clue') {
      const k = +element.dataset.w,
        cs = crosswordCells(words[k], cols);
      ui.g.xwSel = { id: game.id, w: k, k: crosswordGap(game, cs, 0) };
      const d = element.closest('details');
      if (d) d.open = false;
      render();
      return;
    }
    const cells = crosswordCells(words[sel.w], cols);
    if (action === 'xword-k') {
      const cell = cells[sel.k];
      ui.g.xwBad = null;
      const after = { ...game, ['x' + cell]: element.dataset.l + me };
      if (cells.every(cell => after['x' + cell]) && !game['x' + cell])
        ui.g.xwSel = crosswordStep(after, words, cols, sel.w, 1);
      else sel.k = crosswordGap(after, cells, Math.min(cells.length - 1, sel.k + 1));
      playEffect('tick', { pitch: 1.2, vol: 0.5 });
      await store.update(game.id, { ['x' + cell]: element.dataset.l + me });
      return;
    }
    if (action === 'xword-del') {
      let cell = cells[sel.k];
      if (!game['x' + cell] && sel.k > 0) {
        sel.k--;
        cell = cells[sel.k];
      }
      await store.update(game.id, { ['x' + cell]: '' });
      return;
    }
    if (action === 'xword-check') {
      const bad = new Set(
        Object.entries(P.sol)
          .filter(([i, l]) => game['x' + i] && game['x' + i][0] !== l)
          .map(([i]) => +i),
      );
      ui.g.xwBad = { id: game.id, set: bad };
      toast(bad.size ? `${bad.size} letter${bad.size > 1 ? 's' : ''} to fix (in red)` : 'Everything so far is right!');
      render();
    }
  },
};
