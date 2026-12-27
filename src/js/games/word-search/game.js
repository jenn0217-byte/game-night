/* WORD SEARCH (iPhone feel. Captured drags that never drop, one calm capsule per find, measured one-screen fit) */
/*
 * themes, grouped for the dropdown. Words 3-11 letters, no spaces. Every theme has plenty of
 * 8-letter-or-shorter words for Easy.
 */
const WS_GROUPS = [
  [
    'Food & drink',
    {
      food: [
        'Food',
        'TACOS SUSHI PASTA BURGER RAMEN WAFFLES BAGEL NACHOS CURRY DONUT BROWNIE NOODLES SALAD CHEESE PANCAKES',
      ],
      fastfood: [
        'Fast food chains',
        'WENDYS ARBYS SUBWAY CHIPOTLE TACOBELL KFC POPEYES SONIC DAIRYQUEEN CULVERS WHATABURGER CHICKFILA PANERA DOMINOS PIZZAHUT BURGERKING FIVEGUYS WINGSTOP SHAKESHACK ZAXBYS CANES DUNKIN STARBUCKS WAFFLEHOUSE HARDEES MCDONALDS INNOUT',
      ],
      breakfast: [
        'Breakfast',
        'BACON EGGS TOAST WAFFLE PANCAKE SYRUP COFFEE MUFFIN OATMEAL CEREAL BAGEL OMELET SAUSAGE HASHBROWN YOGURT GRITS',
      ],
      dessert: [
        'Desserts',
        'CAKE COOKIE BROWNIE CUPCAKE PIE SUNDAE FUDGE CHEESECAKE MACARON CHURRO TIRAMISU PUDDING CANNOLI SORBET TRUFFLE ECLAIR',
      ],
      candy: [
        'Candy',
        'GUMMY LOLLIPOP TAFFY CARAMEL TOFFEE NOUGAT LICORICE JELLYBEAN CANDYCORN MINTS GUMDROP FUDGE BONBON SPRINKLES TRUFFLE',
      ],
      fruit: [
        'Fruit',
        'APPLE BANANA MANGO PEACH CHERRY GRAPE LEMON LIME KIWI PAPAYA PLUM PEAR ORANGE MELON BERRY COCONUT GUAVA',
      ],
      veg: [
        'Veggies',
        'CARROT BROCCOLI SPINACH ONION GARLIC PEPPER CELERY POTATO TOMATO LETTUCE KALE RADISH PEAS CORN SQUASH BEET ZUCCHINI',
      ],
      pizza: [
        'Pizza night',
        'CHEESE PEPPERONI MUSHROOM OLIVES SAUSAGE BASIL ONION PEPPERS CRUST OREGANO PINEAPPLE HAM ANCHOVY GARLIC BACON DOUGH',
      ],
      snacks: [
        'Snacks',
        'CHIPS POPCORN PRETZEL CRACKERS SALSA QUESO PEANUTS JERKY TRAILMIX HUMMUS NACHOS COOKIES GRANOLA CHEETOS DIP',
      ],
      coffee: [
        'Coffee shop',
        'LATTE MOCHA ESPRESSO CAPPUCCINO BARISTA FOAM SYRUP DECAF COLDBREW SCONE MUFFIN CARAMEL VANILLA BEANS AMERICANO',
      ],
      drinks: [
        'Drinks',
        'SODA LEMONADE TEA JUICE SMOOTHIE MILKSHAKE COCOA WATER SPRITE COLA MOJITO MIMOSA SANGRIA PUNCH SELTZER',
      ],
      bbq: [
        'Cookout',
        'GRILL BURGER HOTDOG RIBS BRISKET CORN COLESLAW KETCHUP MUSTARD BUNS CHARCOAL SPATULA PICNIC SAUCE COOLER',
      ],
    },
  ],
  [
    'Animals',
    {
      zoo: ['Cute animals', 'OTTER PENGUIN KOALA FOX PANDA BUNNY KITTEN PUPPY SLOTH LLAMA HEDGEHOG TURTLE GIRAFFE OWL'],
      wild: [
        'Wild animals',
        'LION TIGER BEAR WOLF ZEBRA RHINO HIPPO GORILLA CHEETAH ELEPHANT LEOPARD MOOSE BISON JAGUAR HYENA CAMEL',
      ],
      farm: [
        'Farm animals',
        'COW PIG HORSE SHEEP GOAT CHICKEN ROOSTER DUCK TURKEY DONKEY GOOSE LLAMA PONY LAMB CALF PIGLET',
      ],
      pets: [
        'Pets',
        'DOG CAT HAMSTER GOLDFISH PARROT RABBIT GERBIL TURTLE FERRET LIZARD GUINEAPIG CANARY PUPPY KITTEN SNAKE',
      ],
      dogs: [
        'Dog breeds',
        'BEAGLE POODLE BOXER HUSKY CORGI PUG BULLDOG TERRIER LABRADOR DACHSHUND COLLIE GREYHOUND CHIHUAHUA SHIHTZU DOODLE',
      ],
      birds: [
        'Birds',
        'EAGLE ROBIN OWL PARROT FLAMINGO PELICAN HERON CARDINAL BLUEJAY HAWK SWAN PEACOCK CROW FINCH SPARROW TOUCAN',
      ],
      sea: ['Ocean', 'WHALE CORAL SHARK OCTOPUS JELLYFISH SEAHORSE WAVE TIDE REEF SQUID CRAB STARFISH KELP ANCHOR'],
      bugs: [
        'Bugs',
        'BEE ANT BEETLE BUTTERFLY MOTH LADYBUG CRICKET FIREFLY SPIDER DRAGONFLY WASP SNAIL WORM MOSQUITO TERMITE',
      ],
    },
  ],
  [
    'Us two',
    {
      date: [
        'Date night',
        'CANDLE DESSERT MOVIE CUDDLE PIZZA WINE DANCE POPCORN BLANKET SUNSET ROSES KISS PICNIC STARS',
      ],
      love: [
        'Love',
        'HEART HUG KISS DARLING CRUSH SWEET ADORE CHERISH ROMANCE FOREVER CUPID ROSES PROMISE SOULMATE BABE',
      ],
      home: ['Cozy home', 'PILLOW KETTLE SLIPPERS QUILT TEAPOT SOFA LAMP BOOKS SNACKS PAJAMAS RUG PLANT CANDLE MUG'],
      spa: [
        'Spa day',
        'MASSAGE FACIAL BUBBLES ROBE CANDLE LOTION SAUNA STEAM RELAX MANICURE PEDICURE TOWEL BATH SLIPPERS AROMA',
      ],
      wedding: [
        'Wedding',
        'BRIDE GROOM VOWS RING CAKE VEIL TUXEDO BOUQUET TOAST DANCE CHAPEL HONEYMOON GARTER AISLE ALTAR',
      ],
      games: [
        'Game night',
        'DICE CARDS BOARD SPINNER TOKEN POINTS PUZZLE TRIVIA BINGO CHESS CHECKERS DOMINO WINNER SNACKS TEAMS',
      ],
    },
  ],
  [
    'Places',
    {
      fl: ['Florida', 'BEACH PALM GATOR SUNSHINE MANATEE ORANGE PELICAN TAMPA KEYS SAND DOLPHIN CITRUS SHELL HUMID'],
      trip: [
        'Travel',
        'PASSPORT SUITCASE AIRPORT HOTEL BEACH MAP CRUISE ROADTRIP TICKET CAMERA ISLAND HIKE TRAIN SOUVENIR',
      ],
      beach: [
        'Beach day',
        'TOWEL SAND WAVES SHELLS SUNSCREEN COOLER UMBRELLA BIKINI SURF KAYAK DUNES SEAGULL SANDALS TAN TIDE',
      ],
      camp: [
        'Camping',
        'TENT CAMPFIRE LANTERN SMORES CANOE TRAIL COMPASS FOREST SLEEPING BACKPACK HIKE CABIN LAKE STARS FIREWOOD',
      ],
      city: [
        'Big city',
        'TAXI SUBWAY SKYLINE TOWER BRIDGE MUSEUM THEATER DINER STREET PARK TRAFFIC ROOFTOP SIDEWALK METRO LOFT',
      ],
      states: [
        'US states',
        'TEXAS OHIO MAINE IOWA UTAH IDAHO ALASKA HAWAII FLORIDA GEORGIA NEVADA OREGON KANSAS VERMONT MONTANA',
      ],
    },
  ],
  [
    'Seasons & holidays',
    {
      fall: ['Fall', 'LEAVES ACORN CIDER SWEATER HAYRIDE CINNAMON HARVEST SCARF APPLE MAPLE PIE BONFIRE CORN COZY'],
      hallo: [
        'Halloween',
        'PUMPKIN GHOST WITCH CANDY COSTUME SPIDER SKELETON BROOM CAULDRON ZOMBIE MOON BAT LANTERN SPOOKY',
      ],
      thanks: [
        'Thanksgiving',
        'TURKEY STUFFING GRAVY PIE CRANBERRY YAMS PARADE FAMILY FEAST GRATEFUL LEFTOVERS POTATOES ROLLS FOOTBALL',
      ],
      hol: [
        'Holidays',
        'SNOWMAN COCOA MITTENS SLEIGH TINSEL REINDEER WREATH COOKIES PRESENT GARLAND ELF STAR CAROLS FROST',
      ],
      winter: [
        'Winter',
        'SNOW ICE MITTENS SCARF BOOTS SLED FROST BLIZZARD IGLOO SKATES COCOA FLEECE CHILLY SNOWFLAKE PARKA',
      ],
      spring: [
        'Spring',
        'TULIP DAISY BLOOM RAIN PUDDLE ROBIN BUNNY GARDEN SEEDS SPROUT PICNIC KITE BREEZE BLOSSOM EASTER',
      ],
      summer: [
        'Summer',
        'SUNSHINE POOL POPSICLE BEACH VACATION LEMONADE SANDALS FIREWORKS GRILL CAMP SWIM HEAT SHORTS SUNBURN',
      ],
      vday: [
        'Valentine’s',
        'ROSES CHOCOLATE CARDS CUPID HEART KISSES LOVE TEDDY DINNER CANDLES PINK RED SWEETS DATE ROMANCE',
      ],
    },
  ],
  [
    'Everything else',
    {
      sports: [
        'Sports',
        'SOCCER TENNIS GOLF HOCKEY BASEBALL FOOTBALL BOXING SURFING SKIING BOWLING RUGBY CYCLING KARATE ARCHERY RACING',
      ],
      space: ['Space', 'PLANET COMET GALAXY ROCKET NEBULA ORBIT ASTEROID METEOR SATURN MARS ECLIPSE STAR MOON ALIEN'],
      music: ['Music', 'GUITAR PIANO DRUMS LYRICS CHORUS MELODY CONCERT VIOLIN BASS PLAYLIST VINYL RHYTHM TEMPO SING'],
      movies: [
        'Movie night',
        'POPCORN TICKET SCREEN TRAILER ACTOR SEQUEL COMEDY HORROR DRAMA REMOTE SNACKS COUCH CREDITS SCENE',
      ],
      garden: [
        'Garden',
        'SHOVEL SEEDS HOSE ROSES TULIP SOIL WEEDS RAKE SUNFLOWER BASIL VINES COMPOST TROWEL BLOOMS PATIO',
      ],
      weather: [
        'Weather',
        'SUNNY CLOUDY RAIN STORM THUNDER LIGHTNING SNOW HAIL BREEZE FOG RAINBOW TORNADO HUMID DRIZZLE FORECAST',
      ],
      colors: [
        'Colors',
        'RED BLUE GREEN YELLOW PURPLE ORANGE PINK TEAL MAROON LILAC CORAL BEIGE NAVY GOLD SILVER MAGENTA',
      ],
      jobs: [
        'Jobs',
        'NURSE TEACHER CHEF PILOT DOCTOR LAWYER FARMER BAKER DENTIST PLUMBER ARTIST WRITER BARBER DRIVER CASHIER',
      ],
      school: [
        'School',
        'PENCIL ERASER BACKPACK TEACHER RECESS LOCKER HOMEWORK CRAYONS RULER LUNCH LIBRARY QUIZ NOTEBOOK BUS DESK',
      ],
      shop: [
        'Shopping',
        'MALL SALE CART RECEIPT COUPON WALLET BAGS SHOES MIRROR CHECKOUT BOUTIQUE CASH DRESS JEANS PURSE',
      ],
    },
  ],
];
/* bonus: Word Search packs from the Shop. Shown with a lock until bought; Surprise me never picks a locked one */
const WS_PACK = {
  bx_santa: 'bp-xmas',
  bx_cookie: 'bp-xmas',
  bx_tree: 'bp-xmas',
  bx_snowday: 'bp-xmas',
  bx_party: 'bp-xmas',
  bx_pj: 'bp-cozy',
  bx_cocoa: 'bp-cozy',
  bx_bake: 'bp-cozy',
  bx_books: 'bp-cozy',
  bx_rain: 'bp-cozy',
  bx_pirate: 'bp-adv',
  bx_dino: 'bp-adv',
  bx_fairy: 'bp-adv',
  bx_hero: 'bp-adv',
  bx_safari: 'bp-adv',
};
const wsLocked = (window.__wsLocked = k => !!WS_PACK[k] && !(window.GNOWN && GNOWN(WS_PACK[k])));
WS_GROUPS.push([
  'Bonus packs',
  {
    bx_santa: [
      'Santa’s Workshop',
      'ELVES TOYS SLEIGH REINDEER LIST NICE NAUGHTY WRAP RIBBON BOWS NORTHPOLE MITTENS WORKSHOP COCOA CHIMNEY',
    ],
    bx_cookie: [
      'Christmas Cookies',
      'SUGAR GINGER SPRINKLES ICING FROSTING DOUGH OVEN SNICKERDOODLE SHORTBREAD CUTTER BAKING TRAY MILK PEPPERMINT FUDGE',
    ],
    bx_tree: [
      'Trim the Tree',
      'ORNAMENT TINSEL GARLAND LIGHTS STAR ANGEL BRANCH NEEDLES SKIRT STAND BAUBLE POPCORN CANDYCANE PINECONE TOPPER',
    ],
    bx_snowday: [
      'Snow Day',
      'SLED SNOWMAN SCARF BOOTS GLOVES SHOVEL ICICLE FLURRY BLIZZARD IGLOO FORT SNOWBALL CARROT FROST PLOW',
    ],
    bx_party: [
      'Holiday Party',
      'GIFTS MUSIC DANCE TOAST EGGNOG SWEATER GAMES CAROLS FAMILY FEAST CANDLES CHEER LAUGHS PHOTOS HUGS',
    ],
    bx_pj: [
      'Pajama Party',
      'PILLOW SLIPPERS BLANKET MOVIE POPCORN NAILS FACEMASK SECRETS GIGGLE SLEEPOVER FORT SNACKS TRUTHORDARE FUZZY ONESIE',
    ],
    bx_cocoa: [
      'Hot Cocoa',
      'MUG STEAM CHOCOLATE WHIPPED CREAM MARSHMALLOW SPOON CINNAMON CARAMEL WARM SIP COZY STIR FOAM SPRINKLES',
    ],
    bx_bake: [
      'Baking Day',
      'FLOUR SUGAR BUTTER EGGS WHISK BOWL OVEN TIMER APRON MUFFIN CAKE PIE ROLLINGPIN VANILLA YEAST',
    ],
    bx_books: [
      'Bookstore',
      'NOVEL CHAPTER AUTHOR SHELF PAGES COVER MYSTERY ROMANCE POETRY BOOKMARK LIBRARY STORY READER SEQUEL HARDBACK',
    ],
    bx_rain: [
      'Rainy Day',
      'PUDDLE UMBRELLA RAINBOW THUNDER CLOUDS DRIZZLE BOOTS RAINCOAT WINDOW PUZZLE NAP BLANKET SOUP DROPS STORM',
    ],
    bx_pirate: [
      'Pirates',
      'TREASURE PARROT ANCHOR CAPTAIN MAP ISLAND CANNON SHIP PLANK COMPASS GOLD SAILS HOOK CHEST CREW',
    ],
    bx_dino: [
      'Dinosaurs',
      'TREX RAPTOR FOSSIL BONES EGGS JURASSIC ROAR STEGOSAURUS VOLCANO SWAMP CLAWS TAIL HERD SCALES DIG',
    ],
    bx_fairy: [
      'Fairy Tales',
      'CASTLE DRAGON PRINCESS KNIGHT WIZARD TOWER SPELL WAND FAIRY GIANT FROG CROWN TROLL MAGIC FOREST',
    ],
    bx_hero: [
      'Superheroes',
      'CAPE MASK POWERS RESCUE VILLAIN SIDEKICK HERO FLY STRENGTH SPEED SHIELD LASER SECRET CITY JUSTICE',
    ],
    bx_safari: [
      'Jungle Safari',
      'JEEP LION ELEPHANT GIRAFFE ZEBRA HIPPO MONKEY VINES BINOCULARS CAMERA RIVER TRAIL TIGER PARROT EXPLORE',
    ],
  },
]);
/* more Word Search packs + free themes. Each shop pack is its own group in the theme list */
(() => {
  const FREE = {
      'Food & drink': {
        icecream: [
          'Ice cream shop',
          'CONE SCOOP SPRINKLES SUNDAE CHERRY WAFFLE VANILLA FUDGE MINT SHERBET BANANA SPLIT CARAMEL NUTS GELATO',
        ],
      },
      Animals: {
        babies: [
          'Baby animals',
          'PUPPY KITTEN CUB FOAL CALF LAMB DUCKLING PIGLET FAWN JOEY CHICK BUNNY OWLET GOSLING CYGNET',
        ],
      },
      'Seasons & holidays': {
        newyear: [
          'New Year’s',
          'MIDNIGHT COUNTDOWN CONFETTI RESOLUTION PARTY BALLOONS SPARKLER CALENDAR CLOCK CHEERS HATS NOISEMAKER JANUARY GOALS FRESH',
        ],
      },
      'Everything else': {
        toys: [
          'Toys',
          'BLOCKS DOLL YOYO KITE TEDDY ROBOT PUZZLE MARBLES TRAIN SLIME BUBBLES CRAYONS SCOOTER DOMINOS RATTLE',
        ],
        art: [
          'Art class',
          'PAINT BRUSH CANVAS EASEL GLITTER GLUE MARKERS CHALK CLAY SKETCH STENCIL PALETTE SCISSORS COLLAGE PASTEL',
        ],
        family: ['Family', 'MOM SISTER BROTHER GRANDMA GRANDPA AUNT UNCLE COUSIN BABY NIECE NEPHEW TWINS HUGS LOVE'],
      },
    },
    FIX = {
      bx_cookie: [
        'Christmas Cookies',
        'SUGAR GINGER SPRINKLES ICING FROSTING DOUGH OVEN SPRITZ SHORTBREAD CUTTER BAKING TRAY MILK PEPPERMINT FUDGE',
      ],
      bx_pj: [
        'Pajama Party',
        'PILLOW SLIPPERS BLANKET MOVIE POPCORN NAILS FACEMASK SECRETS GIGGLE SLEEPOVER FORT SNACKS STORIES FUZZY ONESIE',
      ],
    },
    NEW = [
      [
        'Magic pack',
        {
          bm_unicorn: [
            'Unicorns',
            'HORN RAINBOW SPARKLE MANE HOOVES GLITTER MAGIC CLOUDS WINGS DREAM STARDUST PASTEL MEADOW GALLOP SHIMMER',
          ],
          bm_mermaid: [
            'Mermaids',
            'TAIL SCALES SEASHELL PEARL CORAL LAGOON TRIDENT SPLASH WAVES TREASURE DOLPHIN KELP SONG GROTTO REEF',
          ],
          bm_dragon: [
            'Dragons',
            'WINGS FIRE SCALES CLAWS CAVE EGG HOARD KNIGHT CASTLE ROAR SMOKE TAIL GOLD MOUNTAIN FLIGHT',
          ],
          bm_school: [
            'Magic School',
            'WAND SPELL POTION OWL BROOM ROBES CAULDRON CASTLE CLASSROOM TEACHER BOOK HAT CHARM FEAST STAIRS',
          ],
          bm_fairy: [
            'Fairy Garden',
            'FAIRY TOADSTOOL ACORN PETALS DEWDROP FIREFLY MUSHROOM PIXIE DUST GLOW BLOSSOM WINGS LADYBUG TINY BRIDGE',
          ],
        },
      ],
      [
        'Sports Star pack',
        {
          bs_soccer: [
            'Soccer',
            'GOAL KICK CLEATS PASS HEADER CORNER KEEPER REFEREE PENALTY STRIKER JERSEY FIELD SHINGUARD DRIBBLE SCORE',
          ],
          bs_hoops: [
            'Basketball',
            'HOOP DUNK DRIBBLE LAYUP REBOUND COURT JUMP SHOT SNEAKERS TEAM COACH BUZZER POINTS BOUNCE NET',
          ],
          bs_gym: [
            'Gymnastics',
            'BEAM VAULT FLIP TUMBLE SPLITS LEOTARD CHALK MAT HANDSTAND CARTWHEEL ROUTINE MEDAL BARS SPIN JUDGES',
          ],
          bs_swim: [
            'Swimming',
            'POOL GOGGLES LAPS DIVE SPLASH CAP FLIPPERS BACKSTROKE KICKBOARD LANE TOWEL WHISTLE FLOAT RACE WAVE',
          ],
          bs_skate: [
            'Ice Skating',
            'RINK SKATES BLADES SPIN JUMP GLIDE TWIRL ICE LACES COSTUME AXEL FREEZE SWAN WARMUP MITTENS',
          ],
        },
      ],
      [
        'Around the World pack',
        {
          bw_italy: [
            'Italy',
            'ROME VENICE GONDOLA PASTA PIZZA GELATO OLIVES TOWER LEMONS COLOSSEUM PIAZZA ESPRESSO BOOT TUSCANY OPERA',
          ],
          bw_japan: [
            'Japan',
            'TOKYO SUSHI RAMEN KIMONO TEMPLE BLOSSOM ORIGAMI LANTERN NOODLES FUJI KOI BULLET TRAIN PANDA BENTO',
          ],
          bw_mexico: [
            'Mexico',
            'TACOS FIESTA MARIACHI PINATA SOMBRERO CACTUS SALSA MAYAN PYRAMID BEACH CHURROS MAIZE TORTILLA CANCUN GUITAR',
          ],
          bw_paris: [
            'Paris',
            'EIFFEL BAGUETTE CROISSANT LOUVRE CAFE BERET RIVER BRIDGE MACARON ARTIST PAINTER BAKERY BONJOUR MUSEUM POODLE',
          ],
          bw_hawaii: [
            'Hawaii',
            'ALOHA LUAU HULA LEI SURF VOLCANO PALM UKULELE TURTLE ISLAND OCEAN PINEAPPLE SUNSET WAVES SHELLS',
          ],
        },
      ],
      [
        'Wild Places pack',
        {
          bn_rain: [
            'Rainforest',
            'CANOPY TOUCAN SLOTH JAGUAR VINES FROG ORCHID PARROT MONKEY WATERFALL FERN MOSS CHAMELEON BANANA TAPIR',
          ],
          bn_desert: [
            'Desert',
            'CACTUS DUNES CAMEL OASIS SAND LIZARD SCORPION MIRAGE HEAT COYOTE MESA CANYON TUMBLEWEED ROADRUNNER SUN',
          ],
          bn_mount: [
            'Mountains',
            'PEAK SUMMIT CLIFF TRAIL CABIN GOAT EAGLE PINE BOULDER GLACIER VALLEY CLIMB ROPE ECHO RIDGE',
          ],
          bn_night: [
            'Night Sky',
            'MOON STARS COMET PLANET METEOR GALAXY ORBIT CRATER TELESCOPE COMPASS NEBULA DIPPER TWINKLE WISH OWL',
          ],
          bn_sea: [
            'Under the Sea',
            'WHALE SHARK OCTOPUS STARFISH CLAM CRAB EEL SUBMARINE DIVER BUBBLES SEAHORSE STINGRAY OTTER PUFFER SQUID',
          ],
        },
      ],
      [
        'Party Time pack',
        {
          bpt_bday: [
            'Birthday Party',
            'CAKE CANDLES BALLOONS PRESENTS WISH STREAMERS PINATA FROSTING GOODIES GAMES INVITE GUESTS SONG CROWN BANNER',
          ],
          bpt_carn: [
            'Carnival',
            'FERRIS WHEEL TICKETS PRIZES CLOWN POPCORN JUGGLER RINGTOSS CAROUSEL TENT CORNDOG FUNNEL STILTS GAMES LIGHTS',
          ],
          bpt_park: [
            'Theme Park',
            'COASTER LOOP LINE MAP CASTLE PARADE MASCOT DROP SPLASH SOUVENIR TEACUPS GATE RIDE TICKET FIREWORK',
          ],
          bpt_talent: [
            'Talent Show',
            'STAGE CURTAIN SPOTLIGHT MICROPHONE DANCE SING MAGIC JUGGLE CROWD APPLAUSE JUDGES TROPHY ENCORE COSTUME BOW',
          ],
          bpt_arcade: [
            'Arcade',
            'TOKENS JOYSTICK BUTTON SCORE LEVEL PINBALL PRIZE CLAW TICKETS RACING COINS COMBO PLAYER BONUS JACKPOT',
          ],
        },
      ],
      [
        'Pet Shop pack',
        {
          bpe_pup: ['Puppies', 'LEASH COLLAR BONE FETCH BARK WAG TREAT PAWS KENNEL BALL WALK SNIFF CHEW TAIL BELLYRUB'],
          bpe_kit: [
            'Kittens',
            'WHISKERS PURR MEOW YARN LITTER SCRATCH NAP CATNIP TUNA POUNCE MITTENS CLAWS SUNBEAM BOX FLUFF',
          ],
          bpe_horse: [
            'Horse Stable',
            'SADDLE BRIDLE HAY BARN TROT GALLOP PONY MANE HOOVES STALL CARROTS RIDER HORSESHOE OATS FOAL',
          ],
          bpe_bunny: [
            'Bunny Hutch',
            'HUTCH CARROT LETTUCE HOP FLUFFY EARS NOSE BURROW CLOVER WHISKERS PELLETS BUNNY PATCH BOUNCE NIBBLE',
          ],
          bpe_fish: [
            'Aquarium',
            'TANK GOLDFISH BETTA GUPPY SNAIL GRAVEL CASTLE BUBBLES FILTER PLANTS ANGELFISH TETRA FLAKES PEBBLES SHIP',
          ],
        },
      ],
    ],
    OLDN = { 'bp-xmas': 'Christmas pack', 'bp-cozy': 'Cozy pack', 'bp-adv': 'Adventure pack' };
  for (const [gn, t] of WS_GROUPS) {
    if (FREE[gn]) Object.assign(t, FREE[gn]);
  }
  const bi = WS_GROUPS.findIndex(([gn]) => gn === 'Bonus packs');
  const old = bi >= 0 ? WS_GROUPS.splice(bi, 1)[0][1] : {};
  Object.assign(old, FIX);
  const byPack = {};
  for (const [k, v] of Object.entries(old)) {
    const p = WS_PACK[k] || '';
    (byPack[p] = byPack[p] || {})[k] = v;
  }
  for (const p of Object.keys(OLDN)) if (byPack[p]) WS_GROUPS.push([OLDN[p], byPack[p]]);
  Object.assign(WS_PACK, {
    bm_unicorn: 'bp-magic',
    bm_mermaid: 'bp-magic',
    bm_dragon: 'bp-magic',
    bm_school: 'bp-magic',
    bm_fairy: 'bp-magic',
    bs_soccer: 'bp-sport',
    bs_hoops: 'bp-sport',
    bs_gym: 'bp-sport',
    bs_swim: 'bp-sport',
    bs_skate: 'bp-sport',
    bw_italy: 'bp-world',
    bw_japan: 'bp-world',
    bw_mexico: 'bp-world',
    bw_paris: 'bp-world',
    bw_hawaii: 'bp-world',
    bn_rain: 'bp-nature',
    bn_desert: 'bp-nature',
    bn_mount: 'bp-nature',
    bn_night: 'bp-nature',
    bn_sea: 'bp-nature',
    bpt_bday: 'bp-party',
    bpt_carn: 'bp-party',
    bpt_park: 'bp-party',
    bpt_talent: 'bp-party',
    bpt_arcade: 'bp-party',
    bpe_pup: 'bp-pets',
    bpe_kit: 'bp-pets',
    bpe_horse: 'bp-pets',
    bpe_bunny: 'bp-pets',
    bpe_fish: 'bp-pets',
  });
  for (const g of NEW) WS_GROUPS.push(g);
})();
/* fandom Word Search packs (Marvel, Universal lands, TV shows). Each pack is its own group */
(() => {
  const NEW = [
    [
      'Marvel Heroes pack',
      {
        fm_avengers: [
          'Avengers',
          'IRONMAN THOR HULK CAPTAIN SHIELD HAWKEYE WIDOW HAMMER ARMOR TOWER ASSEMBLE QUINJET VISION FALCON INFINITY',
        ],
        fm_spidey: [
          'Spider-Man',
          'PETER PARKER WEB SWING MASK QUEENS MILES GWEN VENOM AUNTMAY SPIDEY DAILYBUGLE GOBLIN SENSE SKYLINE',
        ],
        fm_xmen: [
          'X-Men',
          'WOLVERINE STORM CYCLOPS JEAN ROGUE BEAST MUTANT MAGNETO PROFESSOR GAMBIT JUBILEE BLACKBIRD MANSION POWERS KITTY',
        ],
        fm_wakanda: [
          'Wakanda',
          'PANTHER TCHALLA SHURI OKOYE VIBRANIUM KINGDOM WARRIOR HERB SUIT WATERFALL CLAWS NAKIA MASK THRONE FOREVER',
        ],
        fm_ff: [
          'Fantastic Four',
          'REED SUE JOHNNY BEN THING INVISIBLE FLAME STRETCH ROCK BAXTER FAMILY SPACESHIP GALACTUS SILVER SURFER',
        ],
      },
    ],
    [
      'Marvel Cosmic pack',
      {
        fc_guardians: [
          'Guardians of the Galaxy',
          'STARLORD GROOT ROCKET GAMORA DRAX MANTIS NEBULA MILANO MIXTAPE WALKMAN RACCOON GALAXY KNOWHERE YONDU DANCE',
        ],
        fc_asgard: [
          'Asgard',
          'THOR LOKI ODIN FRIGGA HEIMDALL VALKYRIE BIFROST MJOLNIR THUNDER RAINBOW BRIDGE PALACE GOLDEN HELMET CAPE',
        ],
        fc_strange: [
          'Doctor Strange',
          'WONG CLOAK AMULET SPELLS PORTAL MIRROR SANCTUM RUNES MYSTIC MULTIVERSE TIME SORCERER WANDA ORBS MAGIC',
        ],
        fc_cmarvel: [
          'Captain Marvel',
          'CAROL GOOSE FURY PILOT JET PHOTON STARS SKRULLS KREE RAMBEAU BINARY COSMIC GLOW FLIGHT KAMALA',
        ],
        fc_antman: [
          'Ant-Man and the Wasp',
          'SCOTT HOPE WASP SHRINK GIANT QUANTUM HELMET SUIT PYM CASSIE LAB TINY PARTICLES REALM HEIST',
        ],
      },
    ],
    [
      'Universal Studios pack',
      {
        fu_minion: [
          'Minion Land',
          'BANANA GOGGLES OVERALLS GRU KEVIN STUART BOB LUCY AGNES EDITH MARGO DESPICABLE VILLAIN FREEZERAY UNICORN',
        ],
        fu_spring: [
          'Springfield',
          'HOMER MARGE BART LISA MAGGIE DONUT KRUSTY BURGER SQUISHEE KWIKEMART FLANDERS ITCHY SCRATCHY SPRINGFIELD MILHOUSE',
        ],
        fu_diagon: [
          'Diagon Alley',
          'GRINGOTTS DRAGON WANDS OLLIVANDERS GOBLIN VAULT GALLEONS OWLS BROOMS ROBES KNOCKTURN BUTTERBEER CAULDRON LEAKY SPELLS',
        ],
        fu_dream: [
          'DreamWorks Land',
          'SHREK FIONA DONKEY OGRE SWAMP PANDA KUNGFU POPPY TROLLS BRANCH GINGY PUSS BOOTS DRAGON GLITTER',
        ],
        fu_holly: [
          'Hollywood',
          'MOVIE STARS CAMERA ACTION STUDIO DIRECTOR SCRIPT STUNTS POPCORN PREMIERE AWARDS CLAPBOARD SPOTLIGHT SETS SCENE',
        ],
      },
    ],
    [
      'Islands of Adventure pack',
      {
        fi_hogs: [
          'Hogsmeade',
          'CASTLE HOGWARTS EXPRESS TRAIN BUTTERBEER HONEYDUKES OWLERY WAND SNOW CHOCOLATE FROG HIPPOGRIFF SWEETS PLATFORM HAGRID',
        ],
        fi_jp: [
          'Jurassic Park',
          'DINOSAUR TREX RAPTOR AMBER JEEP GATES JUNGLE FOSSIL EGGS VOLCANO RIVER RAFT ROAR TRICERATOPS BLUE',
        ],
        fi_seuss: [
          'Seuss Landing',
          'CAT HAT FISH GRINCH LORAX TRUFFULA SNEETCHES WHO STRIPES THING CARROUSEL TRAIN RHYMES TROLLEY HORTON',
        ],
        fi_toon: [
          'Toon Lagoon',
          'POPEYE OLIVE SPINACH BOAT SPLASH COMICS BLUTO DUDLEY RAPIDS WATER BUBBLE SAILOR ANCHOR SOAKED BARGE',
        ],
        fi_skull: [
          'Skull Island',
          'KONG GORILLA JUNGLE TEMPLE EXPEDITION TRUCK ISLAND GIANT MIST CAVES VINES BEAST RUINS TORCH CLIFFS',
        ],
      },
    ],
    [
      'Epic Universe pack',
      {
        fe_celest: [
          'Celestial Park',
          'MOON PLANETS COMET GARDENS FOUNTAIN CAROUSEL STARFALL RACERS GALAXY ORBIT ASTRONOMY SKY GLOW PORTALS UNIVERSE',
        ],
        fe_nintendo: [
          'Super Nintendo World',
          'MARIO LUIGI PEACH TOAD YOSHI BOWSER KOOPA GOOMBA MUSHROOM KART COINS POWERUP DONKEYKONG KEYS PIPE',
        ],
        fe_berk: [
          'Isle of Berk',
          'HICCUP TOOTHLESS ASTRID VIKING DRAGON STOICK GRONCKLE FISHLEGS NIGHTFURY SADDLE HELMET SHEEP ISLAND LONGHOUSE FLIGHT',
        ],
        fe_dark: [
          'Dark Universe',
          'MONSTER DRACULA WEREWOLF MUMMY CASTLE LIGHTNING LANTERN VILLAGE BRIDE LAB BATS FOG MOON CANDLE POTION',
        ],
        fe_ministry: [
          'Ministry of Magic',
          'MINISTRY WIZARD FLOO POWDER NEWT SUITCASE NIFFLER CAFE PARIS METRO BEASTS LIFT BAKERY LUMOS FOUNTAIN',
        ],
      },
    ],
    [
      'Cartoon TV pack',
      {
        ft_sponge: [
          'SpongeBob',
          'SPONGEBOB PATRICK SQUIDWARD SANDY KRABS PLANKTON GARY PINEAPPLE KRABBY PATTY JELLYFISH BIKINI BOTTOM KARATE BUBBLES',
        ],
        ft_bluey: [
          'Bluey',
          'BLUEY BINGO BANDIT CHILLI MUFFIN SOCKS BRISBANE KEEPYUPPY GRANNIES UNICORSE BACKYARD RUSTY COCO MACKENZIE JUDO',
        ],
        ft_scooby: [
          'Scooby-Doo',
          'SCOOBY SHAGGY FRED DAPHNE VELMA MYSTERY MACHINE VAN SNACKS GHOST MASK TRAP CLUES JINKIES ZOINKS',
        ],
        ft_paw: [
          'PAW Patrol',
          'CHASE MARSHALL SKYE ROCKY RUBBLE ZUMA RYDER EVEREST TRACKER LOOKOUT PUPS BADGE RESCUE MAYOR CHICKALETTA',
        ],
        ft_phineas: [
          'Phineas and Ferb',
          'PHINEAS FERB CANDACE PERRY PLATYPUS AGENT INATOR ISABELLA BACKYARD SUMMER BUFORD BALJEET INVENTION TREE FEDORA',
        ],
      },
    ],
    [
      'TV Night pack',
      {
        fs_friends: [
          'Friends',
          'RACHEL MONICA PHOEBE JOEY CHANDLER ROSS CENTRALPERK COUCH COFFEE GUNTHER LOBSTER SMELLYCAT PIVOT FOUNTAIN MARCEL',
        ],
        fs_fullhouse: [
          'Full House',
          'DANNY JESSE JOEY STEPHANIE MICHELLE KIMMY COMET BECKY UNCLE HUGS HOWRUDE TWINS GIBBLER TANNER SISTERS',
        ],
        fs_stranger: [
          'Stranger Things',
          'ELEVEN MIKE DUSTIN LUCAS WILL MAX HOPPER JOYCE STEVE WAFFLES LIGHTS ARCADE BIKES HAWKINS UPSIDEDOWN',
        ],
        fs_gilmore: [
          'Gilmore Girls',
          'LORELAI RORY LUKE DINER COFFEE STARSHOLLOW SOOKIE PARIS YALE CHILTON EMILY RICHARD TOWN GAZEBO KIRK',
        ],
        fs_bake: [
          'Bake Off',
          'TENT BAKER OVEN WHISK SPONGE PASTRY BREAD BISCUIT SHOWSTOPPER TECHNICAL HANDSHAKE SOGGY BOTTOM MIXER TIMER',
        ],
      },
    ],
  ];
  Object.assign(WS_PACK, {
    fm_avengers: 'bp-marvel',
    fm_spidey: 'bp-marvel',
    fm_xmen: 'bp-marvel',
    fm_wakanda: 'bp-marvel',
    fm_ff: 'bp-marvel',
    fc_guardians: 'bp-cosmic',
    fc_asgard: 'bp-cosmic',
    fc_strange: 'bp-cosmic',
    fc_cmarvel: 'bp-cosmic',
    fc_antman: 'bp-cosmic',
    fu_minion: 'bp-usf',
    fu_spring: 'bp-usf',
    fu_diagon: 'bp-usf',
    fu_dream: 'bp-usf',
    fu_holly: 'bp-usf',
    fi_hogs: 'bp-ioa',
    fi_jp: 'bp-ioa',
    fi_seuss: 'bp-ioa',
    fi_toon: 'bp-ioa',
    fi_skull: 'bp-ioa',
    fe_celest: 'bp-epic',
    fe_nintendo: 'bp-epic',
    fe_berk: 'bp-epic',
    fe_dark: 'bp-epic',
    fe_ministry: 'bp-epic',
    ft_sponge: 'bp-cartoon',
    ft_bluey: 'bp-cartoon',
    ft_scooby: 'bp-cartoon',
    ft_paw: 'bp-cartoon',
    ft_phineas: 'bp-cartoon',
    fs_friends: 'bp-tvnight',
    fs_fullhouse: 'bp-tvnight',
    fs_stranger: 'bp-tvnight',
    fs_gilmore: 'bp-tvnight',
    fs_bake: 'bp-tvnight',
  });
  for (const g of NEW) WS_GROUPS.push(g);
})();
const WS_THEMES = {};
WS_GROUPS.forEach(([, t]) =>
  Object.entries(t).forEach(([k, [label, w]]) => {
    WS_THEMES[k] = { label, w };
  }),
);
WS_THEMES.custom = { label: 'Write your own', w: '' };
/* difficulty sets the grid, the number of words, the directions and how sneaky the filler letters are */
const WS_DIFF = {
  easy: { d: 2, n: 8, k: 6, label: 'Easy', note: '8×8 grid, 6 words, across and down only.' },
  med: { d: 4, n: 10, k: 8, label: 'Medium', note: '10×10 grid, 8 words, adds diagonals.' },
  hard: {
    d: 4,
    n: 11,
    k: 10,
    label: 'Hard',
    note: '11×11 grid, 10 words, across, down and diagonal. Always read forwards.',
  },
  expert: {
    d: 4,
    n: 12,
    k: 12,
    decoy: 1,
    label: 'Expert',
    note: '12×12 grid, 12 words, always forwards, with fake starts hidden in the letters.',
  },
};
const WS_TIMERS = {
  3: {
    label: '3 minutes',
    s: 180,
    note: 'You both tap Ready, then a 3-2-1 countdown starts the clock on both phones. Most words when time runs out wins.',
  },
  off: { label: 'No limit', s: 0, note: 'Play until every word is found.' },
};
/* race ownership: each claim carries a timestamp, the earliest claim owns the word (both claims survive the merge) */
let wsF; // see games/word-search/rules.js
const wsT = g => g.timer * 1000;
const wsCountdown = g => {
  const a = wsGoAt(g);
  return !!a && now() < a;
};
const WS_CD = 3250;
/* capsule colours (the CSS classes carry the same values; the JS map feeds the settle animations) */
const WS_COL = { p1: '#FFB9D6', p2: '#BCD2FF', drag: '#FFE070', near: '#FFD2A0', me: '#FFE070' };
const WS_CHIP = {
  get p1() {
    return PCOL.p1;
  },
  get p2() {
    return PCOL.p2;
  },
  off: '#FFF4DC',
  offInk: '#4A2C12',
};
const DIRS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1],
  [0, -1],
  [-1, 0],
  [-1, -1],
  [1, -1],
];
let makeSearch; // see games/word-search/rules.js
function linePath(a, b, n) {
  const r1 = Math.floor(a / n),
    c1 = a % n,
    r2 = Math.floor(b / n),
    c2 = b % n,
    dr = r2 - r1,
    dc = c2 - c1;
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
  const len = Math.max(Math.abs(dr), Math.abs(dc)) + 1,
    sr = Math.sign(dr),
    sc = Math.sign(dc);
  return Array.from({ length: len }, (_, i) => (r1 + sr * i) * n + c1 + sc * i);
}
const wsFound = g => (g.mode === 'speed' ? (g.sf && g.sf[me]) || {} : wsF(g));
function wsCounts(g) {
  const c = { p1: 0, p2: 0 };
  Object.values(wsF(g)).forEach(p => {
    if (c[p] != null) c[p]++;
  });
  return c;
}
const wsTimed = g => g.mode !== 'speed' && g.timer > 0;
const wsLeft = g =>
  g.endsAt
    ? g.timer > 0
      ? Math.min(g.timer * 1000, Math.max(0, g.endsAt - now()))
      : Math.max(0, g.endsAt - now())
    : g.timer * 1000;
