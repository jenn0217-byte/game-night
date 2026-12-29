/* Word Search: the packs from the Shop */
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
            'TOKYO SUSHI RAMEN KIMONO TEMPLE BLOSSOM ORIGAMI LANTERN NOODLES FUJI KOI BULLET TRAIN MATCHA BENTO',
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
    OLD_PACK_NAMES = { 'bp-xmas': 'Christmas pack', 'bp-cozy': 'Cozy pack', 'bp-adv': 'Adventure pack' };
  for (const [gn, t] of WORD_SEARCH_GROUPS) {
    if (FREE[gn]) Object.assign(t, FREE[gn]);
  }
  const bi = WORD_SEARCH_GROUPS.findIndex(([gn]) => gn === 'Bonus packs');
  const old = bi >= 0 ? WORD_SEARCH_GROUPS.splice(bi, 1)[0][1] : {};
  Object.assign(old, FIX);
  const byPack = {};
  for (const [k, v] of Object.entries(old)) {
    const p = WORD_SEARCH_PACK[k] || '';
    (byPack[p] = byPack[p] || {})[k] = v;
  }
  for (const p of Object.keys(OLD_PACK_NAMES)) if (byPack[p]) WORD_SEARCH_GROUPS.push([OLD_PACK_NAMES[p], byPack[p]]);
  Object.assign(WORD_SEARCH_PACK, {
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
  for (const g of NEW) WORD_SEARCH_GROUPS.push(g);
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
  Object.assign(WORD_SEARCH_PACK, {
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
  for (const g of NEW) WORD_SEARCH_GROUPS.push(g);
})();
