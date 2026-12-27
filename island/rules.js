// Lavi Island rules: catalog, daily things and the change-entry reducer.
// Shared by the TV server (node), the TV page and the phone page. Plain script: no imports.
(function (root) {
  'use strict';
  const FISH = [
    // id, name, where (pond|river|sea|pier), when (m=morning 5-11, d=day 11-17, e=evening 17-21, n=night 21-5), months (1-12, empty = all), cm [min,max], price, colour
    ['trout', 'Silver Trout', 'river', 'mden', [], [25, 45], 60, 0x9cc2dc],
    ['koi', 'Pink Koi', 'pond', 'md', [], [30, 50], 120, 0xf08bb4],
    ['perch', 'Sunny Perch', 'pond', 'mde', [], [15, 30], 40, 0xffc94a],
    ['guppy', 'Lavi Guppy', 'pond', 'en', [], [3, 6], 90, 0xb98be0],
    ['cod', 'Ice Cod', 'sea', 'mden', [11, 12, 1, 2, 3], [40, 80], 110, 0xcfe6f2],
    ['bass', 'River Bass', 'river', 'de', [], [30, 55], 70, 0x6ca86a],
    ['carp', 'Candy Carp', 'pond', 'mden', [], [30, 60], 50, 0xff6f6f],
    ['goby', 'Star Goby', 'sea', 'n', [], [6, 12], 150, 0xffe27a],
    ['bream', 'Sea Bream', 'sea', 'md', [], [30, 50], 80, 0xff9a8a],
    ['tang', 'Blue Tang', 'pier', 'd', [5, 6, 7, 8, 9], [15, 25], 140, 0x3f7fe0],
    ['clown', 'Clownfish', 'pier', 'md', [6, 7, 8, 9], [7, 11], 160, 0xff8a2a],
    ['puffer', 'Puffer Fish', 'sea', 'de', [], [15, 30], 130, 0xe8d27a],
    ['catfish', 'Whisker Catfish', 'river', 'en', [], [40, 70], 100, 0x7a6a5a],
    /*
     *  Sunset Isle: isle = the sea round it, lagoon under the waterfall, tide = rock pools,
     * cave = the pool in the waterfall cave
     */
    ['mahi', 'Mahi-Mahi', 'isle', 'md', [], [60, 110], 180, 0x7fd35a],
    ['angel', 'Angelfish', 'isle', 'mde', [], [15, 25], 150, 0xffd447],
    ['parrot', 'Parrotfish', 'isle', 'md', [], [30, 60], 160, 0x42c99a],
    ['ray', 'Spotted Ray', 'isle', 'en', [], [60, 120], 220, 0x5a6fd6],
    ['butter', 'Butterflyfish', 'tide', 'md', [], [10, 18], 90, 0xffe27a],
    ['blenny', 'Tide Blenny', 'tide', 'mden', [], [5, 10], 60, 0xc9a07a],
    ['seahorse', 'Seahorse', 'tide', 'de', [], [8, 15], 240, 0xff9a3c],
    ['rainbow', 'Rainbow Trout', 'lagoon', 'mde', [], [30, 50], 120, 0xff8ac0],
    ['lgoby', 'Lagoon Goby', 'lagoon', 'mden', [], [6, 12], 70, 0x9ad668],
    ['cavefish', 'Cave Fish', 'cave', 'mden', [], [8, 14], 200, 0xf2e8f8],
    ['glowcat', 'Glow Catfish', 'cave', 'mden', [], [30, 50], 260, 0x7fe0e8],
    ['gold', 'Goldfish', 'pond', 'mdn', [], [6, 12], 200, 0xffa62e],
    ['salmon', 'Salmon', 'river', 'md', [9, 10, 11], [60, 80], 150, 0xf2836b],
    ['minnow', 'Tiny Minnow', 'river', 'mden', [], [3, 6], 20, 0xb7c7b0],
    ['sardine', 'Sardine', 'sea', 'mden', [], [12, 20], 25, 0x9fb7cf],
    ['jelly', 'Moon Jelly', 'pier', 'en', [], [10, 25], 120, 0xe8e0ff],
    ['octo', 'Little Octopus', 'pier', 'en', [], [30, 50], 180, 0xe86a7a],
    ['rainbow', 'Rainbow Trout', 'river', 'm', [], [35, 60], 220, 0x7fd0a8],
  ];
  const BUGS = [
    // id, name, kind (fly = butterfly-like, ground, night), when, price, colour
    ['bfy', 'Yellow Butterfly', 'fly', 'md', 40, 0xffc52e],
    ['bfw', 'White Butterfly', 'fly', 'md', 30, 0xffffff],
    ['bfp', 'Pink Butterfly', 'fly', 'de', 70, 0xf08bb4],
    ['bfb', 'Blue Butterfly', 'fly', 'md', 120, 0x5fa8ee],
    ['lady', 'Ladybug', 'ground', 'md', 50, 0xe8443a],
    ['bee', 'Honeybee', 'fly', 'd', 60, 0xf5c518],
    ['dragon', 'Dragonfly', 'fly', 'de', 90, 0x3fc7b0],
    ['cricket', 'Cricket', 'ground', 'en', 60, 0x7a8a3a],
    ['moth', 'Moon Moth', 'fly', 'n', 110, 0xc8f0d0],
    ['firefly', 'Firefly', 'night', 'n', 150, 0xfff27a],
    ['morpho', 'Morpho Butterfly', 'fly', 'md', 180, 0x3f7fe0, 'S'],
    ['birdwing', 'Birdwing Butterfly', 'fly', 'de', 220, 0x42c99a, 'S'],
    ['hermit', 'Hermit Crab', 'ground', 'mden', 80, 0xff8a5c, 'S'],
    ['beetle', 'Rhino Beetle', 'ground', 'en', 200, 0x6a4a3a, 'S'],
    ['sfire', 'Sunset Firefly', 'night', 'n', 170, 0xffb050, 'S'], // only on Sunset Isle
  ];
  const FLOWERS = [
    // id, name, kenney model, base colours
    ['tulip', 'Tulip', 'flower_redA', ['red', 'yellow', 'white']],
    ['rose', 'Rose', 'flower_redB', ['red', 'white', 'yellow']],
    ['daisy', 'Daisy', 'flower_yellowA', ['white', 'yellow']],
    ['pansy', 'Pansy', 'flower_purpleA', ['purple', 'yellow']],
    ['lily', 'Lily', 'flower_yellowB', ['white', 'orange']],
    ['cosmos', 'Cosmos', 'flower_purpleB', ['pink', 'white']],
  ];
  const FCOL = {
    red: 0xe8443a,
    yellow: 0xffd02e,
    white: 0xfdfbf4,
    purple: 0x9a5ad8,
    orange: 0xff9a2e,
    pink: 0xf58bbd,
    blue: 0x5fa8ee,
    black: 0x3a2a4a,
    green: 0x7cd35a,
  };
  const MIX = {
    'red+white': 'pink',
    'red+yellow': 'orange',
    'purple+white': 'blue',
    'pink+yellow': 'orange',
    'purple+yellow': 'green',
    'orange+purple': 'black',
    'pink+white': 'purple',
    'white+yellow': 'orange',
  };
  const SHELLS = [
    ['cowrie', 'Cowrie', 15, 0xf5e6c8],
    ['scallop', 'Scallop', 20, 0xf6b48a],
    ['conch', 'Conch', 60, 0xf7c9b0],
    ['dollar', 'Sand Dollar', 25, 0xeadfc0],
    ['coral', 'Coral', 40, 0xff7a7a],
    ['star', 'Starfish', 35, 0xff9a3c],
    ['glass', 'Sea Glass', 50, 0x7fd8c8],
    ['pearl', 'Pearl', 300, 0xfff8f0],
    ['nautilus', 'Nautilus', 120, 0xf7d9b0, 'S'],
    ['tiger', 'Tiger Cowrie', 70, 0xc87a3a, 'S'],
    ['urchin', 'Sea Urchin', 45, 0x8e63d2, 'S'],
    ['pinkconch', 'Pink Conch', 150, 0xffa8c0, 'S'],
  ];
  const GEMS = [
    ['amethyst', 'Amethyst', 90, 0xb98be0],
    ['rose', 'Rose Quartz', 80, 0xf7a8c8],
    ['aqua', 'Aquamarine', 110, 0x7fe0e8],
    ['citrine', 'Citrine', 100, 0xffd04a],
    ['emerald', 'Emerald', 160, 0x42c99a],
    ['moon', 'Moonstone', 180, 0xe8f0ff],
    ['opal', 'Fire Opal', 260, 0xff8a5c],
  ]; // crystals in the waterfall cave
  const FRUIT = [
    ['apple', 'Apple', 10, 0xff5a4a],
    ['pear', 'Pear', 15, 0xc8d84a],
    ['peach', 'Peach', 15, 0xffb08a],
    ['cherry', 'Cherries', 15, 0xd81e3a],
    ['orange', 'Orange', 15, 0xff9a1e],
  ];
  // furniture: id, name, kenney model (f:), price, height in character heights, default colour, colours, kind (floor|wall|rug|top|lavi)
  const SW = [
    '#b98be0',
    '#f08bb4',
    '#7cc3ee',
    '#ffd447',
    '#7cd35a',
    '#f4efe6',
    '#ff8a5c',
    '#e7478f',
    '#42c99a',
    '#8e9bb0',
    '#5a6fd6',
    '#9a6a44',
  ];
  // everything can be coloured: paint/wood finishes for things without fabric ('' = as it comes)
  const PAINT = [
    '',
    '#ffffff',
    '#f6d9b8',
    '#9a6a44',
    '#5c4033',
    '#f08bb4',
    '#e7478f',
    '#b98be0',
    '#7cc3ee',
    '#42c99a',
    '#7cd35a',
    '#ffd447',
    '#ff8a5c',
    '#8e9bb0',
    '#3a3550',
  ];
  // the cottage outside: roof, walls, door, shutters
  const EXT = {
    roof: [
      '#ef7f86',
      '#e7478f',
      '#b98be0',
      '#7cc3ee',
      '#42c99a',
      '#8e9bb0',
      '#9a6a44',
      '#5a6fd6',
      '#ff8a5c',
      '#3a3550',
    ],
    wall: [
      '#fff4e6',
      '#ffffff',
      '#ffe3ef',
      '#e3f7ee',
      '#e3f1fb',
      '#efe3fb',
      '#fff3cf',
      '#f6d9b8',
      '#cfe0c8',
      '#d9d4ea',
    ],
    door: [
      '#2f8a80',
      '#e7478f',
      '#ffd447',
      '#5a6fd6',
      '#b98be0',
      '#ff8a5c',
      '#9a6a44',
      '#ffffff',
      '#3a3550',
      '#7cd35a',
    ],
    shut: [
      '#8fd1c0',
      '#f08bb4',
      '#7cc3ee',
      '#ffd447',
      '#b98be0',
      '#ffffff',
      '#9a6a44',
      '#8e9bb0',
      '#e7478f',
      '#3a3550',
    ],
  };
  const FURN = [
    ['sofa', 'Comfy sofa', 'loungeSofa', 380, 0.78, '#b98be0', SW, 'floor', 1],
    ['sofalong', 'Long sofa', 'loungeSofaLong', 520, 0.78, '#b98be0', SW, 'floor', 1],
    ['sofacorner', 'Corner sofa', 'loungeSofaCorner', 560, 0.78, '#7cc3ee', SW, 'floor', 1],
    ['ottoman', 'Ottoman', 'loungeSofaOttoman', 120, 0.4, '#f08bb4', SW, 'floor', 1],
    ['armchair', 'Sunny armchair', 'loungeDesignChair', 220, 0.75, '#ffd447', SW, 'floor', 1],
    ['loungechair', 'Lounge chair', 'loungeChair', 240, 0.75, '#f08bb4', SW, 'floor', 1],
    ['relax', 'Relax chair', 'loungeChairRelax', 260, 0.75, '#7cd35a', SW, 'floor', 1],
    ['designsofa', 'Round sofa', 'loungeDesignSofa', 480, 0.78, '#f08bb4', SW, 'floor', 1],
    ['bed', 'Big cozy bed', 'bedDouble', 520, 0.6, '#b98be0', SW, 'floor', 1],
    ['bedsingle', 'Little bed', 'bedSingle', 320, 0.6, '#f08bb4', SW, 'floor', 1],
    ['bunk', 'Bunk bed', 'bedBunk', 600, 1.5, '#7cc3ee', SW, 'floor'],
    ['shelf', 'Bookshelf', 'bookcaseOpen', 260, 1.5, null, null, 'floor'],
    ['shelflow', 'Low shelf', 'bookcaseOpenLow', 180, 0.8, null, null, 'floor'],
    ['cabinet', 'Cupboard', 'bookcaseClosedDoors', 300, 1.5, null, null, 'floor'],
    ['floorlamp', 'Floor lamp', 'lampRoundFloor', 140, 1.35, null, null, 'floor'],
    ['sqlamp', 'Square floor lamp', 'lampSquareFloor', 150, 1.35, null, null, 'floor'],
    ['tablelamp', 'Table lamp', 'lampRoundTable', 90, 0.4, null, null, 'top'],
    ['plant', 'Leafy plant', 'pottedPlant', 90, 0.8, null, null, 'floor'],
    ['plantsmall', 'Little plant', 'plantSmall1', 50, 0.3, null, null, 'top'],
    ['plantsmall2', 'Cactus pot', 'plantSmall2', 50, 0.3, null, null, 'top'],
    ['tv', 'Retro TV', 'televisionVintage', 300, 0.5, null, null, 'top'],
    ['tvcab', 'TV stand', 'cabinetTelevision', 200, 0.48, null, null, 'floor'],
    ['radio', 'Radio', 'radio', 120, 0.25, null, null, 'top'],
    ['speaker', 'Speaker', 'speaker', 160, 0.7, null, null, 'floor'],
    ['ruground', 'Round rug', 'rugRound', 120, 0, '#f7c6dc', SW, 'rug'],
    ['rugsq', 'Square rug', 'rugRectangle', 140, 0, '#7cc3ee', SW, 'rug'],
    ['rugrounded', 'Soft rug', 'rugRounded', 130, 0, '#ffd447', SW, 'rug'],
    ['coffee', 'Coffee table', 'tableCoffee', 160, 0.38, null, null, 'floor'],
    ['coffeeglass', 'Glass table', 'tableCoffeeGlass', 220, 0.38, null, null, 'floor'],
    ['tableround', 'Round table', 'tableRound', 160, 0.7, null, null, 'floor'],
    ['tablecloth', 'Picnic table', 'tableCloth', 200, 0.7, '#f08bb4', SW, 'floor'],
    ['chair', 'Cushion chair', 'chairCushion', 150, 0.9, '#f08bb4', SW, 'floor', 1],
    ['chairround', 'Round chair', 'chairRounded', 140, 0.9, null, null, 'floor', 1],
    ['side', 'Side table', 'sideTable', 110, 0.45, null, null, 'floor'],
    ['sidedrawers', 'Drawers', 'sideTableDrawers', 140, 0.45, null, null, 'floor'],
    ['desk', 'Desk', 'desk', 260, 0.7, null, null, 'floor'],
    ['laptop', 'Laptop', 'laptop', 300, 0.12, null, null, 'top'],
    ['coatrack', 'Coat stand', 'coatRackStanding', 120, 1.6, null, null, 'floor'],
    ['fan', 'Ceiling fan', 'ceilingFan', 200, 0.3, null, null, 'ceiling'],
    ['fridge', 'Fridge', 'kitchenFridge', 340, 1.5, null, null, 'floor'],
    ['stove', 'Stove', 'kitchenStove', 320, 0.9, null, null, 'floor'],
    ['kitchen', 'Kitchen counter', 'kitchenCabinet', 200, 0.9, null, null, 'floor'],
    ['sink', 'Kitchen sink', 'kitchenSink', 240, 0.9, null, null, 'floor'],
    ['bath', 'Bathtub', 'bathtub', 420, 0.55, null, null, 'floor'],
    ['washer', 'Washing machine', 'washer', 280, 0.9, null, null, 'floor'],
    ['catbed', 'Lavi bed', '@catbed', 150, 0.25, '#f08bb4', SW, 'floor'],
    ['scratch', 'Scratching post', '@scratch', 200, 0.9, '#f08bb4', SW, 'floor'],
    ['cattower', 'Cat tower', '@cattower', 420, 1.4, '#b98be0', SW, 'floor'],
    ['fishtank', 'Fish tank', '@tank', 350, 0.9, null, null, 'floor'],
    ['jar', 'Firefly jar', '@jar', 0, 0.3, null, null, 'top'],
    ['kitefurn', 'Kite on the wall', '@kite', 0, 0.9, null, null, 'wall'],
    // outside: paths, fences and garden furniture (placed on the island, kind 'out'; F[9] = island stars needed)
    ['pstone', 'Stone path', '@o:pstone', 10, 0.05, null, null, 'out', 0, 1],
    ['pwood', 'Wood path', '@o:pwood', 10, 0.05, null, null, 'out', 0, 1],
    ['pbrick', 'Brick path', '@o:pbrick', 20, 0.05, null, null, 'out', 0, 2],
    ['pflower', 'Flower path', '@o:pflower', 30, 0.05, null, null, 'out', 0, 3],
    ['fwhite', 'White fence', '@o:fwhite', 20, 0.55, null, null, 'out', 0, 1],
    ['fwoodo', 'Log fence', '@o:fwoodo', 20, 0.55, null, null, 'out', 0, 1],
    ['hedge', 'Hedge', '@o:hedge', 30, 0.7, null, null, 'out', 0, 2],
    ['obench', 'Garden bench', '@o:obench', 120, 0.75, null, null, 'out', 1, 1],
    ['glight', 'Garden light', '@o:glight', 60, 1.2, null, null, 'out', 0, 1],
    ['fbed', 'Flower bed', '@o:fbed', 80, 0.35, '#e7478f', SW, 'out', 0, 1],
    ['blanket', 'Picnic blanket', '@o:blanket', 80, 0.05, '#e7478f', SW, 'out', 0, 1],
    ['ptable', 'Picnic table', '@o:ptable', 200, 0.7, null, null, 'out', 1, 2],
    ['planter', 'Planter box', '@o:planter', 70, 0.45, null, null, 'out', 0, 2],
    ['swing', 'Garden swing', '@o:swing', 260, 1.8, '#f08bb4', SW, 'out', 1, 2],
    ['arch', 'Flower arch', '@o:arch', 220, 2.1, null, null, 'out', 0, 3],
    ['birdbath', 'Bird bath', '@o:birdbath', 160, 0.8, null, null, 'out', 0, 3],
    ['hammock', 'Hammock', '@o:hammock', 300, 1.4, '#7cc3ee', SW, 'out', 1, 3],
    ['lantern', 'String lights', '@o:lantern', 180, 2.0, null, null, 'out', 0, 4],
    ['opond', 'Little pond', '@o:opond', 400, 0.1, null, null, 'out', 0, 4],
    ['umbrella', 'Garden parasol', '@o:umbrella', 200, 2.0, '#e7478f', SW, 'out', 0, 4],
    ['statue', 'Paw fountain', '@o:statue', 600, 1.1, null, null, 'out', 0, 5],
  ];
  const WALLS = [
    ['wpink', 'Pink stripes', '#fbe3ee', '#f5cfe0', 0],
    ['wmint', 'Mint stripes', '#e3f7ee', '#cdeedd', 150],
    ['wsky', 'Sky dots', '#e3f1fb', '#cfe4f5', 150],
    ['wlav', 'Lavender', '#efe3fb', '#e0cff5', 150],
    ['wsun', 'Sunny', '#fff3cf', '#ffe6a8', 150],
    ['wcream', 'Cream plain', '#fbf5ea', '#fbf5ea', 120],
    ['wpeach', 'Peach plain', '#ffe4d2', '#ffe4d2', 120],
    ['wsage', 'Sage stripes', '#e4eedc', '#d3e2c8', 150],
    ['wrose', 'Rose dots', '#fde1e6', '#f7c9d2', 150],
    ['wnight', 'Night sky', '#3b3f72', '#343866', 200],
    ['wlemon', 'Lemon dots', '#fff8d6', '#fdeeb0', 150],
    ['wwhite', 'White plain', '#ffffff', '#ffffff', 100],
    ['wberry', 'Berry stripes', '#f6d2e6', '#e9b2d0', 150],
    ['wlog', 'Cabin logs', '#d9a36a', '#c8915c', 120],
    ['wsea', 'Sea plain', '#d7f0f2', '#d7f0f2', 120],
  ];
  const FLOORS = [
    ['fwood', 'Warm wood', '#d4a274', '#c99566', 0],
    ['fpale', 'Pale wood', '#ecd2b0', '#e2c39c', 150],
    ['fpink', 'Pink tiles', '#f7d3e3', '#f0bfd3', 160],
    ['fmint', 'Mint tiles', '#d8f1e4', '#c3e8d4', 160],
    ['fdark', 'Dark wood', '#9a6a44', '#8a5a3a', 150],
    ['fhoney', 'Honey wood', '#e0a95e', '#d49a50', 150],
    ['fgrey', 'Grey wood', '#c9c3bc', '#bbb4ac', 150],
    ['flav', 'Lilac tiles', '#e6dcf7', '#d6c8f0', 160],
    ['fsun', 'Sunny tiles', '#fff0c2', '#ffe39a', 160],
    ['fwhite', 'White wood', '#f5efe6', '#ebe3d6', 150],
  ];
  // new things to do every day: dig up fossils, find a message bottle, wish on shooting stars
  const FOSSILS = [
    ['ammo', 'Spiral fossil', 180, 0xd8c39a],
    ['trilo', 'Trilobite', 220, 0xb9a27a],
    ['fern', 'Fern fossil', 150, 0x9fb07a],
    ['tooth', 'Big tooth', 260, 0xf0e6cf],
    ['egg', 'Dino egg', 300, 0xc9e0b0],
    ['amber', 'Amber drop', 350, 0xf2a531],
    ['skull', 'Tiny skull', 280, 0xe9dfc8],
    ['foot', 'Footprint stone', 200, 0xa8a094],
    ['claw', 'Old claw', 240, 0xd9cdb4],
    ['wing', 'Dragonfly stone', 320, 0x9ab0b8],
  ];
  const NOTES = [
    'Whoever finds this: have the best day!',
    'I hid a little treasure for you. Look after it.',
    'The stars are brighter on this island.',
    'A cat once told me the secret of naps.',
    'Plant a flower, make a friend.',
    'This bottle sailed a long way to say hi.',
    'Someone out there is smiling at the sea too.',
    'Remember to drink water and pet your cat.',
    'Dance in the kitchen. Nobody is watching.',
    'Best island ever. No contest.',
    'A tiny gift for a cozy home.',
    'Sunsets are free. Go watch one.',
  ];
  const BOTTLE_GIFTS = [
    'plantsmall2',
    'radio',
    'tablelamp',
    'ruground',
    'catbed',
    'plantsmall',
    'chairround',
    'side',
    'rugrounded',
    'speaker',
  ];
  const STARBIT = ['starbit', 'Star piece', 150, 0xffe27a];
  const UNLOCKS = [
    // id, name, price, what it does
    ['fireflies', 'Fireflies', 400, 'Fireflies glow over the river and pond at night. Catch them for a jar.'],
    ['kite', 'Kite', 300, 'Fly a kite on the lookout hill. Lavi watches it.'],
    ['pear', 'Pear trees', 250, 'Three pear trees grow in the orchard.'],
    ['peach', 'Peach trees', 300, 'Three peach trees grow in the orchard.'],
    ['cherry', 'Cherry trees', 350, 'Three cherry trees grow in the orchard.'],
    ['orange', 'Orange trees', 400, 'Three orange trees grow by the beach.'],
    ['net', 'Golden net', 500, 'Bugs and butterflies are easier to catch.'],
    ['rod', 'Golden rod', 600, 'Rare fish bite more often.'],
    [
      'room2',
      'Bedroom',
      600,
      'A second room joins the house, through a door on the right. It comes with a little bed.',
    ], // bigger house
  ];
  /* building together: wood + stone, projects built one stage a day, island stars */
  const MATS = [
    ['wood', 'Wood', 0x9a6a44],
    ['stone', 'Stone', 0xb9b3a8],
  ];
  // id, name, what it is, needs (project done first), stages [wood, stone, label]
  const PROJ = [
    [
      'treehouse',
      'Treehouse',
      'A treehouse in the big oak west of the river, with a little room up top.',
      null,
      [
        [10, 0, 'Platform'],
        [12, 4, 'Walls'],
        [8, 6, 'Roof and ladder'],
      ],
    ],
    ['slide', 'Treehouse slide', 'Whoosh down from the treehouse.', 'treehouse', [[6, 4, 'Slide']]],
    [
      'bridge',
      'Rope bridge',
      'A rope bridge from the treehouse to a lookout in the next tree.',
      'treehouse',
      [
        [8, 0, 'Lookout'],
        [10, 2, 'Rope bridge'],
      ],
    ],
    [
      'gazebo',
      'Gazebo',
      'A pretty gazebo in the flower meadow with seats and lights.',
      null,
      [
        [8, 6, 'Floor and posts'],
        [8, 4, 'Roof'],
      ],
    ],
    [
      'lighthouse',
      'Lighthouse',
      'A striped lighthouse on the east beach. Its light sweeps the sea at night.',
      null,
      [
        [4, 12, 'Tower'],
        [6, 8, 'Top room'],
        [4, 6, 'The light'],
      ],
    ],
    [
      'greenhouse',
      'Greenhouse',
      'A glass greenhouse by the garden. A new flower grows in it every day.',
      null,
      [
        [8, 6, 'Frame'],
        [6, 4, 'Glass and pots'],
      ],
    ],
    /* Sunset Isle buildings + the windmill at home */
    [
      'hut',
      'Beach hut',
      'A cosy beach hut on Sunset Isle with a hammock on the porch.',
      null,
      [
        [10, 2, 'Floor and posts'],
        [8, 4, 'Walls'],
        [6, 2, 'Leafy roof'],
      ],
    ],
    [
      'juice',
      'Juice bar',
      'A little tiki juice bar by the Sunset Isle dock. Sit on a stool and have a juice.',
      null,
      [
        [8, 2, 'Counter'],
        [6, 4, 'Roof and stools'],
      ],
    ],
    [
      'steps',
      'Hill steps',
      'Stone steps up the big hill on Sunset Isle, to the spring at the top.',
      null,
      [[2, 10, 'Stone steps']],
    ],
    [
      'lookout',
      'Hilltop lookout',
      'A lookout on top of the Sunset Isle hill. See both islands from up there.',
      'steps',
      [
        [8, 4, 'Deck'],
        [6, 2, 'Roof and telescope'],
      ],
    ],
    [
      'windmill',
      'Windmill',
      'A windmill on the grass by the orchard. Its sails turn in the breeze.',
      null,
      [
        [6, 10, 'Tower'],
        [8, 2, 'Sails'],
      ],
    ],
  ];
  function projOf(st, id) {
    const P = (st.proj || {})[id] || { s: 0, w: 0, t: 0, by: {}, d: '' };
    const D = byId(PROJ, id);
    return Object.assign({ done: !!D && P.s >= D[4].length }, P);
  }
  // materials to find each day: driftwood on the beach and stone piles by the cliffs (fixed spots chosen by the date)
  function matsFor(day, nwood, nstone) {
    const r = seeded('mats' + day);
    const pick = (n, k) => {
      const pool = Array.from({ length: n }, (_, i) => i),
        out = [];
      for (let j = 0; j < k && pool.length; j++) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
      return out;
    };
    return { wood: pick(nwood, 5), stone: pick(nstone, 4) };
  }
  // island stars 1..5: from what is built outside, flowers growing, the house and the projects
  const STARS = [0, 20, 50, 100, 170];
  const STARPRIZE = { 2: [100, 'planter'], 3: [150, 'birdbath'], 4: [200, 'lantern'], 5: [300, 'statue'] }; // a gift for each new star
  function rating(st) {
    let p = 0;
    for (const o of st.out || []) {
      const F = byId(FURN, o.it);
      p += F && /^@o:p/.test(F[2]) ? 0.5 : F && /^@o:(fwhite|fwoodo|hedge)/.test(F[2]) ? 0.7 : 3;
    }
    p += Object.keys(st.plots || {}).length * 1.5;
    p += Math.min(40, (st.placed || []).length * 1.2);
    for (const D of PROJ) {
      const P = (st.proj || {})[D[0]];
      if (P) p += P.s * 8 + (P.s >= D[4].length ? 6 : 0);
    }
    p += Object.keys(st.unl || {}).length * 2;
    let n = 1;
    STARS.forEach((t, i) => {
      if (p >= t) n = i + 1;
    });
    return { n, p: Math.round(p), next: STARS[n] == null ? null : STARS[n] };
  }
  /* Lavi tricks: 3 lessons each, one lesson per trick a day. */
  const TRICKS = [
    ['sit', 'Sit pretty', '🐾'],
    ['spin', 'Spin', '🌀'],
    ['five', 'High five', '✋'],
    ['roll', 'Roll over', '🙃'],
    ['jump', 'Big jump', '⬆️'],
    ['zoom', 'Zoomies', '💨'],
  ];
  const TRICK_N = 3,
    ROOM2X = 6.7,
    RW2 = 6;
  function trickOf(st, id) {
    const e = (st.tricks || {})[id];
    return { n: id === 'sit' ? TRICK_N : e ? e.n : 0, d: e ? e.d : [] };
  }
  // Prices: an evening of fishing buys a sofa.
  const r10 = n => Math.max(10, Math.round(n / 20) * 10);
  FURN.forEach(f => {
    if (f[3]) f[3] = r10(f[3]);
  });
  UNLOCKS.forEach(u => (u[2] = r10(u[2])));
  WALLS.forEach(w => {
    if (w[4]) w[4] = r10(w[4]);
  });
  FLOORS.forEach(w => {
    if (w[4]) w[4] = r10(w[4]);
  });
  FISH.forEach(f => (f[6] = Math.max(3, Math.round(f[6] / 5))));
  BUGS.forEach(b => (b[4] = Math.max(3, Math.round(b[4] / 5))));
  SHELLS.forEach(x => (x[2] = Math.max(2, Math.round(x[2] / 5))));
  FOSSILS.forEach(x => (x[2] = Math.max(5, Math.round(x[2] / 10))));
  STARBIT[2] = 30;
  FRUIT.forEach(x => (x[2] = 2));
  const DAYCAP = 1e9; // no daily limit: island tokens are only spent on the island
  const SEED_PRICE = 10; // a bag of 3 seeds
  const BAGMAX = 40;
  const ORCH_FRUIT = [
    'apple',
    'apple',
    'apple',
    'pear',
    'pear',
    'pear',
    'peach',
    'peach',
    'peach',
    'cherry',
    'cherry',
    'cherry',
    'orange',
    'orange',
    'orange',
  ];

  const byId = (list, id) => list.find(x => x[0] === id);
  // time of day bucket from a local hour
  const tod = h => (h >= 5 && h < 11 ? 'm' : h >= 11 && h < 17 ? 'd' : h >= 17 && h < 21 ? 'e' : 'n');
  const dayKey = d => {
    d = d || new Date();
    return (
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    );
  };
  function seeded(str) {
    let h = 2166136261;
    for (const c of String(str)) {
      h ^= c.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    let s = h >>> 0 || 1;
    return () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return ((s >>> 0) % 1e9) / 1e9;
    };
  }
  function fishHere(where, date) {
    const h = date.getHours(),
      m = date.getMonth() + 1,
      t = tod(h);
    return FISH.filter(
      f =>
        (f[2] === where || (where === 'pier' && f[2] === 'sea')) &&
        f[3].includes(t) &&
        (!f[4].length || f[4].includes(m)),
    );
  }
  function rollFish(where, date, r, golden) {
    // weighted: cheap fish are common
    const L = fishHere(where, date);
    if (!L.length) return null;
    const w = L.map(f => 1 / Math.pow(f[6], golden ? 0.55 : 0.8));
    let a = r() * w.reduce((x, y) => x + y, 0);
    for (let i = 0; i < L.length; i++) {
      a -= w[i];
      if (a <= 0) {
        const f = L[i];
        return { id: f[0], size: Math.round(f[5][0] + r() * (f[5][1] - f[5][0])) };
      }
    }
    const f = L[L.length - 1];
    return { id: f[0], size: f[5][0] };
  }
  function bugsNow(date, st) {
    const t = tod(date.getHours());
    return BUGS.filter(b => b[3].includes(t) && (b[0] !== 'firefly' || (st && st.unl && st.unl.fireflies)));
  }
  // three small tasks a day, the same for everyone that day
  const S2DAY = '2026-12-14'; // Sunset tasks join the daily pool from this day (set to the ship day)
  const TASKS = [
    ['dig', 'Dig up {n} things', [1, 2], 35],
    ['fish', 'Catch {n} fish', [2, 3, 4], 30],
    ['fruit', 'Pick {n} fruit', [3, 6], 15],
    ['shell', 'Find {n} shells', [2, 3], 25],
    ['water', 'Water {n} flowers', [3, 5], 15],
    ['bug', 'Catch {n} bugs', [1, 2, 3], 40],
    ['pet', 'Pet Lavi', [1], 60],
    ['sell', 'Sell {n} things', [5, 8], 10],
    ['brush', 'Brush Lavi', [1], 70],
    ['plant', 'Plant {n} seeds', [2, 3], 25],
    ['yarn', 'Play yarn with Lavi', [1], 60],
    ['sail', 'Sail to Sunset Isle', [1], 60, S2DAY],
    ['gem', 'Find {n} crystals in the cave', [1, 2], 70, S2DAY],
  ];
  function tasksFor(day) {
    const r = seeded('tasks' + day);
    const pool = TASKS.filter(t => !t[4] || day >= t[4]);
    const out = [];
    while (out.length < 3) {
      const t = pool.splice(Math.floor(r() * pool.length), 1)[0];
      const n = t[2][Math.floor(r() * t[2].length)];
      out.push({
        k: t[0],
        n,
        txt: n === 1 && t[1].includes('{n}') ? t[1].replace('{n} ', 'a ').replace(/s$/, '') : t[1].replace('{n}', n),
        pay: 15 + Math.round((t[3] * n) / 10) * 5,
      });
    }
    return out;
  }
  // beach shells: 6 a day at fixed spots chosen by the date
  const HSH = SHELLS.filter(x => !x[4] && x[0] !== 'pearl'),
    SSH = SHELLS.filter(x => x[4]);
  function shellsFor2(day, spots) {
    const r = seeded('sshells' + day);
    const pool = spots.map((_, i) => i);
    const out = [];
    for (let k = 0; k < 6 && pool.length; k++) {
      const i = pool.splice(Math.floor(r() * pool.length), 1)[0];
      const x = r();
      const id =
        x < 0.04 ? 'pearl' : x < 0.62 ? SSH[Math.floor(r() * SSH.length)][0] : HSH[Math.floor(r() * HSH.length)][0];
      out.push({ i, id });
    }
    return out;
  } // Sunset Isle beaches
  function gemsFor(day, n) {
    const r = seeded('gems' + day);
    const out = [];
    for (let i = 0; i < n; i++) {
      const x = r();
      out.push(x < 0.08 ? 'opal' : x < 0.2 ? 'moon' : GEMS[Math.floor(r() * 5)][0]);
    }
    return out;
  }
  function chestFor(day) {
    const r = seeded('chest' + day);
    return { n: 40 + 5 * Math.floor(r() * 9) };
  }
  function shellsFor(day, spots) {
    const r = seeded('shells' + day);
    const pool = spots.map((_, i) => i);
    const out = [];
    for (let k = 0; k < 6 && pool.length; k++) {
      const i = pool.splice(Math.floor(r() * pool.length), 1)[0];
      const x = r();
      const id = x < 0.02 ? 'pearl' : HSH[Math.floor(r() * HSH.length)][0];
      out.push({ i, id });
    }
    return out;
  }
  // dig spots: 4 a day out of the spots the game passes in; each is a fossil or a little pouch of tokens
  function digsFor(day, spots) {
    const r = seeded('dig' + day);
    const pool = spots.map((_, i) => i);
    const out = [];
    for (let k = 0; k < 4 && pool.length; k++) {
      const i = pool.splice(Math.floor(r() * pool.length), 1)[0];
      const x = r();
      out.push({
        i,
        id: x < 0.72 ? FOSSILS[Math.floor(r() * FOSSILS.length)][0] : 'pouch',
        n: 15 + Math.floor(r() * 4) * 5,
      });
    }
    return out;
  }
  // one message bottle a day washes up
  function bottleFor(day, nspots) {
    const r = seeded('bottle' + day);
    return {
      i: Math.floor(r() * Math.max(1, nspots)),
      note: NOTES[Math.floor(r() * NOTES.length)],
      gift: BOTTLE_GIFTS[Math.floor(r() * BOTTLE_GIFTS.length)],
    };
  }
  // a wish on a shooting star last night = star pieces on the beach today (up to 3)
  function prevDay(day) {
    const d = new Date(day + 'T12:00:00');
    d.setDate(d.getDate() - 1);
    return dayKey(d);
  }
  function starsFor(st, day, nspots) {
    const n = Math.min(3, (st.wish && st.wish[prevDay(day)]) || 0);
    const r = seeded('stars' + day);
    const out = [];
    const pool = Array.from({ length: nspots }, (_, i) => i);
    for (let k = 0; k < n && pool.length; k++) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    return out;
  }
  // Lavi's gift of the day
  const GIFTS = [
    ['feather', 'Blue feather'],
    ['leaf', 'Shiny leaf'],
    ['button', 'Lost button'],
    ['ribbon', 'Pink ribbon'],
    ['pebble', 'Heart pebble'],
    ['bell', 'Little bell'],
    ['yarnbit', 'Yarn scrap'],
    ['seashell', 'Tiny shell'],
    ['flowerp', 'Pressed flower'],
    ['acorn', 'Acorn'],
    ['marble', 'Glass marble'],
    ['sock', 'Odd sock'],
  ];
  function giftFor(day) {
    const r = seeded('gift' + day);
    return GIFTS[Math.floor(r() * GIFTS.length)];
  }

  /* playability: weekly goals, events, first day, visitors, island story */
  function weekKey(day) {
    const d = new Date(day + 'T12:00:00');
    const w = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - w);
    return dayKey(d);
  }
  const WGOALS = [
    ['fish', 'Catch {n} fish', [8, 12]],
    ['bug', 'Catch {n} bugs', [6, 10]],
    ['fruit', 'Pick {n} fruit', [12, 20]],
    ['shell', 'Find {n} shells', [8, 12]],
    ['fossil', 'Dig up {n} fossils', [3, 5]],
    ['flower', 'Grow and pick {n} flowers', [3, 5]],
    ['sold', 'Sell {n} things', [20, 30]],
    ['newkind', 'Find {n} new kinds for the book', [2, 3]],
    ['picnic', 'Have {n} picnics', [2, 3]],
    ['visitor', 'Help {n} visitors', [2, 3]],
    ['race', 'Have {n} fishing races', [2]],
    ['seek', 'Find Lavi {n} times in hide and seek', [2, 3]],
  ];
  function goalsFor(wk) {
    const r = seeded('wgoal' + wk);
    const pool = WGOALS.slice();
    const out = [];
    while (out.length < 3) {
      const g = pool.splice(Math.floor(r() * pool.length), 1)[0];
      const n = g[2][Math.floor(r() * g[2].length)];
      out.push({ k: g[0], n, txt: g[1].replace('{n}', n), pay: 90 + out.length * 30 });
    }
    return out;
  }
  function wgProg(st, day, k, n) {
    const wk = weekKey(day);
    const W = ((st.wk = st.wk || {})[wk] = (st.wk || {})[wk] || { p: [0, 0, 0], c: [0, 0, 0] });
    goalsFor(wk).forEach((g, i) => {
      if (g.k === k) W.p[i] = Math.min(g.n, W.p[i] + (n || 1));
    });
  }
  // a little event on two days a week: bug day (most bugs wins) on Wednesday, fishing contest (biggest fish wins) on Saturday
  function eventFor(day) {
    const w = new Date(day + 'T12:00:00').getDay();
    return w === 3
      ? { k: 'bug', name: 'Bug Day', txt: 'Catch the most bugs today', icon: '🦋' }
      : w === 6
        ? { k: 'fish', name: 'Fishing Contest', txt: 'Catch the biggest fish today', icon: '🎣' }
        : null;
  }
  function nextEvent(day) {
    for (let i = 1; i <= 7; i++) {
      const d = new Date(day + 'T12:00:00');
      d.setDate(d.getDate() + i);
      const k = dayKey(d),
        e = eventFor(k);
      if (e) return Object.assign({ day: k, inDays: i }, e);
    }
    return null;
  }
  // the first day with Lavi: five little things, then a welcome gift
  const TUT = [
    ['fish', 'Catch a fish', '🎣'],
    ['bug', 'Catch a bug with the net', '🦋'],
    ['fruit', 'Shake a tree for fruit', '🍎'],
    ['shell', 'Find a shell on the beach', '🐚'],
    ['sold', 'Sell something at the Lavi Shop', '🪙'],
  ];
  const tutDone = (st, k) => ((st.stats || {})[k] || 0) > 0;
  // animal visitors: one a day, with a small wish
  const VISITORS = [
    ['bunny', 'Bo the bunny', 'fruit', 2, 'tableround'],
    ['fox', 'Pip the fox', 'fish', 1, 'floorlamp'],
    ['bear', 'Hazel the bear cub', 'fruit', 3, 'armchair'],
    ['duck', 'Dot the duck', 'bug', 1, 'plant'],
    ['hedgehog', 'Bram the hedgehog', 'shell', 2, 'radio'],
    ['bunny2', 'Mallow the bunny', 'flower', 1, 'rugrounded'],
    ['fox2', 'Rusty the fox', 'bug', 2, 'sqlamp'],
    ['bear2', 'Maple the bear cub', 'fish', 2, 'chairround'],
  ];
  function visitorFor(day) {
    const r = seeded('visit' + day);
    const v = VISITORS[Math.floor(r() * VISITORS.length)];
    return { id: v[0], name: v[1], t: v[2], n: v[3], gift: v[4], pay: 40 + v[3] * 20 };
  }
  // the island story: three milestones, each opens a new place
  const STORY = [
    ['museum', 'The island museum', 'Find 15 different kinds for our book', 15],
    ['cafe', 'Lavi Café', 'Sell 40 things', 40],
    ['show', 'The flower show', 'Grow and pick 6 flowers', 6],
  ];
  function bookKinds(st) {
    let n = 0;
    for (const k of ['fish', 'bug', 'shell', 'fossil', 'flower']) n += Object.keys((st.book || {})[k] || {}).length;
    return n;
  }
  function storyProg(st, id) {
    const s = st.stats || {};
    return id === 'museum' ? bookKinds(st) : id === 'cafe' ? s.sold || 0 : id === 'show' ? s.flower || 0 : 0;
  }
  function fresh() {
    const P = (u, it, x, z, r, col) => ({
      u,
      it,
      x,
      z,
      r: r || 0,
      y: 0,
      col: col || (byId(FURN, it) || [])[5] || null,
      by: 'start',
    });
    return {
      v: 1,
      led: [],
      bag: [],
      store: [],
      placed: [
        P('d1', 'ruground', 0.4, 0.2),
        P('d2', 'sofa', 0.4, -2.0),
        P('d3', 'coffee', 0.4, -0.5),
        P('d4', 'floorlamp', -3.0, 0.7),
        P('d5', 'plant', 2.9, -2.3),
        P('d6', 'catbed', -2.3, 1.7),
        P('d7', 'tvcab', 2.3, -2.4),
        P('d8', 'shelflow', -3.0, -0.6, 1),
        Object.assign(P('d9', 'tv', 2.3, -2.4), { y: 0.504 }),
        P('d10', 'armchair', -1.7, -1.1, 3),
        P('d11', 'side', -1.1, -2.35),
        Object.assign(P('d12', 'tablelamp', -1.1, -2.35), { y: 0.4725 }),
        Object.assign(P('d13', 'plantsmall', -3.0, -0.6), { y: 0.84 }),
        P('d14', 'shelf', 3.0, -0.3, 1),
      ] /* a fuller first room */,
      book: { fish: {}, bug: {}, flower: {}, shell: {}, gift: {}, fossil: {} },
      dug: {},
      bottle: {},
      wish: {},
      stars: {},
      unl: {},
      seeds: {},
      plots: {},
      trees: {},
      shells: {},
      tasks: {},
      mail: [],
      lavi: { pet: {}, brush: {}, gift: {} },
      wall: 'wpink',
      floor: 'fwood',
      owned: { wpink: 1, fwood: 1 },
      log: [],
      ids: [],
      stats: {},
    };
  }
  function val(it) {
    if (it.t === 'star') return STARBIT[2];
    const L = { fish: FISH, bug: BUGS, shell: SHELLS, fruit: FRUIT, fossil: FOSSILS, gem: GEMS }[it.t];
    if (it.t === 'flower') return 3;
    const x = L && byId(L, it.id);
    return x ? x[it.t === 'fish' ? 6 : it.t === 'bug' ? 4 : 2] : 5;
  }
  function nameOf(it) {
    if (it.t === 'star') return STARBIT[1];
    const L = { fish: FISH, bug: BUGS, shell: SHELLS, fruit: FRUIT, flower: FLOWERS, fossil: FOSSILS, gem: GEMS }[it.t];
    const x = L && byId(L, it.id);
    return x
      ? it.t === 'flower'
        ? (it.col ? it.col[0].toUpperCase() + it.col.slice(1) + ' ' : '') + x[1].toLowerCase()
        : x[1]
      : it.id;
  }
  const bump = (st, k, n) => {
    st.stats[k] = (st.stats[k] || 0) + (n || 1);
  };
  // tasks are the same for everyone that day; each person does their own
  const tk = (st, day, by) => {
    const D = (st.tasks[day] = st.tasks[day] || {});
    return (D[by] = D[by] || { p: [0, 0, 0], c: [0, 0, 0] });
  };
  function taskProg(st, day, k, n, by) {
    const T = tk(st, day, by);
    tasksFor(day).forEach((t, i) => {
      if (t.k === k) T.p[i] = Math.min(t.n, T.p[i] + (n || 1));
    });
  }
  // island tokens: one shared purse for the island. The ledger keeps who earned (+) and spent (-)
  // each person can earn up to DAYCAP a day; everyone starts with START tokens.
  function ledger(st, by, n, at, day) {
    if (!n) return 0;
    st.led.push([at || 0, by, n, day || '']);
    if (st.led.length > 3000) st.led.splice(0, st.led.length - 3000);
    return n;
  }
  function paidToday(st, by, day) {
    let t = 0;
    for (const l of st.led) if (l[1] === by && l[3] === day && l[2] > 0) t += l[2];
    return t;
  }
  function pay(st, by, n, at, day) {
    const room = Math.max(0, DAYCAP - paidToday(st, by, day));
    return ledger(st, by, Math.min(n, room), at, day);
  }
  function net(st, by, after) {
    let t = 0;
    for (const l of st.led) if (l[1] === by && (after == null || l[0] > after)) t += l[2];
    return t;
  }
  const START = 100;
  function tokens(st) {
    let t = START;
    for (const l of st.led) t += l[2];
    return t;
  } // unclamped
  function coinsLeft(st) {
    return Math.max(0, tokens(st));
  }
  // apply one change entry. Every entry: {id, by, at, day, k,...}. Returns false if it was not applied.
  function apply(st, op) {
    if (!op || !op.id || st.ids.includes(op.id)) return false;
    const day = op.day || dayKey(new Date(op.at || Date.now()));
    let ok = true;
    switch (op.k) {
      case 'catch': {
        // fish, bug, shell, fruit, flower into the shared basket + book
        const it = { u: op.u || op.id, t: op.t, id: op.it, size: op.size || 0, col: op.col || null, by: op.by };
        if (st.bag.length >= BAGMAX) {
          ok = false;
          break;
        }
        if (op.gh) {
          if (st.ghd === day || !projOf(st, 'greenhouse').done) {
            ok = false;
            break;
          }
          st.ghd = day;
        }
        if (op.t === 'fossil') {
          const D = (st.dug = st.dug || {});
          if ((D[day] || []).includes(op.di)) {
            ok = false;
            break;
          }
          (D[day] = D[day] || []).push(op.di);
          st.book.fossil = st.book.fossil || {};
        }
        if (op.t === 'gem') {
          const G2 = (st.gems = st.gems || {});
          if ((G2[day] || []).includes(op.gi)) {
            ok = false;
            break;
          }
          (G2[day] = G2[day] || []).push(op.gi);
          st.book.gem = st.book.gem || {};
        }
        if (op.t === 'star') {
          const S2 = (st.stars = st.stars || {});
          if ((S2[day] || []).includes(op.si)) {
            ok = false;
            break;
          }
          (S2[day] = S2[day] || []).push(op.si);
        }
        st.bag.push(it);
        bump(st, op.t);
        const bk = op.t === 'fruit' ? null : st.book[op.t];
        const key = op.t === 'flower' ? op.it + ':' + (op.col || '') : op.it;
        if (bk) {
          const e = bk[key];
          if (!e) {
            bk[key] = { by: op.by, at: op.at, size: op.size || 0, n: 1 };
            wgProg(st, day, 'newkind', 1);
          } else {
            e.n = (e.n || 1) + 1;
            if ((op.size || 0) > (e.size || 0)) {
              e.size = op.size;
              e.best = op.by;
            }
          }
        }
        if (op.t === 'shell' && op.si != null && op.t !== 'star') (st.shells[day] = st.shells[day] || []).push(op.si);
        if (op.t === 'fruit' && op.tree != null) st.trees[op.tree] = day;
        taskProg(st, day, op.t === 'flower' ? 'pick' : op.t === 'fossil' ? 'dig' : op.t, 1, op.by);
        wgProg(st, day, op.t, 1);
        {
          const ev = eventFor(day);
          if (ev && ev.k === op.t) {
            const E2 = ((st.ev = st.ev || {})[day] = (st.ev || {})[day] || {});
            E2[op.by] = ev.k === 'fish' ? Math.max(E2[op.by] || 0, op.size || 0) : (E2[op.by] || 0) + 1;
          }
        }
        break;
      }
      case 'sell': {
        let n = 0,
          c = 0;
        for (const u of op.us || []) {
          const i = st.bag.findIndex(x => x.u === u);
          if (i >= 0) {
            n += val(st.bag[i]);
            c++;
            st.bag.splice(i, 1);
          }
        }
        op.paid = pay(st, op.by, n, op.at, day);
        bump(st, 'earned', op.paid);
        taskProg(st, day, 'sell', c, op.by);
        bump(st, 'sold', c);
        wgProg(st, day, 'sold', c);
        if (!c) ok = false;
        break;
      }
      case 'buy': {
        const F = byId(FURN, op.it);
        const pr = F ? F[3] : 0;
        if (!F || (F[9] && rating(st).n < F[9])) {
          ok = false;
          break;
        }
        ledger(st, op.by, -pr, op.at, day);
        st.store.push({ u: op.u || op.id, it: op.it, col: op.col || F[5] || null, by: op.by });
        break;
      }
      case 'free': {
        st.store.push({ u: op.u || op.id, it: op.it, col: op.col || null, by: op.by });
        break;
      } // gifts and jars
      case 'place': {
        let p = st.placed.find(x => x.u === op.u);
        if (!p) {
          const i = st.store.findIndex(x => x.u === op.u);
          if (i < 0) {
            ok = false;
            break;
          }
          p = st.store.splice(i, 1)[0];
          st.placed.push(p);
        }
        Object.assign(p, { x: +op.x || 0, z: +op.z || 0, r: (op.r | 0) & 3, y: +op.y || 0, by2: op.by });
        if (op.a != null) p.a = (op.a | 0) & 7;
        else delete p.a;
        break;
      }
      case 'oplace': {
        st.out = st.out || [];
        const F0 = byId(FURN, (st.out.find(x => x.u === op.u) || st.store.find(x => x.u === op.u) || {}).it);
        if (!F0 || F0[7] !== 'out') {
          ok = false;
          break;
        }
        let p = st.out.find(x => x.u === op.u);
        if (!p) {
          const i = st.store.findIndex(x => x.u === op.u);
          p = st.store.splice(i, 1)[0];
          st.out.push(p);
        }
        Object.assign(p, { x: +op.x || 0, z: +op.z || 0, r: (op.r | 0) & 3, y: +op.y || 0, by2: op.by });
        if (op.a != null) p.a = (op.a | 0) & 7;
        else delete p.a;
        break;
      }
      case 'oputaway': {
        st.out = st.out || [];
        const i = st.out.findIndex(x => x.u === op.u);
        if (i < 0) {
          ok = false;
          break;
        }
        st.store.push(st.out.splice(i, 1)[0]);
        break;
      }
      case 'mat': {
        st.mats = st.mats || { wood: 0, stone: 0 };
        st.matd = st.matd || {};
        const D = (st.matd[day] = st.matd[day] || {});
        if (!byId(MATS, op.m) || D[op.key]) {
          ok = false;
          break;
        }
        D[op.key] = 1;
        st.mats[op.m] = (st.mats[op.m] || 0) + Math.max(1, Math.min(3, op.n | 0 || 1));
        for (const k of Object.keys(st.matd)) if (k < prevDay(day)) delete st.matd[k];
        break;
      }
      case 'build': {
        const D = byId(PROJ, op.p);
        st.proj = st.proj || {};
        st.mats = st.mats || { wood: 0, stone: 0 };
        const P = (st.proj[op.p] = st.proj[op.p] || { s: 0, w: 0, t: 0, by: {}, d: '' });
        if (!D || P.s >= D[4].length || (D[3] && !projOf(st, D[3]).done) || P.d === day) {
          ok = false;
          break;
        }
        const S = D[4][P.s];
        const w = Math.min(st.mats.wood, S[0] - P.w),
          t = Math.min(st.mats.stone, S[1] - P.t);
        if (w <= 0 && t <= 0) {
          ok = false;
          break;
        }
        st.mats.wood -= w;
        st.mats.stone -= t;
        P.w += w;
        P.t += t;
        P.by[op.by] = (P.by[op.by] || 0) + w + t;
        if (P.w >= S[0] && P.t >= S[1]) {
          P.s++;
          P.w = 0;
          P.t = 0;
          P.d = day;
        }
        break;
      } // one stage a day: it finishes building overnight
      case 'starprize': {
        const Z = STARPRIZE[op.n];
        st.starp = st.starp || {};
        if (!Z || st.starp[op.n] || rating(st).n < op.n) {
          ok = false;
          break;
        }
        st.starp[op.n] = 1;
        ledger(st, op.by, Z[0], op.at, day);
        st.store.push({ u: 'sp' + op.n, it: Z[1], col: (byId(FURN, Z[1]) || [])[5] || null, by: op.by });
        break;
      }
      case 'picnic': {
        wgProg(st, day, 'picnic', 1);
        st.pic = st.pic || {};
        const D = (st.pic[day] = st.pic[day] || {});
        if (D[op.by]) {
          ok = false;
          break;
        }
        const i = st.bag.findIndex(x => x.t === 'fruit');
        if (i < 0) {
          ok = false;
          break;
        }
        st.bag.splice(i, 1);
        D[op.by] = 1;
        pay(st, op.by, 15, op.at, day);
        for (const k of Object.keys(st.pic)) if (k < prevDay(day)) delete st.pic[k];
        break;
      }
      case 'putaway': {
        const i = st.placed.findIndex(x => x.u === op.u);
        if (i < 0) {
          ok = false;
          break;
        }
        st.store.push(st.placed.splice(i, 1)[0]);
        break;
      }
      case 'recolor': {
        const p = st.placed.find(x => x.u === op.u) || st.store.find(x => x.u === op.u);
        if (p) p.col = op.col;
        else ok = false;
        break;
      }
      case 'wall':
      case 'floor': {
        const L = op.k === 'wall' ? WALLS : FLOORS,
          W = byId(L, op.it);
        if (!W) {
          ok = false;
          break;
        }
        if (!st.owned[op.it]) {
          ledger(st, op.by, -W[4], op.at, day);
          st.owned[op.it] = 1;
        }
        st[op.k + (op.room === 2 ? '2' : op.room === 3 ? '3' : '')] = op.it;
        break;
      }
      case 'ext': {
        const L = EXT[op.part];
        if (!L || !L.includes(op.col)) {
          ok = false;
          break;
        }
        st.ext = st.ext || {};
        st.ext[op.part] = op.col;
        break;
      } // house outside colours, free
      case 'unlock': {
        const U = byId(UNLOCKS, op.it);
        if (!U || st.unl[op.it]) {
          ok = false;
          break;
        }
        ledger(st, op.by, -U[2], op.at, day);
        st.unl[op.it] = { by: op.by, at: op.at };
        if (op.it === 'room2')
          st.placed.push(
            { u: 'r2bed', it: 'bedsingle', x: ROOM2X + 1.6, z: -1.55, r: 0, y: 0, col: '#f08bb4', by: op.by },
            { u: 'r2side', it: 'side', x: ROOM2X + 0.55, z: -2.25, r: 0, y: 0, by: op.by },
            { u: 'r2lamp', it: 'tablelamp', x: ROOM2X + 0.55, z: -2.25, r: 0, y: 0.45 * 1.05, by: op.by },
            { u: 'r2plant', it: 'plant', x: ROOM2X + 2.6, z: -2.3, r: 0, y: 0, by: op.by },
            { u: 'r2draw', it: 'sidedrawers', x: ROOM2X - 1.5, z: -2.3, r: 0, y: 0, by: op.by },
            { u: 'r2rug', it: 'ruground', x: ROOM2X - 0.2, z: 0.3, r: 0, y: 0, by: op.by },
            { u: 'r2cat', it: 'catbed', x: ROOM2X + 2.3, z: 1.5, r: 0, y: 0, by: op.by },
          );
        /* the bedroom comes furnished */ break;
      }
      case 'trick': {
        if (!byId(TRICKS, op.a)) {
          ok = false;
          break;
        }
        const T = (st.tricks = st.tricks || {});
        const e = (T[op.a] = T[op.a] || { n: op.a === 'sit' ? TRICK_N : 0, d: [] });
        if (e.n >= TRICK_N) {
          bump(st, 'trick');
          break;
        }
        if (e.d.includes(day)) {
          ok = false;
          break;
        }
        e.d.push(day);
        e.n++;
        if (e.d.length > 4) e.d.shift();
        break;
      }
      case 'seeds': {
        const F = byId(FLOWERS, op.it);
        if (!F) {
          ok = false;
          break;
        }
        ledger(st, op.by, -SEED_PRICE, op.at, day);
        st.seeds[op.it] = (st.seeds[op.it] || 0) + 3;
        break;
      }
      case 'plant': {
        if (st.plots[op.p] || !(st.seeds[op.it] > 0)) {
          ok = false;
          break;
        }
        st.seeds[op.it]--;
        const F = byId(FLOWERS, op.it);
        st.plots[op.p] = { f: op.it, col: op.col || F[3][0], d: day, w: [], by: op.by };
        taskProg(st, day, 'plant', 1, op.by);
        break;
      }
      case 'grow': {
        if (st.plots[op.p]) {
          ok = false;
          break;
        }
        st.plots[op.p] = { f: op.it, col: op.col, d: day, w: [day], by: 'garden', mix: 1 };
        break;
      } // a new colour appears by itself
      case 'water': {
        const P = st.plots[op.p];
        if (!P || P.w.includes(day)) {
          ok = false;
          break;
        }
        P.w.push(day);
        if (P.w.length > 4) P.w.shift();
        taskProg(st, day, 'water', 1, op.by);
        break;
      }
      case 'unplant': {
        if (!st.plots[op.p]) {
          ok = false;
          break;
        }
        delete st.plots[op.p];
        break;
      }
      case 'task': {
        const T = tk(st, day, op.by);
        const t = tasksFor(day)[op.i];
        if (!t || T.c[op.i] || T.p[op.i] < t.n) {
          ok = false;
          break;
        }
        T.c[op.i] = 1;
        op.paid = pay(st, op.by, t.pay, op.at, day);
        bump(st, 'earned', op.paid);
        break;
      }
      case 'lavi': {
        const a = op.a;
        if (a === 'treat') {
          const i = st.bag.findIndex(x => x.u === op.u && x.t === 'fish');
          if (i < 0) {
            ok = false;
            break;
          }
          st.bag.splice(i, 1);
        }
        if (a === 'pet' || a === 'brush' || a === 'yarn' || a === 'treat') {
          const L = (st.lavi[a] = st.lavi[a] || {});
          L[day] = (L[day] || 0) + 1;
          taskProg(st, day, a, 1, op.by);
          bump(st, 'lavi_' + a);
        }
        break;
      }
      case 'gift': {
        if (st.lavi.gift[day]) {
          ok = false;
          break;
        }
        const g = giftFor(day);
        st.lavi.gift[day] = op.by;
        const e = st.book.gift[g[0]];
        if (!e) st.book.gift[g[0]] = { by: op.by, at: op.at, n: 1 };
        else e.n = (e.n || 1) + 1;
        break;
      }
      case 'mail': {
        // send something from the basket or storage to the other one
        let thing = null;
        const bi = st.bag.findIndex(x => x.u === op.u);
        if (bi >= 0) thing = Object.assign({ from: 'bag' }, st.bag.splice(bi, 1)[0]);
        else {
          const si = st.store.findIndex(x => x.u === op.u);
          if (si >= 0) thing = Object.assign({ from: 'store' }, st.store.splice(si, 1)[0]);
        }
        if (!thing && !op.note) {
          ok = false;
          break;
        }
        st.mail.push({
          u: op.id,
          from: op.by,
          to: op.to,
          thing,
          note: String(op.note || '').slice(0, 60),
          stamp: op.stamp || 'heart',
          at: op.at,
          open: 0,
        });
        if (st.mail.length > 60) st.mail.splice(0, st.mail.length - 60);
        break;
      }
      case 'open': {
        const m = st.mail.find(x => x.u === op.u);
        if (!m || m.open) {
          ok = false;
          break;
        }
        m.open = 1;
        if (m.thing) {
          const t = Object.assign({}, m.thing);
          const from = t.from;
          delete t.from;
          if (from === 'bag' && st.bag.length < BAGMAX) st.bag.push(t);
          else st.store.push(t);
        }
        break;
      }
      case 'pouch': {
        const D = (st.dug = st.dug || {});
        const d = digsFor(
          day,
          Array.from({ length: op.ns || 0 }, (_, i) => i),
        ).find(x => x.i === op.di && x.id === 'pouch');
        if (!d || (D[day] || []).includes(op.di)) {
          ok = false;
          break;
        }
        (D[day] = D[day] || []).push(op.di);
        op.paid = pay(st, op.by, d.n, op.at, day);
        bump(st, 'earned', op.paid);
        taskProg(st, day, 'dig', 1, op.by);
        break;
      }
      case 'bottle': {
        const B = (st.bottle = st.bottle || {});
        if (B[day]) {
          ok = false;
          break;
        }
        const b = bottleFor(day, 1);
        B[day] = op.by;
        st.store.push({ u: op.u || op.id, it: b.gift, col: (byId(FURN, b.gift) || [])[5] || null, by: op.by });
        (st.notes = st.notes || []).push({ day, by: op.by, note: b.note });
        if (st.notes.length > 60) st.notes.shift();
        break;
      }
      case 'wish': {
        const W2 = (st.wish = st.wish || {});
        W2[day] = (W2[day] || 0) + 1;
        break;
      }
      case 'wgoal': {
        const wk = weekKey(day),
          g = goalsFor(wk)[op.i];
        const W = (st.wk = st.wk || {})[wk];
        if (!g || !W || W.c[op.i] || W.p[op.i] < g.n) {
          ok = false;
          break;
        }
        W.c[op.i] = 1;
        ledger(st, op.by, g.pay, op.at, day);
        break;
      }
      case 'evprize': {
        const e = eventFor(op.d),
          E2 = (st.ev || {})[op.d];
        st.evc = st.evc || {};
        if (!e || !E2 || st.evc[op.d] || op.d >= day) {
          ok = false;
          break;
        }
        st.evc[op.d] = 1;
        const best = Math.max(...Object.values(E2));
        for (const [who, v] of Object.entries(E2)) ledger(st, who, v === best ? 200 : 60, op.at, day);
        break;
      }
      case 'tutdone': {
        if (st.tut || !TUT.every(t => tutDone(st, t[0]))) {
          ok = false;
          break;
        }
        st.tut = day;
        ledger(st, op.by, 100, op.at, day);
        st.store.push({ u: op.id + 'g', it: 'cattower', col: null, by: op.by });
        break;
      }
      case 'tutskip': {
        st.tut = st.tut || day;
        break;
      }
      case 'vgive': {
        const V = visitorFor(day);
        st.vis = st.vis || {};
        if (st.vis[day]) {
          ok = false;
          break;
        }
        const us = (op.us || []).filter(u => st.bag.some(x => x.u === u && x.t === V.t));
        if (us.length < V.n) {
          ok = false;
          break;
        }
        for (const u of us.slice(0, V.n))
          st.bag.splice(
            st.bag.findIndex(x => x.u === u),
            1,
          );
        st.vis[day] = op.by;
        ledger(st, op.by, V.pay, op.at, day);
        st.store.push({ u: op.id + 'v', it: V.gift, col: null, by: op.by });
        wgProg(st, day, 'visitor', 1);
        break;
      }
      case 'story': {
        const S3 = STORY.find(x => x[0] === op.s);
        st.story = st.story || {};
        if (!S3 || st.story[op.s] || storyProg(st, op.s) < S3[3]) {
          ok = false;
          break;
        }
        st.story[op.s] = day;
        ledger(st, op.by, 150, op.at, day);
        break;
      }
      case 'seek': {
        const D = ((st.seek = st.seek || {})[day] = (st.seek || {})[day] || {});
        D[op.by] = (D[op.by] || 0) + 1;
        if (D[op.by] <= 3) ledger(st, op.by, 30, op.at, day);
        wgProg(st, day, 'seek', 1);
        break;
      }
      case 'race': {
        const D = ((st.race = st.race || {})[day] = (st.race || {})[day] || 0);
        st.race[day] = D + 1;
        if (D < 3) {
          if (op.w) ledger(st, op.w, 50, op.at, day);
          for (const who of op.all || []) if (who !== op.w) ledger(st, who, 20, op.at, day);
        }
        wgProg(st, day, 'race', 1);
        break;
      }
      case 'tour': {
        const D = (st.tours = st.tours || {});
        if (!D[day] || (op.n || 0) > D[day]) {
          if (!D[day]) ledger(st, op.by, 20 + 10 * Math.max(0, Math.min(5, op.n || 0)), op.at, day);
          D[day] = op.n || 0;
        }
        st.best = Math.max(st.best || 0, op.n || 0);
        break;
      }
      case 'fshow': {
        const F = (st.fshow = st.fshow || {});
        const D = (F[day] = F[day] || {});
        const fl = st.bag.find(x => x.u === op.u && x.t === 'flower');
        if (D[op.by] || !fl) {
          ok = false;
          break;
        }
        const rb = /^(blue|black|green)$/.test(fl.col)
          ? 'blue'
          : /^(purple|orange|pink)$/.test(fl.col)
            ? 'red'
            : 'yellow';
        D[op.by] = { it: fl.id, col: fl.col, rb };
        ledger(st, op.by, rb === 'blue' ? 60 : rb === 'red' ? 40 : 25, op.at, day);
        break;
      } // flower show ribbon, the flower stays in the basket
      case 'chest': {
        const C = (st.chest = st.chest || {});
        if (C[day]) {
          ok = false;
          break;
        }
        C[day] = op.by;
        op.paid = ledger(st, op.by, chestFor(day).n, op.at, day);
        bump(st, 'earned', chestFor(day).n);
        break;
      } // the treasure chest in the waterfall cave, once a day
      case 'cocoa':
      case 'emote':
      case 'visit':
        break; // history only
      case 'sail':
        taskProg(st, day, 'sail', 1, op.by);
        break;
      case 'soak':
      case 'juice':
        break; // history only
      default:
        ok = false;
    }
    if (ok) {
      st.ids.push(op.id);
      if (st.ids.length > 400) st.ids.splice(0, st.ids.length - 400);
      st.log.push({ by: op.by, k: op.k, at: op.at, t: op.t || op.it || op.a || '', n: op.size || 0 });
      if (st.log.length > 200) st.log.splice(0, st.log.length - 200);
    }
    return ok;
  }
  function plotStage(P, day) {
    if (!P) return -1;
    const w = P.w.filter(d => d >= P.d).length;
    return P.mix ? 3 : Math.min(3, w);
  } // 0 seed, 1 sprout, 2 bud, 3 bloom
  function mixColour(a, b) {
    if (a === b) return null;
    return MIX[[a, b].sort().join('+')] || null;
  }
  let n0 = 0;
  const uid = by =>
    (by || 'x') + Date.now().toString(36) + (n0++).toString(36) + Math.floor(Math.random() * 1296).toString(36);
  const API = {
    GEMS,
    shellsFor2,
    gemsFor,
    chestFor,
    weekKey,
    goalsFor,
    eventFor,
    nextEvent,
    TUT,
    tutDone,
    VISITORS,
    visitorFor,
    STORY,
    storyProg,
    bookKinds,
    STARPRIZE,
    MATS,
    PROJ,
    projOf,
    matsFor,
    STARS,
    rating,
    PAINT,
    EXT,
    TRICKS,
    TRICK_N,
    ROOM2X,
    RW2,
    trickOf,
    FOSSILS,
    NOTES,
    BOTTLE_GIFTS,
    STARBIT,
    digsFor,
    bottleFor,
    starsFor,
    prevDay,
    START,
    tokens,
    DAYCAP,
    tk,
    net,
    coinsLeft,
    paidToday,
    FISH,
    BUGS,
    FLOWERS,
    FCOL,
    MIX,
    SHELLS,
    FRUIT,
    FURN,
    WALLS,
    FLOORS,
    UNLOCKS,
    GIFTS,
    SEED_PRICE,
    BAGMAX,
    ORCH_FRUIT,
    SW,
    byId,
    tod,
    dayKey,
    seeded,
    fishHere,
    rollFish,
    bugsNow,
    tasksFor,
    shellsFor,
    giftFor,
    fresh,
    apply,
    val,
    nameOf,
    plotStage,
    mixColour,
    uid,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.IslandRules = API;
})(typeof window !== 'undefined' ? window : globalThis);