const wsOver = g => wsTimed(g) && g.endsAt && now() >= g.endsAt;
function wsWinner(c) {
  return c.p1 === c.p2 ? 'tie' : c.p1 > c.p2 ? 'p1' : 'p2';
}
/* my finds show the moment I lift my finger, before the store confirms them (pend[w] = time claimed) */
function wsPend(g) {
  const p = ui.g.pend;
  if (!p) return {};
  const f = wsFound(g),
    mine = g.mode === 'speed' ? w => !!f[w] : w => f[w] === me;
  for (const w in p) {
    if (mine(w) || now() - p[w] > 20000) delete p[w];
  }
  return p;
}
/* owner map as shown on screen: shared data first, then my pending claims */
function wsOwn(g) {
  const o = {};
  if (g.mode === 'speed') {
    for (const w in wsFound(g)) o[w] = me;
  } else Object.assign(o, wsF(g));
  const p = wsPend(g);
  for (const w in p) if (!o[w]) o[w] = me;
  return o;
}
function wsCountsView(g) {
  const c = { p1: 0, p2: 0 };
  Object.values(wsOwn(g)).forEach(p => {
    if (c[p] != null) c[p]++;
  });
  return c;
}
const wsInit = p => esc((nameOf(p) || '?').trim().charAt(0).toUpperCase() || '?');
const wsAv = (p, val, sub) =>
  `<div class="wgav ${p}${p === me ? ' me' : ''}" data-p="${p}"><span class="ring"><i class="chface">${CH.mini(p)}</i><b class="sc">${val}</b></span><em>${p === me ? 'You' : nm(p)}</em>${sub ? `<small>${sub}</small>` : ''}</div>`;
/* fit by measurement: the scene gets the real height under the header, the board the largest square that is left */
function wsFit(...args) {
  return throughSteps(wsFit, plainWsFit, args);
}
let plainWsFit = () => {}; // games/word-search/layout.js measures the page
let wsFinish; // see games/word-search/rules.js
/* end check on every render/snapshot, not only after my own find: both phones may finish at once with stale copies.
   The result is computed only from merged shared data, so writing it twice is harmless (idempotent). */
let wsEndPatch; // see games/word-search/rules.js
let wsCheckEnd; // see games/word-search/rules.js
/* the status capsule carries every short message (no toasts over the grid) */
function wsMsg(...args) {
  return throughSteps(wsMsg, plainWsMsg, args);
}
function plainWsMsg(html, cls, ms) {
  const el = document.getElementById('ws-mid');
  if (!el) return;
  const until = now() + ms;
  ui.g.oppMsg = { html, cls, until, t0: now() };
  el.className = 'wsmid ' + (cls || '');
  el.style.animationDelay = '';
  el.innerHTML = html;
  clearTimeout(ui.g.oppT);
  ui.g.oppT = setTimeout(() => {
    const e2 = document.getElementById('ws-mid');
    if (e2 && !(ui.g.oppMsg && ui.g.oppMsg.until > now())) {
      e2.className = 'wsmid';
      e2.textContent = e2.dataset.base;
    }
  }, ms + 30);
}
const wsOppMsg = (f, w) => wsMsg(`${nm(f)} found <b>${esc(w)}</b>`, 'opp ' + f, 2600);
/* the drag capsule: fades on a miss, turns orange on a near miss, becomes the found capsule through a render */
function wsDragLine() {
  return document.getElementById('ws-drag');
}
function wsFadeDrag(near) {
  const l = wsDragLine();
  if (!l || l.getAttribute('visibility') === 'hidden') return;
  const done = () => {
    if (l.isConnected) l.setAttribute('visibility', 'hidden');
  };
  if (!l.animate) {
    done();
    return;
  }
  const a = near
    ? l.animate(
        [
          { stroke: WS_COL.drag, opacity: 1 },
          { stroke: WS_COL.near, opacity: 1, offset: 0.25 },
          { stroke: WS_COL.near, opacity: 1, offset: 0.6 },
          { stroke: WS_COL.near, opacity: 0 },
        ],
        { duration: 800, easing: 'ease-out' },
      )
    : l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease-out' });
  a.onfinish = done;
  a.oncancel = done;
}
function wsDot(...args) {
  return throughSteps(wsDot, plainWsDot, args);
}
function plainWsDot(i, n) {
  const d = document.getElementById('ws-dot');
  if (!d) return;
  if (i == null) {
    d.setAttribute('visibility', 'hidden');
    return;
  }
  d.setAttribute('cx', (i % n) + 0.5);
  d.setAttribute('cy', Math.floor(i / n) + 0.5);
  d.setAttribute('visibility', 'visible');
}
async function wsTry(g, s, e) {
  if (wsOver(g)) {
    wsFadeDrag();
    wsMsg('TIME’S UP', 'wsn', 1500);
    return;
  }
  const n = g.n,
    r1 = Math.floor(s / n),
    c1 = s % n,
    r2 = Math.floor(e / n),
    c2 = e % n;
  const hit = g.words.find(p => {
    const er = p.r + p.dr * (p.w.length - 1),
      ec = p.c + p.dc * (p.w.length - 1);
    return (p.r === r1 && p.c === c1 && er === r2 && ec === c2) || (p.r === r2 && p.c === c2 && er === r1 && ec === c1);
  });
  const own = wsOwn(g);
  if (hit && own[hit.w]) {
    wsFadeDrag();
    wsMsg('FOUND', 'wsn ' + own[hit.w], 1200);
    return;
  }
  if (!hit) {
    wsNear(g, s, e, own);
    return;
  }
  try {
    navigator.vibrate && navigator.vibrate(20);
  } catch (e) {
    report(e);
  }
  try {
    localStorage.setItem('gn2-ws-guide', '1');
  } catch (e) {
    report(e);
  }
  (ui.g.pend || (ui.g.pend = {}))[hit.w] = now();
  if (g.mode !== 'speed') (ui.g.claims || (ui.g.claims = {}))[hit.w] = now();
  const total = g.words.length,
    have = Object.keys(own).length + 1;
  let patch;
  if (g.mode === 'speed') {
    patch = { sf: { [me]: { [hit.w]: 1 } } };
    if (have >= total) {
      const end = now();
      patch.times = { [me]: { end } };
      const ot = (g.times || {})[other(me)] || {};
      if (ot.end) {
      }
    }
  } else {
    const found = { ...wsF(g), [hit.w]: me };
    patch = { found: { [hit.w]: me }, ft: { [hit.w]: { [me]: now() } } };
    if (Object.keys(found).length === total) {
      const c = { p1: 0, p2: 0 };
      Object.values(found).forEach(p => c[p]++);
    }
  }
  /* The capsule settles into my colour and the chip ticks within the same frame as the finger lifting. */
  const rc = ui.g.rc || 0;
  const done = upd(g, patch);
  if ((ui.g.rc || 0) === rc) render();
  await done;
}
/* a drag that starts on a word's first/last letter and runs along it, but stops short or overshoots */
function wsNear(g, s, e, fm) {
  const n = g.n,
    path = linePath(s, e, n) || [e];
  const ids = p => Array.from({ length: p.w.length }, (_, i) => (p.r + p.dr * i) * n + p.c + p.dc * i);
  let msg = null;
  for (const p of g.words) {
    if (fm[p.w]) continue;
    let w = ids(p);
    if (w[0] !== s) w = w.slice().reverse();
    if (w[0] !== s) continue;
    const d = w.length > 1 ? w[1] - w[0] : 0;
    if (path.length < 2 || path[1] - path[0] !== d) continue;
    if (path.length < w.length) {
      msg = 'Too short';
      break;
    }
    if (path.length > w.length) {
      msg = 'Too long';
      break;
    }
  }
  wsFadeDrag(!!msg);
  if (msg) wsMsg(msg, 'wsn', 1200);
}
/* tie-grab: a snapshot says the other player claimed a word I grabbed (my claim may already have landed locally) */
function wsLost(g) {
  const cl = ui.g.claims;
  if (!cl || g.mode === 'speed') return;
  const f = wsF(g),
    p = ui.g.pend || {};
  for (const w in cl) {
    const o = f[w];
    if (o && o !== me) {
      delete cl[w];
      delete p[w];
      wsMsg(`${nm(o)} got <b>${esc(w)}</b> first!`, 'opp lost ' + o, 2800);
      try {
        navigator.vibrate && navigator.vibrate([20, 40, 20]);
      } catch (e) {
        report(e);
      }
    } else if (now() - cl[w] > 12000) delete cl[w];
  }
}
function wsRing(g) {
  const T = g.timer * 1000,
    left = wsLeft(g),
    C = 2 * Math.PI * 16,
    s = Math.ceil(left / 1000);
  return `<span class="wsring${left <= 30000 ? ' low' : ''}" id="ws-ring" data-end="${g.endsAt || ''}" data-total="${T}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" class="trk"/><circle cx="20" cy="20" r="16" class="arc" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C * (1 - left / T)).toFixed(2)}"/></svg><b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b></span>`;
}
function wsReadyRow(g) {
  const r = g.ready || {},
    op = other(me);
  const st = p =>
    `<span class="wsrd ${p}${r[p] ? ' on' : ''}"><i>${wsInit(p)}</i>${p === me ? 'You' : nm(p)}<b>${r[p] ? 'Ready ✓' : 'Not yet'}</b></span>`;
  return `<div class="wsrdrow">${st(me)}${st(op)}</div>`;
}
function wsModeCard(v, title, note) {
  return `<button class="wsmode" data-act="ws-play" data-v="${v}"><b>${title}</b><span>${note}</span></button>`;
}
G.ws = {
  title: 'Word Search',
  blurb: 'Race for hidden words. 50 themes or your own, four levels.',
  modal() {
    const o = ui.opt.ws;
    if (!o.init) {
      o.init = 1;
      o.theme = 'auto';
      o.diff = 'med';
    }
    if (!WS_DIFF[o.diff]) o.diff = 'med';
    if (o.theme !== 'auto' && !WS_THEMES[o.theme]) o.theme = 'auto';
    if (wsLocked(o.theme)) o.theme = 'auto';
    const opt = (v, l) =>
      `<option value="${v}"${o.theme === v ? ' selected' : ''}>${wsLocked(v) ? '🔒 ' : ''}${esc(l)}${wsLocked(v) ? ' (Shop)' : ''}</option>`;
    const sel = `<select id="ws-theme" class="wssel" data-opt="ws.theme" aria-label="Theme">${opt('auto', 'Surprise me')}${WS_GROUPS.map(
      ([gname, t]) =>
        `<optgroup label="${esc(gname)}">${Object.entries(t)
          .map(([k, [l]]) => opt(k, l))
          .join('')}</optgroup>`,
    ).join('')}<optgroup label="Your words">${opt('custom', 'Write your own')}</optgroup></select>`;
    setTimeout(() => {
      const el = document.getElementById('ws-theme');
      if (el && !el.dataset.on) {
        el.dataset.on = 1;
        el.addEventListener('change', () => {
          if (wsLocked(el.value)) {
            el.value = 'auto';
            ui.opt.ws.theme = 'auto';
            try {
              window.GNWAL && GNWAL.shopOpen && GNWAL.shopOpen();
            } catch (e) {
              report(e);
            }
            return;
          }
          ui.opt.ws.theme = el.value;
          if ((el.value === 'custom') !== ui.wsCustomShown) renderModal();
        });
      }
    }, 0);
    ui.wsCustomShown = o.theme === 'custom';
    return `<h2>Word Search</h2>
    <div class="field"><span class="lbl">Theme</span><div class="wsselw">${sel}<i aria-hidden="true">▾</i></div></div>
    ${o.theme === 'custom' ? `<label class="f"><span>Words to hide, separated by commas</span><textarea id="ws-custom" data-opt="ws.custom" placeholder="tacos, beach, movie night" autocapitalize="off" autocorrect="off" spellcheck="false">${esc(o.custom)}</textarea></label><p class="wscnote" id="ws-cnote" aria-live="polite"></p>` : ''}
    <div class="field"><span class="lbl">Difficulty</span>${optChips(
      'ws',
      'diff',
      Object.entries(WS_DIFF).map(([k, s]) => [k, s.label]),
      o.diff,
    )}<p class="sub">${WS_DIFF[o.diff].note}</p></div>
    <div class="field"><span class="lbl">Race timer</span>${optChips(
      'ws',
      'timer',
      Object.entries(WS_TIMERS).map(([k, s]) => [k, s.label]),
      o.timer,
    )}</div>
    <div class="field"><span class="lbl">Tap one to play</span><div class="wsmodes">${wsModeCard('race', o.timer === '3' ? 'Race · 3 min' : 'Race', 'Same grid, live. Most words wins.')}${wsModeCard('speed', 'Speed', 'Your own copy, any time. Fastest wins.')}</div></div>
    <div class="row wsstart"><button class="btn ghost" data-act="close">Cancel</button></div>`;
  },
  async start() {
    const o = ui.opt.ws;
    if (!WS_DIFF[o.diff]) o.diff = 'med';
    const D = WS_DIFF[o.diff],
      sz = { n: D.n, k: D.k };
    let list,
      n = sz.n,
      theme = o.theme,
      auto = false;
    if (o.theme === 'custom') {
      list = [
        ...new Set(
          o.custom
            .split(/[\n,]+/)
            .map(s => s.toUpperCase().replace(/[^A-Z]/g, ''))
            .filter(s => s.length >= 3 && s.length <= 15),
        ),
      ].slice(0, 15);
      if (list.length < 3) {
        toast('Add at least 3 words, 3 to 15 letters each.');
        return;
      }
      n = Math.min(15, Math.max(n, ...list.map(w => w.length)));
    } else {
      const keys = Object.keys(WS_THEMES).filter(k => k !== 'custom' && !wsLocked(k)),
        last = ui.wsLastTheme;
      let th = o.theme;
      if (th === 'auto' || !WS_THEMES[th] || wsLocked(th)) {
        const pool = keys.filter(k => k !== last);
        th = pool[rnd(pool.length)];
        auto = true;
      }
      ui.wsLastTheme = th;
      theme = th;
      list = shuffle(WS_THEMES[th].w.split(' ').filter(w => w.length <= n)).slice(0, sz.k);
    }
    const s = makeSearch(list, n, D.d, D.decoy);
    if (!s) {
      toast('Those words didn’t fit. Try a bigger grid.');
      return;
    }
    if (s.words.length < list.length) toast(`${list.length - s.words.length} word(s) didn’t fit and were left out.`);
    const timer = o.mode === 'race' ? (WS_TIMERS[o.timer] || WS_TIMERS.off).s : 0;
    await create(
      base('ws', {
        theme,
        auto,
        size: o.diff,
        diff: o.diff,
        mode: o.mode,
        timer,
        endsAt: null,
        ready: {},
        custom: o.theme === 'custom' ? o.custom : '',
        n,
        letters: s.letters,
        words: s.words,
        found: {},
        ft: {},
        sf: { p1: {}, p2: {} },
        times: { p1: {}, p2: {} },
      }),
    );
  },
  live: g => g.status === 'active' && g.mode !== 'speed',
  myMove: g => g.status === 'active' && (g.mode === 'speed' ? !(g.times && g.times[me] && g.times[me].end) : true),
  sub(g) {
    const t = WS_THEMES[g.theme]?.label || '';
    if (g.mode === 'speed') return `${t} · speed round`;
    const c = wsCounts(g),
      op = other(me),
      r = g.ready || {};
    if (wsTimed(g) && g.status === 'active' && !g.endsAt) {
      if (r[op] && !r[me]) return `${nameOf(op)} is ready! Tap to join the race`;
      if (r[me]) return `3-minute race · waiting for ${nameOf(op)}`;
      return `${t} · 3-minute race, tap Ready`;
    }
    if (wsTimed(g) && g.status === 'active' && wsCountdown(g)) return `Race starting now!`;
    if (wsTimed(g) && g.status === 'active' && !wsOver(g))
      return `⏱ ${fmt(wsLeft(g))} left · ${c.p1 + c.p2}/${g.words.length} found`;
    return `${t} · ${c.p1 + c.p2}/${g.words.length} found`;
  },
  view(g) {
    const n = g.n,
      speed = g.mode === 'speed',
      own = wsOwn(g),
      total = g.words.length,
      done = g.status === 'done';
    const meta = `${WS_THEMES[g.theme]?.label || ''} · ${WS_DIFF[g.diff]?.label || ''} · ${n}×${n}`;
    const t = g.times || {},
      mt = t[me] || {},
      ot = t[other(me)] || {},
      dur = x => (x && x.end ? fmt(x.end - x.start) : null),
      op = other(me);
    const wrap = (hud, area, foot) =>
      `${head('Word Search')}<div class="wgw ws">${hud}<div class="wsarea">${area}</div>${foot}</div>`;
    const blank = (id, over) =>
      `<div class="ws-board pre" style="--n:${n}"><div class="ws-paper"><div class="ws-cells" id="${id}"></div></div>${over}</div>`;
    /* pre-round screens: grid stays hidden (blank paper) until the clock runs */
    if (!done && speed && !mt.start) {
      const hud = `<div class="wghud">${wsAv(me, 0)}<div class="wgmid"><span class="wgcap">Speed round</span></div>${wsAv(op, ot.end ? dur(ot) : '–', ot.end ? 'finished' : ot.start ? 'playing' : 'not started')}</div>`;
      return wrap(
        hud,
        blank(
          'ws-pre',
          `<div class="wsover"><h3>Speed round</h3><p class="m">${meta}</p><p>Your own copy, your own clock. ${ot.end ? `${nm(op)} finished in ${dur(ot)}.` : ot.start ? `${nm(op)} is playing now.` : `${nm(op)} hasn’t started yet.`}</p><button class="btn wgbtn" data-act="ws-go">Start my clock</button></div>`,
        ),
        '',
      );
    }
    if (!done && wsTimed(g) && !g.endsAt) {
      const r = g.ready || {};
      const hud = `<div class="wghud">${wsAv(me, 0, r[me] ? 'ready' : '')}<div class="wgmid"><span class="wgcap${r[me] ? '' : ' go'}">${r[me] ? `Waiting for ${nm(op)}...` : 'Tap ready'}</span></div>${wsAv(op, 0, r[op] ? 'ready' : '')}</div>`;
      const btn = r[me]
        ? `<p class="wswait">Waiting for ${nm(op)}…</p><button class="btn ghost wsany" data-act="ws-clock">Start anyway</button>`
        : `<button class="btn wgbtn" data-act="ws-ready">I’m ready</button>`;
      return wrap(
        hud,
        blank(
          'ws-pre',
          `<div class="wsover"><h3>3-minute race</h3><p class="m">${meta}</p><p>${total} hidden words. Both tap Ready, then 3-2-1.</p>${wsReadyRow(g)}${btn}</div>`,
        ),
        '',
      );
    }
    if (!done && wsCountdown(g)) {
      const k = Math.ceil((g.endsAt - wsT(g) - now()) / 1000);
      const hud = `<div class="wghud">${wsAv(me, 0)}<div class="wgmid"><span class="wgcap go">Get ready</span></div>${wsAv(op, 0)}</div>`;
      return wrap(
        hud,
        blank(
          'ws-pre',
          `<div class="wscd"><b id="ws-cd" data-at="${g.endsAt - wsT(g)}">${Math.max(1, k)}</b><span>${total} words · 3 minutes</span></div>`,
        ),
        '',
      );
    }
    const active = !done && !(speed && mt.end) && !wsOver(g);
    const hintBtn = active
      ? `<button class="wshint" data-act="ws-hint" aria-label="Hint"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5a5.5 5.5 0 0 0-3.2 10c.6.5.9 1.1.9 1.8V15h4.6v-.7c0-.7.3-1.3.9-1.8A5.5 5.5 0 0 0 10 2.5z" fill="currentColor"/><rect x="7.6" y="16" width="4.8" height="1.8" rx=".9" fill="currentColor"/></svg><span>Hint</span></button>`
      : '';
    const om = ui.g.oppMsg && ui.g.oppMsg.until > now() ? ui.g.oppMsg : null;
    let firstTip = false;
    try {
      firstTip = active && !Object.keys(own).length && !localStorage.getItem('gn2-ws-guide');
    } catch (e) {
      report(e);
    }
    /* HUD: You on the left, opponent on the right, status capsule + clock + hint in the middle */
    let hud;
    if (speed) {
      const mine = Object.keys(own).length,
        oc = Object.keys((g.sf || {})[op] || {}).length;
      let mid;
      if (done) {
        const w = g.winner;
        ui.g.doneT0 = ui.g.doneT0 || now();
        mid = `<span class="wgcap res ${w === 'tie' ? 'tie' : w === me ? 'win' : 'lose'}" style="animation-delay:-${Math.min(450, now() - ui.g.doneT0)}ms">${w === 'tie' ? 'Tie game' : w === me ? 'You won!' : nm(w) + ' won'}</span>`;
      } else if (mt.end) mid = `<span class="wgcap">${ot.end ? 'Finished' : 'Waiting for ' + nm(op) + '...'}</span>`;
      else {
        const base = firstTip ? 'Drag across a word' : `${mine} of ${total} found`;
        mid = `<span class="wsmid${om ? ' ' + om.cls : ''}" id="ws-mid" data-base="${base}"${om ? ` style="animation-delay:-${Math.min(300, now() - om.t0)}ms"` : ''}>${om ? om.html : base}</span><div class="wsmidrow"><span class="wgcap timer" id="ws-timer" data-start="${mt.start}">${fmt(now() - mt.start)}</span>${hintBtn}</div>`;
      }
      hud = `<div class="wghud">${wsAv(me, mine, mt.end ? dur(mt) : `of ${total}`)}<div class="wgmid">${mid}</div>${wsAv(op, oc, ot.end ? dur(ot) : ot.start ? 'playing' : 'not started')}</div>`;
    } else {
      const c = wsCountsView(g);
      let mid;
      if (done) {
        const w = g.winner;
        ui.g.doneT0 = ui.g.doneT0 || now();
        mid = `<span class="wgcap res ${w === 'tie' ? 'tie' : w === me ? 'win' : 'lose'}" style="animation-delay:-${Math.min(450, now() - ui.g.doneT0)}ms">${w === 'tie' ? 'Tie game' : w === me ? 'You won!' : nm(w) + ' won'}</span><span class="wsmeta">${g.resigned ? (g.resigned === me ? 'You' : nm(g.resigned)) + ' resigned' : c[me] + ' to ' + c[op]}</span>`;
      } else {
        const base = firstTip ? 'Drag across a word' : `${c.p1 + c.p2} of ${total} found`;
        mid = `<span class="wsmid${om ? ' ' + om.cls : ''}" id="ws-mid" data-base="${base}"${om ? ` style="animation-delay:-${Math.min(300, now() - om.t0)}ms"` : ''}>${om ? om.html : base}</span><div class="wsmidrow">${wsTimed(g) ? wsRing(g) : `<div class="prog"><i class="${me}" style="width:${(c[me] / total) * 100}%"></i><i class="${op}" style="width:${(c[op] / total) * 100}%"></i></div>`}${hintBtn}</div>`;
      }
      hud = `<div class="wghud">${wsAv(me, c[me])}<div class="wgmid">${mid}</div>${wsAv(op, c[op])}</div>`;
    }
    /* board: cream paper, capsules under the letters, letters on top (no tiles, nothing animates on them) */
    const tint = {};
    g.words.forEach(p => {
      const f = own[p.w];
      if (!f) return;
      for (let i = 0; i < p.w.length; i++) {
        const id = (p.r + p.dr * i) * n + p.c + p.dc * i;
        if (!tint[id]) tint[id] = f;
      }
    });
    let cells = '';
    for (let i = 0; i < n * n; i++)
      cells += `<span class="cell${tint[i] ? ' f' + tint[i] : ''}" data-i="${i}">${g.letters[i] === 'Q' ? '<i class="wsq">Q</i>' : g.letters[i]}</span>`;
    const seen = ui.g.seen || (ui.g.seen = {}),
      init = ui.g.seenInit;
    ui.g.fresh = [];
    const ln = (p, cls) =>
      `<line class="hl ${cls}" data-w="${p.w}" x1="${p.c + 0.5}" y1="${p.r + 0.5}" x2="${p.c + p.dc * (p.w.length - 1) + 0.5 + (p.w.length === 1 ? 0.001 : 0)}" y2="${p.r + p.dr * (p.w.length - 1) + 0.5}"/>`;
    const lines = g.words
      .map(p => {
        const f = own[p.w];
        if (!f) return done && !speed ? ln(p, 'gone') : '';
        const prev = seen[p.w];
        seen[p.w] = f;
        if (init && prev !== f) ui.g.fresh.push({ p, f, prev });
        return ln(p, f);
      })
      .join('');
    ui.g.seenInit = true;
    const st0 = active ? ui.g.wsStart : null;
    if (!active) ui.g.wsStart = null;
    const board = `<div class="ws-board" id="ws-board" style="--n:${n}"><div class="ws-paper"><svg class="ws-svg" viewBox="0 0 ${n} ${n}" preserveAspectRatio="none" aria-hidden="true">${lines}<circle id="ws-hint" class="hl-hint" r=".46" cx="0" cy="0" visibility="hidden"/><circle id="ws-dot" class="hl-dot" r=".43" cx="${st0 != null ? (st0 % n) + 0.5 : 0}" cy="${st0 != null ? Math.floor(st0 / n) + 0.5 : 0}" visibility="${st0 != null ? 'visible' : 'hidden'}"/><line id="ws-drag" class="hl drag" x1="0" y1="0" x2="0" y2="0" visibility="hidden"/></svg><div class="ws-cells" id="ws-grid">${cells}</div></div></div>`;
    /* every word visible at once, in a stable order so a found chip ticks in place */
    const chips = `<ul class="words wschips${g.words.length > 9 ? ' many' : ''}" id="ws-chips">${g.words
      .map(p => {
        const f = own[p.w] || (done && !speed ? 'gone' : '');
        return `<li class="${f}" data-w="${p.w}">${p.w}</li>`;
      })
      .join('')}</ul>`;
    const tip =
      active && practice && !speed ? `<p class="wstip">Drag across a word. Tap ⇄ to play ${nm(op)}’s side.</p>` : '';
    const foot = done
      ? doneRow(g)
          .replace('class="row"', 'class="row wgrow"')
          .replace(/<button class="btn" data-act="ws-again">[^<]*<\/button>/, m => wgAgain(g, m))
      : '';
    return wrap(hud, board, chips + tip + foot);
  },
  after(g) {
    ui.g.rc = (ui.g.rc || 0) + 1;
    wsCheckEnd(g);
    wsFit();
    wsLost(g);
    wgRmToast(g);
    /* both tapped Ready at the same moment: either phone writes the same start time */
    const r = g.ready || {};
    if (g.status === 'active' && wsTimed(g) && !g.endsAt && r.p1 && r.p2 && ui.g.wsGo !== g.id) {
      ui.g.wsGo = g.id;
      upd(g, { endsAt: Math.max(r.p1, r.p2) + WS_CD + wsT(g) });
    }
    /* one calm animation per found word: the capsule settles (mine: yellow to my colour, theirs: a fade) and the chip ticks.
       A render that lands mid-animation (the store confirming my own find) re-creates the elements, so the animation is
       re-attached and resumed from its elapsed time instead of restarting or dying. */
    const fresh = ui.g.fresh || [];
    ui.g.fresh = [];
    const A = ui.g.anim || (ui.g.anim = {}),
      t = now();
    fresh.forEach(({ p, f, prev }) => {
      A[p.w] = { t0: t, f, prev: prev || null, mine: f === me && !prev };
    });
    for (const w in A) {
      const a = A[w],
        el = t - a.t0,
        dur = a.mine ? 350 : 300;
      if (!a.msg) {
        a.msg = 1;
        if (a.f !== me && !a.prev && g.mode !== 'speed') wsOppMsg(a.f, w);
      }
      if (el >= dur) {
        delete A[w];
        continue;
      }
      const ln = document.querySelector(`#ws-board .hl[data-w="${w}"]`),
        chip = document.querySelector(`#ws-chips li[data-w="${w}"]`);
      if (ln && ln.animate) {
        const an = a.prev
          ? ln.animate([{ stroke: WS_COL[a.prev] || WS_COL[a.f] }, { stroke: WS_COL[a.f] }], {
              duration: dur,
              easing: 'ease-out',
            })
          : a.mine
            ? ln.animate([{ stroke: WS_COL.drag }, { stroke: WS_COL[a.f] }], { duration: dur, easing: 'ease-out' })
            : ln.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: 'ease-out' });
        an.currentTime = el;
      }
      if (chip && chip.animate) {
        const an = chip.animate(
          [
            { backgroundColor: a.prev ? WS_CHIP[a.prev] : WS_CHIP.off, color: a.prev ? '#fff' : WS_CHIP.offInk },
            { backgroundColor: WS_CHIP[a.f], color: '#fff' },
          ],
          { duration: dur, easing: 'ease-out' },
        );
        an.currentTime = el;
      }
    }
  },
  async act(a, t, g) {
    if (a === 'ws-start') return this.start();
    if (a === 'ws-play') {
      const o = ui.opt.ws;
      o.mode = t.dataset.v;
      return this.start();
    }
    if (a === 'ws-more') {
      ui.wsMore = !ui.wsMore;
      renderModal();
      return;
    }
    if (a === 'ws-again' && g) {
      ui.opt.ws = {
        init: 1,
        theme: g.auto ? 'auto' : g.theme,
        diff: WS_DIFF[g.diff] ? g.diff : 'med',
        mode: g.mode || 'race',
        timer: g.timer ? '3' : 'off',
        custom: g.custom || '',
      };
      return wgRematch(g, () => this.start());
    }
    if (a === 'ws-go' && g) return upd(g, { times: { [me]: { start: now() } } });
    if (a === 'ws-ready' && g) {
      if (g.endsAt) return;
      const r = g.ready || {},
        op = other(me),
        tm = now();
      const patch = { ready: { [me]: tm } };
      if (r[op]) patch.endsAt = Math.max(r[op], tm) + WS_CD + wsT(g);
      return upd(g, patch);
    }
    if (a === 'ws-clock' && g) {
      if (g.endsAt) return;
      return upd(g, { endsAt: now() + WS_CD + wsT(g), ready: { [me]: now() } });
    }
    if (a === 'ws-hint' && g) {
      const own = wsOwn(g);
      const left = g.words.filter(p => !own[p.w]);
      if (!left.length) return;
      const p = wsHintPick(g, left);
      if (!p) return;
      const h = document.getElementById('ws-hint');
      if (h) {
        h.setAttribute('cx', p.c + 0.5);
        h.setAttribute('cy', p.r + 0.5);
        h.setAttribute('visibility', 'visible');
        const hide = () => {
          if (h.isConnected) h.setAttribute('visibility', 'hidden');
        };
        if (h.animate) {
          const an = h.animate(
            [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }],
            { duration: 2000, easing: 'ease-out' },
          );
          an.onfinish = hide;
          an.oncancel = hide;
        } else setTimeout(hide, 1800);
      }
      if (window.WSJ9 && WSJ9.once('gn-ws-hinttip1')) wsMsg('Starts at the green ring', '', 2000);
    }
  },
};
/*
 * drag: forgiving swipe selection. Pointer capture on the board, direction measured from the
 * touch-down point and locked after one cell, the capsule end follows the finger, the start pulls to
 * a neighbouring word start, and a release that is one letter long / short / early still finds the
 * word. Every miss says why.
 */
const WSB_PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33];
const wsbRate = i => Math.min(1.5, 0.75 * Math.pow(2, WSB_PENT[Math.max(0, Math.min(i, WSB_PENT.length - 1))] / 12));
function wsbNote(i, vol) {
  try {
    gnFx('pop', { pitch: wsbRate(i), vol: vol == null ? 0.85 : vol });
  } catch (e) {
    report(e);
  }
}
function wsbBuzz(p) {
  try {
    navigator.vibrate && navigator.vibrate(p);
  } catch (e) {
    report(e);
  }
}
function wsCellAt(d, x, y) {
  const n = d.n,
    fx = (x - d.x0) / d.pitch,
    fy = (y - d.y0) / d.pitch;
  if (fx < -0.5 || fy < -0.5 || fx > n + 0.5 || fy > n + 0.5) return -1;
  return Math.max(0, Math.min(n - 1, Math.floor(fy))) * n + Math.max(0, Math.min(n - 1, Math.floor(fx)));
}
/* every word with its cells and who owns it on screen right now */
function wsbWords(g) {
  const own = wsOwn(g),
    n = g.n;
  return g.words.map(p => ({
    p,
    own: own[p.w] || null,
    ids: Array.from({ length: p.w.length }, (_, i) => (p.r + p.dr * i) * n + p.c + p.dc * i),
  }));
}
const wsbDir = k => [Math.round(Math.sin((k * Math.PI) / 4)), Math.round(Math.cos((k * Math.PI) / 4))];
/*
 * 2: an unfound word starts (or ends, read backwards) on this cell and runs in this direction. 1
 * (soft): it does one cell further on or back
 */
function wsbAl(d, cell, dr, dc, soft) {
  const n = d.n,
    r = Math.floor(cell / n),
    c = cell % n;
  let best = 0;
  for (const w of d.W) {
    if (w.own) continue;
    const p = w.p,
      fwd = p.dr === dr && p.dc === dc,
      rev = p.dr === -dr && p.dc === -dc;
    if (!fwd && !rev) continue;
    const a = fwd ? w.ids[0] : w.ids[w.ids.length - 1];
    if (a === cell) return 2;
    if (soft) {
      const ar = Math.floor(a / n),
        ac = a % n;
      if ((ar === r + dr && ac === c + dc) || (ar === r - dr && ac === c - dc)) best = 1;
    }
  }
  return best;
}
function wsbCands(d) {
  const n = d.n,
    r0 = Math.floor(d.home / n),
    c0 = d.home % n,
    fx = (d.tx - d.x0) / d.pitch,
    fy = (d.ty - d.y0) / d.pitch,
    out = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const r = r0 + dr,
        c = c0 + dc;
      if (r < 0 || c < 0 || r >= n || c >= n) continue;
      const q = Math.hypot(c + 0.5 - fx, r + 0.5 - fy);
      if (q <= 0.85) out.push([q, r * n + c]);
    }
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
/* the start cell moves to a neighbour only when the touched cell starts nothing in this direction and the neighbour does */
function wsbPull(d) {
  const [dr, dc] = wsbDir(d.k);
  let best = d.home;
  if (!wsbAl(d, d.home, dr, dc, true))
    for (const c of d.cands)
      if (wsbAl(d, c, dr, dc, false) === 2) {
        best = c;
        break;
      }
  d.start = best;
}
/* where a line from cell s in direction k ends for a finger at x,y: the capsule tip (continuous) and the cell under it */
function wsbProj(d, s, k, x, y) {
  const n = d.n,
    r0 = Math.floor(s / n),
    c0 = s % n,
    [dr, dc] = wsbDir(k),
    L = Math.hypot(dr, dc);
  const fx = (x - d.x0) / d.pitch - (c0 + 0.5),
    fy = (y - d.y0) / d.pitch - (r0 + 0.5);
  const mr = dr > 0 ? n - 1 - r0 : dr < 0 ? r0 : n,
    mc = dc > 0 ? n - 1 - c0 : dc < 0 ? c0 : n,
    max = Math.min(mr, mc);
  const t = Math.max(0, Math.min((fx * dc + fy * dr) / L, max * L)),
    steps = Math.round(t / L);
  return {
    x2: c0 + 0.5 + (dc / L) * t,
    y2: r0 + 0.5 + (dr / L) * t,
    steps,
    end: (r0 + dr * steps) * n + c0 + dc * steps,
  };
}
function wsbPop(d, i) {
  if (GN_RM) return;
  const ce = d.cells && d.cells[i];
  if (ce && ce.animate)
    ce.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], {
      duration: 160,
      easing: 'ease-out',
    });
}
/* live preview: the status pill carries the traced letters; green when they spell a hidden word */
function wsbPv(d) {
  const el = d.mid || (d.mid = document.getElementById('ws-mid'));
  if (!el) return;
  const path = linePath(d.start, d.end, d.n) || [d.start];
  let s = '';
  for (const i of path) s += d.L[i];
  const hit = d.W.find(
    w =>
      !w.own &&
      ((w.ids[0] === d.start && w.ids[w.ids.length - 1] === d.end) ||
        (w.ids[0] === d.end && w.ids[w.ids.length - 1] === d.start)),
  );
  if (hit) s = hit.p.w;
  if (hit && d.hit !== hit.p.w) wsbBuzz(20);
  d.hit = hit ? hit.p.w : null;
  d.txt = s;
  const cls = 'wsmid wsb-pv' + (hit ? ' hit' : '');
  if (el.className !== cls) el.className = cls;
  el.style.animationDelay = '';
  el.textContent = s;
}
function wsbPvOff() {
  const el = document.getElementById('ws-mid');
  if (!el) return;
  const om = ui.g.oppMsg && ui.g.oppMsg.until > now() ? ui.g.oppMsg : null;
  if (om) {
    el.className = 'wsmid ' + (om.cls || '');
    el.innerHTML = om.html;
  } else {
    el.className = 'wsmid';
    el.textContent = el.dataset.base || '';
  }
}
function wsDrawDrag(d, x, y, ts) {
  const l = d.line || (d.line = wsDragLine());
  if (!l) return;
  const n = d.n,
    vx = (x - d.tx) / d.pitch,
    vy = (y - d.ty) / d.pitch,
    dist = Math.hypot(vx, vy);
  d.lx = x;
  d.ly = y;
  if (!d.moved && dist >= 0.45) d.moved = true;
  if (d.moved && dist >= 0.45) {
    const ang = Math.atan2(vy, vx),
      near = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
    /* inside the first cell the direction is simply the nearest of the eight; from one cell on it is locked and only a
       stroke that stays more than 30 degrees off for two move events (12 ms apart) changes it */
    if (!d.lock) {
      if (near !== d.k) {
        d.k = near;
        wsbPull(d);
      }
      d.dev = 0;
      if (dist >= 1) d.lock = true;
    } else if (near !== d.k) {
      let df = Math.abs(ang - (d.k * Math.PI) / 4) % (2 * Math.PI);
      if (df > Math.PI) df = 2 * Math.PI - df;
      const tm = ts || performance.now();
      if (df <= Math.PI / 6) d.dev = 0;
      else if (!d.dev) d.dev = tm;
      else if (tm - d.dev >= 12) {
        d.k = near;
        d.dev = 0;
        wsbPull(d);
      }
    } else d.dev = 0;
  }
  const r0 = Math.floor(d.start / n),
    c0 = d.start % n;
  let x2 = c0 + 0.5,
    y2 = r0 + 0.5,
    end = d.start,
    steps = 0;
  if (d.moved && d.k != null) {
    const q = wsbProj(d, d.start, d.k, x, y);
    x2 = q.x2;
    y2 = q.y2;
    end = q.end;
    steps = q.steps;
  }
  d.end = end;
  if (d.lastEnd !== end || d.lastStart !== d.start) {
    if (steps !== d.lastSteps) {
      d.lastSteps = steps;
      wsbNote(steps);
    }
    d.lastEnd = end;
    d.lastStart = d.start;
    wsbPop(d, end);
    wsbPv(d);
  }
  l.setAttribute('x1', c0 + 0.5);
  l.setAttribute('y1', r0 + 0.5);
  l.setAttribute('x2', x2 === c0 + 0.5 && y2 === r0 + 0.5 ? x2 + 0.001 : x2);
  l.setAttribute('y2', y2);
  if (!d.shown) {
    d.shown = true;
    if (l.getAnimations)
      l.getAnimations().forEach(a => {
        a.onfinish = a.oncancel = null;
        a.cancel();
      });
    ui.g.wsbMiss = null;
    l.setAttribute('visibility', 'visible');
  }
}
/*
 * what a released line means. Scores: exact 100, whole word with one extra letter at an end 79/78,
 * word minus one end letter 70,
 *    an already found word 40, a much too long / too short run from a word's first letter 20
 */
function wsbEval(d, s, e) {
  const path = linePath(s, e, d.n);
  if (!path || path.length < 2) return null;
  const PL = path.length;
  let best = null;
  const take = (sc, kind, w, cells) => {
    if (!best || sc > best.sc) best = { sc, kind, w, cells: cells || null, s, e };
  };
  for (const w of d.W) {
    const L = w.ids.length;
    for (let o = 0; o < 2; o++) {
      const ids = o ? w.ids.slice().reverse() : w.ids;
      if (PL >= L) {
        const a = path.indexOf(ids[0]);
        if (a < 0 || a + L > PL || path[a + 1] !== ids[1] || path[a + L - 1] !== ids[L - 1]) continue;
        const b = PL - L - a;
        if (!a && !b) take(w.own ? 40 : 100, w.own ? 'found' : 'hit', w);
        else if (!w.own) {
          if (a <= 1 && b <= 1) take(80 - a - b, 'hit', w);
          else if (!a) take(20, 'long', w, path.slice(L));
        }
      } else if (!w.own) {
        const a = ids.indexOf(path[0]);
        if (a < 0 || a + PL > L || ids[a + 1] !== path[1] || ids[a + PL - 1] !== path[PL - 1]) continue;
        const b = L - PL - a;
        if (a + b === 1) take(70, 'hit', w);
        else if (!a) take(20, 'short', w, ids.slice(PL));
      }
    }
  }
  return best;
}
function wsbOff(d, ev) {
  try {
    if (!ev || !ev.w || d.lx == null) return 0;
    const n = d.n,
      ids = ev.w.ids,
      a = ids[0],
      b = ids[ids.length - 1],
      ax = (a % n) + 0.5,
      ay = Math.floor(a / n) + 0.5,
      bx = (b % n) + 0.5,
      by = Math.floor(b / n) + 0.5,
      px = (d.lx - d.x0) / d.pitch,
      py = (d.ly - d.y0) / d.pitch,
      dx = bx - ax,
      dy = by - ay,
      L = Math.hypot(dx, dy) || 1;
    return Math.abs((px - ax) * dy - (py - ay) * dx) / L;
  } catch (_) {
    return 0;
  }
}
function wsbResolve(g, d) {
  const r = wsbResolve0(g, d);
  if (r && r.kind === 'hit' && wsbOff(d, r) > 0.8) return null;
  return r;
}
function wsbResolve0(g, d) {
  d.W = wsbWords(g);
  let best = wsbEval(d, d.start, d.end);
  if (best) best.sc += 5 - (wsbOff(d, best) > 0.6 ? 40 : 0);
  if (best && best.kind === 'hit' && best.sc >= 105) return best;
  /* forgiveness: the other start candidates and the direction of the whole stroke, accepted only when they find a word */
  const ks = [];
  if (d.k != null) ks.push(d.k);
  if (d.lx != null) {
    const vx = d.lx - d.tx,
      vy = d.ly - d.ty;
    if (Math.hypot(vx, vy) >= 0.45 * d.pitch) {
      const k2 = ((Math.round(Math.atan2(vy, vx) / (Math.PI / 4)) % 8) + 8) % 8;
      if (!ks.includes(k2)) ks.push(k2);
    }
  }
  for (const s of [d.home, ...(d.cands || [])])
    for (const k of ks) {
      if (s === d.start && k === d.k) continue;
      const q = wsbProj(d, s, k, d.lx, d.ly);
      if (q.end === s) continue;
      const ev = wsbEval(d, s, q.end);
      if (ev) ev.sc -= wsbOff(d, ev) > 0.6 ? 40 : 0;
      if (ev && ev.kind === 'hit' && (!best || ev.sc > best.sc)) best = ev;
    }
  return best;
}
let wsbMissApply; // see games/word-search/faces.js
function wsbMiss(...args) {
  return throughSteps(wsbMiss, plainWsbMiss, args);
}
function plainWsbMiss(d, geo, r, txt) {
  const kind = r ? r.kind : 'miss',
    w = r && r.w ? r.w.p.w : null;
  const html =
    kind === 'short'
      ? 'Too short'
      : kind === 'long'
        ? 'Too long'
        : kind === 'found'
          ? 'Already found'
          : txt && txt.length >= 3
            ? 'Not on list'
            : txt && txt.length === 2
              ? 'Too short'
              : '';
  if (html) wsMsg(html, 'wsn wsb-bad', kind === 'miss' ? 800 : 1300);
  else wsbPvOff();
  try {
    gnFx('tok', { pitch: kind === 'miss' ? 0.8 : kind === 'found' ? 1.2 : 1, vol: 1.25 });
  } catch (e) {
    report(e);
  }
  wsbBuzz(kind === 'miss' ? [30, 40, 30] : [20, 30, 20]);
  ui.g.wsbMiss = { geo, kind, w, cells: r && r.cells, amp: 6 / d.pitch, t0: performance.now() };
  wsbMissApply();
}
/*
 * a find: the claim itself stays in wsTry; the shell's generic tap is dropped so the find has its own
 * sound. wsbOnClaim plays that sound before the claim and its render, so it lands with the lift
 * itself
 */
let wsbOnClaim = null;
function wsbClaim(g, d, geo, r) {
  const ids = r.w.ids;
  try {
    wsbOnClaim && wsbOnClaim(g, r.w.p);
  } catch (e) {
    report(e);
  }
  ui.g.wsbSnap = { w: r.w.p.w, geo, t: performance.now() };
  wsMsg('<b>' + esc(r.w.p.w) + '</b>', 'wsb-pv hit', 900);
  const o = gnSfx;
  try {
    gnSfx = function (k) {
      if (k === 'tap') return;
      return o.apply(this, arguments);
    };
    wsTry(g, ids[0], ids[ids.length - 1]);
  } finally {
    gnSfx = o;
  }
}
function wsbRelease(g, d, s, e, geo, txt) {
  if (wsOver(g)) {
    wsbPvOff();
    wsTry(g, s, e);
    return;
  }
  const r = d.moved ? wsbResolve(g, d) : ((d.W = wsbWords(g)), wsbEval(d, s, e));
  if (r && r.kind === 'hit') wsbClaim(g, d, geo, r);
  else wsbMiss(d, geo, r, txt);
}
function wsbDrop(d) {
  try {
    d.el.releasePointerCapture(d.id);
  } catch (e) {
    report(e);
  }
  const l = wsDragLine();
  if (l) l.setAttribute('visibility', 'hidden');
  wsbPvOff();
}
document.addEventListener('pointerdown', e => {
  /* the board, its wooden frame and the felt right beside it (never the HUD, the chips or a button) */
  const scene = e.target.closest && e.target.closest('.wgw.ws');
  if (!scene || e.target.closest('button,a,[data-act],.wghud,.wschips,.wgrow')) return;
  const b = scene.querySelector('#ws-board');
  if (!b) return;
  /* a second finger: ignored while the first is dragging, takes over when the first only rests on the board */
  if (drag && !(drag.ws && !drag.moved && e.pointerId !== drag.id)) return;
  const g = cur();
  if (!g || g.type !== 'ws' || g.status !== 'active') return;
  if (g.mode === 'speed' && !(g.times && g.times[me] && g.times[me].start && !g.times[me].end)) return;
  if (wsOver(g) || (wsTimed(g) && (!g.endsAt || wsCountdown(g)))) return;
  if (!me) {
    openModal('who');
    return;
  }
  const paper = b.querySelector('.ws-paper');
  if (!paper) return;
  const r = paper.getBoundingClientRect(),
    pitch = r.width / g.n;
  const d = {
    ws: 1,
    id: e.pointerId,
    el: b,
    n: g.n,
    x0: r.left,
    y0: r.top,
    pitch,
    tx: e.clientX,
    ty: e.clientY,
    moved: false,
    shown: false,
    line: null,
    k: null,
    lock: false,
    dev: 0,
    L: g.letters,
    hit: null,
  };
  const i = wsCellAt(d, e.clientX, e.clientY);
  if (i < 0) return;
  e.preventDefault();
  if (drag) wsbDrop(drag);
  try {
    b.setPointerCapture(e.pointerId);
  } catch (e) {
    report(e);
  }
  d.home = d.start = d.end = d.lastEnd = d.lastStart = i;
  d.lastSteps = 0;
  d.cells = b.querySelectorAll('#ws-grid .cell');
  d.W = wsbWords(g);
  d.cands = wsbCands(d);
  drag = d;
  wsbNote(0);
  wsbPop(d, i);
  wsbPv(d);
  wsDrawDrag(d, e.clientX, e.clientY, e.timeStamp);
});
document.addEventListener(
  'pointermove',
  e => {
    if (!drag || !drag.ws || e.pointerId !== drag.id) return;
    if (e.cancelable) e.preventDefault();
    wsDrawDrag(drag, e.clientX, e.clientY, e.timeStamp);
  },
  { passive: false },
);
/* pointerup, pointercancel and a lost capture all finish the selection with the last known point (never abort) */
function endDrag(e) {
  if (!drag || (e && e.pointerId != null && e.pointerId !== drag.id)) return;
  const d = drag;
  drag = null;
  try {
    d.el.releasePointerCapture(d.id);
  } catch (e) {
    report(e);
  }
  const g = cur();
  if (d.ws && g && g.type === 'ws' && g.status === 'active') {
    const l = wsDragLine(),
      hide = () => {
        if (l) l.setAttribute('visibility', 'hidden');
      },
      n = g.n;
    const cg = (a, b) => ({
      x1: (a % n) + 0.5,
      y1: Math.floor(a / n) + 0.5,
      x2: (b % n) + 0.5,
      y2: Math.floor(b / n) + 0.5,
    });
    if (d.moved) {
      ui.g.wsStart = null;
      wsDot(null);
      const geo = l
        ? { x1: +l.getAttribute('x1'), y1: +l.getAttribute('y1'), x2: +l.getAttribute('x2'), y2: +l.getAttribute('y2') }
        : cg(d.start, d.end);
      const r = wsbResolve(g, d);
      if (d.end === d.start && !(r && r.kind === 'hit')) {
        wsFadeDrag();
        wsbPvOff();
        try {
          gnFx('tick', { vol: 0.8 });
        } catch (e) {
          report(e);
        }
      } else if (wsOver(g)) {
        wsbPvOff();
        wsTry(g, d.start, d.end);
      } else if (r && r.kind === 'hit') wsbClaim(g, d, geo, r);
      else wsbMiss(d, geo, r, d.txt);
    } else {
      const s = ui.g.wsStart;
      /*
       * tap, tap: first tap marks the start, a second tap in line with it ends the word; a tap
       * anywhere else starts over there
       */
      if (s == null || !linePath(s, d.start, n) || linePath(s, d.start, n).length < 3) {
        hide();
        ui.g.wsStart = d.start;
        wsDot(d.start, n);
      } else if (s === d.start) {
        hide();
        ui.g.wsStart = null;
        wsDot(null);
        wsbPvOff();
        try {
          gnFx('tick', { vol: 0.8 });
        } catch (e) {
          report(e);
        }
      } else {
        hide();
        ui.g.wsStart = null;
        wsDot(null);
        const path = linePath(s, d.start, n);
        let txt = '';
        for (const i of path) txt += g.letters[i];
        wsbRelease(g, d, s, d.start, cg(s, d.start), txt);
      }
    }
  } else wsFadeDrag();
  /* a store update that arrived mid-drag was held back; apply it now */
  if (ui.needRender) {
    ui.needRender = false;
    render();
  }
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
document.addEventListener('lostpointercapture', endDrag);
/* a render in the middle of a miss animation re-creates the capsule: put the animation back */
{
  const wsbAfter0 = G.ws.after;
  G.ws.after = function (g) {
    const r = wsbAfter0.apply(this, arguments);
    wsbMissApply();
    return r;
  };
}
/* Word Search: find moment, hint ring, avatars */
(() => {
  const T = () => performance.now(),
    PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19],
    RM = () => {
      try {
        return GN_RM;
      } catch (_) {
        return false;
      }
    };
  const fx = (k, o) => {
      try {
        gnFx(k, o);
      } catch (e) {
        report(e);
      }
    },
    buzz = p => {
      try {
        navigator.vibrate && navigator.vibrate(p);
      } catch (e) {
        report(e);
      }
    };
  const q = s => document.querySelector(s);
  const at = (an, el) => {
      try {
        an.currentTime = el;
      } catch (e) {
        report(e);
      }
    },
    mk = an => {
      an.__wsb = 1;
      return an;
    };
  /*
   * a computed colour made by color-mix reads back as color(srgb r g b): turn it into plain rgb so
   * the blend from the drag yellow stays in sRGB
   */
  const toRgb = c => {
    const m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)/.exec(c || '');
    return m ? `rgb(${Math.round(m[1] * 255)},${Math.round(m[2] * 255)},${Math.round(m[3] * 255)})` : c;
  };
  /* the find */
  const mineCount = g => (g.mode === 'speed' ? Object.keys(wsOwn(g)).length : wsCountsView(g)[me]) || 0;
  /* pluck, pluck a fifth up, glass plip: the root climbs one pentatonic step with every word I have found */
  function findSound(i) {
    const k = Math.max(0, Math.min(PENT.length - 1, i)),
      r = 0.8 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 12][k] / 12),
      r5 = r * 1.5 > 1.6 ? r * 0.75 : r * 1.5;
    fx('pop', { pitch: r, vol: 1.6 });
    setTimeout(() => fx('pop', { pitch: r5, vol: 1.35 }), 70);
    setTimeout(() => fx('plip', { pitch: Math.min(2, 1 + k * 0.07), vol: 1.3 }), 140);
    buzz([25, 40, 25]);
  }
  /* calls this in the lift itself, before the claim is written and the screen re-rendered */
  wsbOnClaim = (g, p) => {
    ui.g.wsbSnd = { w: p.w, t: T() };
    findSound(mineCount(g));
  };
  function findOnce(g, p, f, mine) {
    const n = g.n;
    if (mine) {
      const sd = ui.g.wsbSnd;
      if (!(sd && sd.w === p.w && T() - sd.t < 1500)) findSound(mineCount(g) - 1);
      /* sparkle two frames after the lift: the lift frame only carries the capsule, the chip and the score */
      if (!RM())
        requestAnimationFrame(() =>
          setTimeout(() => {
            const L = p.w.length,
              mi = Math.floor((L - 1) / 2),
              mid = q(`#ws-grid .cell[data-i="${(p.r + p.dr * mi) * n + p.c + p.dc * mi}"]`),
              chip = q(`#ws-chips li[data-w="${p.w}"]`);
            try {
              gnSparkle(mid, 8);
              gnSparkle(chip, 5);
            } catch (e) {
              report(e);
            }
          }, 0),
        );
    }
    /* faces: the finder cheers, the other player is shocked (race: both are on the same grid) */
    /* the faces change 60 ms after the lift, in a frame of their own (two character heads are the heaviest thing here) */
    const M = ui.g.wsbMood || (ui.g.wsbMood = {}),
      t = T() + 60;
    M[f] = { m: 'cheer', t0: t, until: t + 1100 };
    if (g.mode !== 'speed') M[other(f)] = { m: 'shocked', t0: t, until: t + 1100 };
    setTimeout(moods, 62);
    clearTimeout(ui.g.wsbMoodT);
    ui.g.wsbMoodT = setTimeout(moods, 1195);
  }
  function geoSet(ln, a, el) {
    const k = Math.min(1, el / 100),
      e = 1 - Math.pow(1 - k, 3),
      F = a.from,
      To = a.to;
    ln.setAttribute('x1', F.x1 + (To.x1 - F.x1) * e);
    ln.setAttribute('y1', F.y1 + (To.y1 - F.y1) * e);
    ln.setAttribute('x2', F.x2 + (To.x2 - F.x2) * e);
    ln.setAttribute('y2', F.y2 + (To.y2 - F.y2) * e);
    return k >= 1;
  }
  function geoRun(w, a) {
    if (a.raf) return;
    a.raf = 1;
    const step = () => {
      const ln = q(`#ws-board .hl[data-w="${w}"]`);
      if (!ln || !a.from) {
        a.raf = 0;
        return;
      }
      if (geoSet(ln, a, T() - a.t0)) {
        a.from = null;
        a.raf = 0;
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function findAnim(g, w, a, el) {
    const ln = q(`#ws-board .hl[data-w="${w}"]`),
      chip = q(`#ws-chips li[data-w="${w}"]`),
      rm = RM();
    if (ln && ln.animate && a.mine) {
      /* drop the game's yellow -> fixed pink settle and go to the colour this capsule really has */
      if (ln.getAnimations)
        ln.getAnimations().forEach(x => {
          if (!x.__wsb) x.cancel();
        });
      const again = ln.__wsbT === a.t0;
      ln.__wsbT = a.t0;
      if (!a.col) {
        const hc = window.WSJ && WSJ.hl ? WSJ.hl(ln) : null;
        if (hc) {
          a.col = hc[0];
          a.sw = hc[1];
        } else {
          const cs = getComputedStyle(ln);
          a.col = toRgb(cs.stroke);
          a.sw = parseFloat(cs.strokeWidth) || 0.84;
        }
      }
      const col = a.col,
        sw = a.sw;
      if (!again && el < 240)
        at(
          mk(
            ln.animate(
              (window.WSJ9 && WSJ9.ramp('rgb(255,224,112)', col, 'stroke')) || [
                { stroke: 'rgb(255,224,112)' },
                { stroke: col },
              ],
              { duration: 240, easing: 'ease-out' },
            ),
          ),
          el,
        );
      if (!again && !rm && el < 240)
        at(
          mk(
            ln.animate(
              [
                { strokeWidth: sw },
                { strokeWidth: sw * 1.14, offset: 0.4, easing: 'ease-in-out' },
                { strokeWidth: sw },
              ],
              { duration: 240, easing: 'ease-out' },
            ),
          ),
          el,
        );
      if (a.from) {
        if (rm || geoSet(ln, a, el)) a.from = null;
        else geoRun(w, a);
      }
    }
    /* the chip: a quick colour change (the game's own 350 ms blend sat on an unreadable grey half way) and a pop */
    const cagain = !!chip && chip.__wsbT === a.t0;
    if (chip) chip.__wsbT = a.t0;
    if (chip && chip.animate && !a.prev) {
      if (chip.getAnimations)
        chip.getAnimations().forEach(x => {
          if (!x.__wsb) x.cancel();
        });
      if (!cagain && el < 160) {
        if (!a.cbg) {
          const kc = window.WSK && WSK.chip ? WSK.chip(chip) : null;
          if (kc) {
            a.cbg = kc[0];
            a.cfg = kc[1];
          } else {
            const cc = getComputedStyle(chip);
            a.cbg = toRgb(cc.backgroundColor);
            a.cfg = toRgb(cc.color);
          }
        }
        {
          const K = window.WSJ9 && WSJ9.chipKF('#FFF4DC', '#4A2C12', a.cbg, a.cfg);
          if (K) {
            at(mk(chip.animate(K[0], { duration: 160, easing: 'ease-out' })), el);
            at(mk(chip.animate(K[1], { duration: 160, easing: 'ease-out' })), el);
          } else
            at(
              mk(
                chip.animate(
                  [
                    { backgroundColor: '#FFF4DC', color: '#4A2C12' },
                    { backgroundColor: '#FFF4DC', color: a.cbg, offset: 0.35 },
                    { backgroundColor: a.cbg, color: a.cfg },
                  ],
                  { duration: 160, easing: 'ease-out' },
                ),
              ),
              el,
            );
        }
      }
    }
    if (rm) return;
    if (chip && chip.animate && !cagain && el < 300)
      at(
        mk(
          chip.animate(
            [
              { transform: 'scale(1)' },
              { transform: 'scale(1.22)', offset: 0.35, easing: 'ease-in-out' },
              { transform: 'scale(1)' },
            ],
            { duration: 300, easing: 'ease-out' },
          ),
        ),
        el,
      );
    const sc = q(`.wgw.ws .wgav[data-p="${a.f}"] .sc`);
    if (sc && sc.animate && sc.__wsbT !== a.t0 && el < 340) {
      sc.__wsbT = a.t0;
      at(
        sc.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.4)', offset: 0.3, easing: 'ease-in-out' },
            { transform: 'scale(.94)', offset: 0.65, easing: 'ease-in-out' },
            { transform: 'scale(1)' },
          ],
          { duration: 340, easing: 'ease-out' },
        ),
        el,
      );
    }
  }
  /* faces */
  function face(p, m) {
    const C = ui.g.wsbFace || (ui.g.wsbFace = {}),
      k = p + '|' + (m || '');
    return C[k] || (C[k] = CH.mini(p, m || ''));
  }
  function moods() {
    const M = ui.g && ui.g.wsbMood;
    if (!M) return;
    const t = T();
    for (const p in M) {
      const s = M[p];
      if (t < s.t0) continue;
      const av = q(`.wgw.ws .wgav[data-p="${p}"]`),
        fc = av && av.querySelector('.chface'),
        ring = av && av.querySelector('.ring');
      if (t >= s.until) {
        delete M[p];
        if (fc && fc.dataset.m) {
          if (window.WSH && WSH.face) WSH.face(fc, face(p), '');
          else fc.innerHTML = face(p);
          delete fc.dataset.m;
        }
        continue;
      }
      if (!fc) continue;
      if (fc.dataset.m !== s.m) {
        if (window.WSH && WSH.face) WSH.face(fc, face(p, s.m), s.m);
        else fc.innerHTML = face(p, s.m);
        fc.dataset.m = s.m;
      }
      const el = t - s.t0;
      if (ring && ring.animate && !RM() && el < 560 && ring.__wsbM !== s.t0) {
        ring.__wsbM = s.t0;
        at(
          ring.animate(
            s.m === 'cheer'
              ? [
                  { transform: 'translateY(0)' },
                  { transform: 'translateY(-8px)', offset: 0.25, easing: 'ease-in' },
                  { transform: 'translateY(0)', offset: 0.5, easing: 'ease-out' },
                  { transform: 'translateY(-4px)', offset: 0.72, easing: 'ease-in' },
                  { transform: 'translateY(0)' },
                ]
              : [
                  { transform: 'scale(1)' },
                  { transform: 'scale(.88)', offset: 0.25, easing: 'ease-out' },
                  { transform: 'scale(1.04)', offset: 0.6, easing: 'ease-in-out' },
                  { transform: 'scale(1)' },
                ],
            { duration: 560, easing: 'ease-out' },
          ),
          el,
        );
      }
    }
  }
  /* hint ring: three pulses with a glow, 2.5 s */
  const HINT_MS = 2500;
  function hintOff() {
    const st = ui.g.wsbHint;
    ui.g.wsbHint = null;
    const h = q('#ws-hint'),
      gl = q('#wsb-glow');
    if (gl) gl.remove();
    if (h && st && !st.keep) {
      if (h.getAnimations)
        h.getAnimations().forEach(x => {
          x.onfinish = x.oncancel = null;
          x.cancel();
        });
      h.setAttribute('visibility', 'hidden');
    }
  }
  function hintApply() {
    const st = ui.g && ui.g.wsbHint;
    if (!st) return;
    const el = T() - st.t0;
    if (el >= HINT_MS) {
      hintOff();
      return;
    }
    const h = q('#ws-hint');
    if (!h) return;
    if (h.getAnimations)
      h.getAnimations().forEach(x => {
        x.onfinish = x.oncancel = null;
        x.cancel();
      });
    h.setAttribute('cx', st.cx);
    h.setAttribute('cy', st.cy);
    h.setAttribute('visibility', 'visible');
    let gl = q('#wsb-glow');
    if (!gl) {
      gl = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      gl.id = 'wsb-glow';
      gl.setAttribute('class', 'wsb-glow');
      gl.setAttribute('r', '.46');
      h.parentNode.insertBefore(gl, h);
    }
    gl.setAttribute('cx', st.cx);
    gl.setAttribute('cy', st.cy);
    if (!h.animate) return;
    const rm = RM(),
      K = [],
      GK = [],
      P = 3,
      seg = 0.92 / P;
    K.push({ opacity: 0, transform: 'scale(1.5)', offset: 0, easing: 'ease-out' });
    GK.push({ opacity: 0, transform: 'scale(1)', offset: 0, easing: 'ease-out' });
    for (let i = 0; i < P; i++) {
      const o = 0.04 + i * seg;
      K.push({ opacity: 1, transform: 'scale(1)', offset: +o.toFixed(4), easing: 'ease-in-out' });
      K.push({
        opacity: 1,
        transform: rm ? 'scale(1)' : 'scale(1.22)',
        offset: +(o + seg * 0.5).toFixed(4),
        easing: 'ease-in-out',
      });
      GK.push({ opacity: 0.1, transform: 'scale(1)', offset: +o.toFixed(4), easing: 'ease-in-out' });
      GK.push({
        opacity: 0.5,
        transform: rm ? 'scale(1)' : 'scale(1.3)',
        offset: +(o + seg * 0.5).toFixed(4),
        easing: 'ease-in-out',
      });
    }
    K.push({ opacity: 1, transform: 'scale(1)', offset: 0.96, easing: 'ease-in' });
    K.push({ opacity: st.keep ? 1 : 0, transform: 'scale(1)', offset: 1 });
    GK.push({ opacity: 0.1, transform: 'scale(1)', offset: 0.96, easing: 'ease-in' });
    GK.push({ opacity: 0, transform: 'scale(1)', offset: 1 });
    if (rm) K[0].transform = 'scale(1)';
    const an = h.animate(K, { duration: HINT_MS, easing: 'linear' });
    an.__wsb = 1;
    at(an, el);
    an.onfinish = () => {
      if (ui.g.wsbHint === st) hintOff();
    };
    at(gl.animate(GK, { duration: HINT_MS, easing: 'linear' }), el);
  }
  function hintNew(h) {
    const cx = h.getAttribute('cx'),
      cy = h.getAttribute('cy');
    ui.g.wsbHint = { cx, cy, t0: T(), keep: false };
    fx('pop', { pitch: 1.5, vol: 1.3 });
    setTimeout(() => fx('plip', { pitch: 1.2, vol: 1.1 }), 90);
    buzz(20);
    hintApply();
  }
  /* wrappers */
  const after0 = G.ws.after;
  G.ws.after = function (g) {
    const fresh = (ui.g.fresh || []).slice();
    const r = after0.apply(this, arguments);
    const F = ui.g.wsbF || (ui.g.wsbF = {}),
      t = T();
    fresh.forEach(({ p, f, prev }) => {
      const mine = f === me && !prev,
        sn = ui.g.wsbSnap;
      let from = null,
        to = null;
      if (mine && sn && sn.w === p.w && t - sn.t < 500) {
        const L = p.w.length - 1;
        to = { x1: p.c + 0.5, y1: p.r + 0.5, x2: p.c + p.dc * L + 0.5, y2: p.r + p.dr * L + 0.5 };
        const G0 = sn.geo,
          d1 = Math.hypot(G0.x1 - to.x1, G0.y1 - to.y1) + Math.hypot(G0.x2 - to.x2, G0.y2 - to.y2),
          d2 = Math.hypot(G0.x2 - to.x1, G0.y2 - to.y1) + Math.hypot(G0.x1 - to.x2, G0.y1 - to.y2);
        from = d1 <= d2 ? G0 : { x1: G0.x2, y1: G0.y2, x2: G0.x1, y2: G0.y1 };
        if (Math.min(d1, d2) < 0.02) from = null;
        ui.g.wsbSnap = null;
      }
      F[p.w] = { t0: t, f, mine, from, to };
      if (!prev) findOnce(g, p, f, mine);
      /* the hinted word was found: the ring goes */
      const st = ui.g.wsbHint;
      if (st && +st.cx === p.c + 0.5 && +st.cy === p.r + 0.5) hintOff();
    });
    for (const w in F) {
      const a = F[w],
        el = t - a.t0;
      if (el >= 400) {
        delete F[w];
        continue;
      }
      findAnim(g, w, a, el);
    }
    moods();
    hintApply();
    return r;
  };
  const act0 = G.ws.act;
  const shown = h => !!h && h.getAttribute('visibility') === 'visible';
  G.ws.act = function (a, t, g) {
    if (a !== 'ws-hint') return act0.apply(this, arguments);
    /* my ring may still be pulsing from the last hint: hide it for the call so a ring shown by the handler is seen as new */
    const h0 = q('#ws-hint'),
      st0 = ui.g.wsbHint,
      was = !!st0 && shown(h0);
    if (was) h0.setAttribute('visibility', 'hidden');
    const r = act0.apply(this, arguments),
      h = q('#ws-hint');
    if (shown(h)) hintNew(h);
    else {
      if (was && h && ui.g.wsbHint === st0) h.setAttribute('visibility', 'visible');
      if (r && r.then)
        r.then(
          () => {
            const h2 = q('#ws-hint');
            if (
              shown(h2) &&
              (!ui.g.wsbHint || ui.g.wsbHint !== st0 || (h2.getAnimations && h2.getAnimations().some(x => !x.__wsb)))
            )
              hintNew(h2);
          },
          () => {},
        );
    }
    return r;
  };
})();
/* 3-2-1 on both phones, and the list card ticks while a race runs */
setInterval(() => {
  const cd = document.getElementById('ws-cd');
  if (cd) {
    const left = +cd.dataset.at - now();
    if (left <= 0) {
      if (!drag) render();
    } else {
      const k = String(Math.ceil(left / 1000));
      if (cd.textContent !== k) {
        cd.textContent = k;
        cd.classList.remove('tick');
        void cd.offsetWidth;
        cd.classList.add('tick');
      }
    }
  }
}, 150);
setInterval(() => {
  if (route.screen !== 'home') return;
  document.querySelectorAll('#view .gcard[data-id]').forEach(el => {
    const g = games.find(x => x.id === el.dataset.id);
    if (!g || g.type !== 'ws' || g.status !== 'active' || !wsTimed(g)) return;
    const sb = el.querySelector('.sb'),
      txt = G.ws.sub(g);
    if (sb && sb.textContent !== txt) sb.textContent = txt;
    el.classList.toggle('wsrun', !!g.endsAt && !wsOver(g));
    el.classList.toggle('wsready', !g.endsAt && !!(g.ready || {})[other(me)] && !(g.ready || {})[me]);
  });
}, 1000);
/* clocks tick once a second (no transitions on the ring) */
setInterval(() => {
  const el = document.getElementById('ws-timer');
  if (el && !(window.WSD && WSD.clock)) el.textContent = fmt(now() - +el.dataset.start);
  const ring = document.getElementById('ws-ring');
  if (ring && ring.dataset.end && !(window.WSD && WSD.clock)) {
    const T = +ring.dataset.total,
      left = Math.max(0, +ring.dataset.end - now()),
      C = 2 * Math.PI * 16,
      s = Math.ceil(left / 1000);
    ring.querySelector('.arc').setAttribute('stroke-dashoffset', (C * (1 - left / T)).toFixed(2));
    ring.querySelector('b').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    ring.classList.toggle('low', left <= 30000);
  }
  const g = cur();
  if (g && g.type === 'ws' && g.status === 'active' && wsOver(g) && me && ui.g.ending !== g.id) {
    ui.g.ending = g.id;
    if (!drag) render();
    wsFinish(g);
  }
}, 1000);
