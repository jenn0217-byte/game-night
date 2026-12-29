/*
 * Heads Up on ONE phone, passed around the room. The guesser holds the phone on their forehead,
 * screen facing out. Others give clues. Tilt down = got it, tilt up = pass (or tap the right / left
 * half). 60 s each, everyone takes a turn. Same word decks as the TV game. Pays coins like any game
 * (one record in the room history).
 */
(function () {
  const BANK = {
    Animals: [
      'Penguin',
      'Kangaroo',
      'Giraffe',
      'Octopus',
      'Sloth',
      'Flamingo',
      'Elephant',
      'Monkey',
      'Chicken',
      'Snake',
      'Frog',
      'Horse',
      'Bunny',
      'Squirrel',
      'Bat',
      'Owl',
      'Crab',
      'Shark',
      'Dolphin',
      'Turtle',
      'Lion',
      'Bear',
      'Koala',
      'Peacock',
      'Gorilla',
      'Duck',
      'Goat',
      'Pig',
      'Cow',
      'Camel',
      'Seal',
      'Hedgehog',
      'Raccoon',
      'Skunk',
      'Spider',
      'Bee',
      'Butterfly',
      'Mosquito',
      'Worm',
      'Parrot',
      'Chameleon',
      'Jellyfish',
      'Pelican',
      'Llama',
      'Woodpecker',
      'Ostrich',
      'Zebra',
      'Hippo',
      'Rhino',
      'Cheetah',
      'Panda',
      'Polar bear',
      'Walrus',
      'Beaver',
      'Moose',
      'Reindeer',
      'Lobster',
      'Starfish',
      'Seahorse',
      'Whale',
      'Puppy',
      'Kitten',
      'Hamster',
      'Goldfish',
      'Mouse',
      'Rooster',
      'Turkey',
      'Swan',
      'Eagle',
      'Vulture',
      'Hummingbird',
      'Ladybug',
      'Ant',
      'Grasshopper',
      'Scorpion',
      'Crocodile',
      'Alligator',
      'Lizard',
      'Tortoise',
      'Porcupine',
      'Armadillo',
      'Otter',
      'Platypus',
      'Meerkat',
      'Lemur',
      'Toucan',
      'Fox',
      'Wolf',
      'Deer',
      'Camel spider',
      'Bald eagle',
      'Iguana',
      'Narwhal',
      'Manatee',
      'Stingray',
      'Orangutan',
      'Kiwi bird',
      'Praying mantis',
      'Chipmunk',
      'Snail',
      'Caterpillar',
      'Donkey',
    ],
    Actions: [
      'Brushing teeth',
      'Surfing',
      'Bowling',
      'Juggling',
      'Skydiving',
      'Ice skating',
      'Knitting',
      'Rowing a boat',
      'Fishing',
      'Doing laundry',
      'Walking a dog',
      'Changing a diaper',
      'Building a snowman',
      'Riding a horse',
      'Playing guitar',
      'Playing drums',
      'Doing yoga',
      'Lifting weights',
      'Karate',
      'Taking a selfie',
      'Sneezing',
      'Yawning',
      'Crying at a movie',
      'Hiccups',
      'Getting a shot',
      'Opening a stuck jar',
      'Parallel parking',
      'Running late',
      'Baking a cake',
      'Flipping pancakes',
      'Mopping',
      'Painting nails',
      'Blowing bubbles',
      'Climbing a ladder',
      'Swatting a fly',
      'Doing the worm',
      'Folding a fitted sheet',
      'Assembling IKEA furniture',
      'Texting',
      'Whistling',
      'Ironing a shirt',
      'Shoveling snow',
      'Wrapping a present',
      'Decorating a tree',
      'Hanging lights',
      'Sledding',
      'Tying shoes',
      'Sword fighting',
      'Rock climbing',
      'Golfing',
      'Swimming',
      'Diving',
      'Singing karaoke',
      'Conducting an orchestra',
      'Playing piano',
      'Typing',
      'Eating spaghetti',
      'Drinking through a straw',
      'Blowing out candles',
      'Peeling a banana',
      'Making a snow angel',
      'Hailing a taxi',
      'Stepping on a Lego',
      'Chopping wood',
      'Milking a cow',
      'Riding a roller coaster',
      'Waving goodbye',
      'Sleepwalking',
      'Tightrope walking',
      'Changing a light bulb',
      'Shaking a snow globe',
      'Hula hooping',
      'Jumping rope',
      'Sweeping the floor',
      'Doing the splits',
      'Playing the violin',
      'Putting on a sweater',
      'Threading a needle',
      'Walking on the Moon',
      'Walking in high heels',
      'Sneaking past a guard',
      'Pumping gas',
      'Shuffling cards',
      'Rowing against the wind',
      'Playing air guitar',
      'Directing traffic',
      'Making a paper airplane',
      'Trying to stay awake',
      'Pushing a shopping cart',
      'Doing a cannonball',
      'Opening an umbrella',
      'Popping a balloon',
    ],
    Jobs: [
      'Firefighter',
      'Dentist',
      'Chef',
      'Pilot',
      'Astronaut',
      'Magician',
      'Mail carrier',
      'Lifeguard',
      'Hairdresser',
      'Barista',
      'Nurse',
      'Teacher',
      'Police officer',
      'Zookeeper',
      'Construction worker',
      'Scientist',
      'Cowboy',
      'Pirate',
      'Librarian',
      'Waiter',
      'Photographer',
      'Plumber',
      'Farmer',
      'Clown',
      'Mime',
      'Ballerina',
      'Referee',
      'Judge',
      'Doctor',
      'News anchor',
      'DJ',
      'Weather reporter',
      'Personal trainer',
      'Tattoo artist',
      'Crossing guard',
      'Bus driver',
      'Mechanic',
      'Electrician',
      'Carpenter',
      'Veterinarian',
      'Surgeon',
      'Lawyer',
      'Cashier',
      'Baker',
      'Butcher',
      'Florist',
      'Gardener',
      'Painter',
      'Sculptor',
      'Singer',
      'Actor',
      'Comedian',
      'Dancer',
      'Author',
      'Reporter',
      'Detective',
      'Spy',
      'Soldier',
      'Sailor',
      'Flight attendant',
      'Taxi driver',
      'Truck driver',
      'Delivery driver',
      'Janitor',
      'Security guard',
      'Park ranger',
      'Coach',
      'Cheerleader',
      'Tour guide',
      'Santa',
      'Elf',
      'Lumberjack',
      'Beekeeper',
      'Fisherman',
      'Window washer',
      'Astronomer',
      'Dog groomer',
      'Ice cream truck driver',
      'Movie director',
      'Race car driver',
      'Swim teacher',
      'Archaeologist',
      'Stunt double',
      'Tailor',
      'Umpire',
      'Auctioneer',
      'Dog walker',
      'Wedding planner',
      'Train conductor',
      'Firework expert',
      'Ventriloquist',
    ],
    'At home': [
      'Vacuum',
      'Toaster',
      'Blender',
      'Microwave',
      'Washing machine',
      'Shower',
      'Ceiling fan',
      'Alarm clock',
      'Remote control',
      'Blanket fort',
      'Bunk bed',
      'Fridge',
      'Stuck drawer',
      'Squeaky door',
      'Doorbell',
      'Smoke alarm',
      'Litter box',
      'Houseplant',
      'Fish tank',
      'Night light',
      'Hair dryer',
      'Curling iron',
      'Toothpaste',
      'Shower curtain',
      'Junk drawer',
      'Laundry basket',
      'Bean bag',
      'Lava lamp',
      'Welcome mat',
      'Toilet plunger',
      'Air fryer',
      'Couch',
      'Recliner',
      'Lamp',
      'Bookshelf',
      'Coffee maker',
      'Dishwasher',
      'Oven',
      'Stove',
      'Kettle',
      'Can opener',
      'Cutting board',
      'Spatula',
      'Rolling pin',
      'Oven mitt',
      'Ironing board',
      'Broom',
      'Dustpan',
      'Mop bucket',
      'Trash can',
      'Recycling bin',
      'Mailbox',
      'Garage door',
      'Stairs',
      'Closet',
      'Mirror',
      'Hamper',
      'Pillow',
      'Comforter',
      'Crib',
      'Rocking chair',
      'Piano',
      'Christmas tree',
      'Fireplace',
      'Thermostat',
      'Light switch',
      'Extension cord',
      'Phone charger',
      'Wi-Fi router',
      'Game console',
      'Toilet paper',
      'Shoe rack',
      'Remote with dead batteries',
      'Coat hanger',
      'Garden hose',
      'Picture frame',
      'Board game closet',
      'Lawn mower',
      'Leaky faucet',
      'Cookie jar',
      'Spare key',
      'Sock drawer',
      'Step stool',
      'Tape measure',
      'Snooze button',
      'Ice cube tray',
      'Hammock',
    ],
    Food: [
      'Spaghetti',
      'Taco',
      'Hot dog',
      'Ice cream cone',
      'Corn on the cob',
      'Popcorn',
      'Sushi',
      'Lemon',
      'Watermelon',
      'Pizza',
      'Cotton candy',
      'Pancakes',
      'Burrito',
      'Cereal',
      'Soup',
      'Bubble gum',
      'Hot sauce',
      'Marshmallow',
      'Pickle',
      'Birthday cake',
      'Coffee',
      'Banana',
      'Waffle',
      'Lollipop',
      'Jell-O',
      'Pretzel',
      'Ramen',
      'Nachos',
      'Boba tea',
      'Cheeseburger',
      'French fries',
      'Chicken nuggets',
      'Mac and cheese',
      'Grilled cheese',
      'Peanut butter and jelly',
      'Bacon',
      'Eggs',
      'Toast',
      'Bagel',
      'Donut',
      'Cupcake',
      'Cookie',
      'Brownie',
      'Apple pie',
      'Cheesecake',
      "S'mores",
      'Candy cane',
      'Gingerbread man',
      'Hot chocolate',
      'Eggnog',
      'Fruitcake',
      'Mashed potatoes',
      'Cranberry sauce',
      'Corn dog',
      'Fried chicken',
      'Lobster',
      'Salad',
      'Broccoli',
      'Carrot',
      'Onion',
      'Garlic',
      'Avocado',
      'Pineapple',
      'Strawberry',
      'Grapes',
      'Coconut',
      'Popsicle',
      'Milkshake',
      'Lemonade',
      'Smoothie',
      'Fortune cookie',
      'Banana split',
      'Sushi roll',
      'Fish sticks',
      'Chips and salsa',
      'Guacamole',
      'Lasagna',
      'Egg roll',
      'Funnel cake',
      'Snow cone',
      'Trail mix',
      'Baked potato',
      'Garlic bread',
      'Chicken wings',
      'Omelet',
      'Peach cobbler',
      'Meatballs',
      'Onion rings',
      'Whipped cream',
      'Oatmeal',
    ],
    'Cat life': [
      'Zoomies',
      'Knocking a cup off the table',
      'Hairball',
      'Sitting in a box',
      'Chasing a laser pointer',
      'Kneading biscuits',
      'Meowing at 3 a.m.',
      'Hiding under the bed',
      'Bath time',
      'Vet visit',
      'Catnip',
      'Scratching the couch',
      'Bird watching',
      'Sunbeam nap',
      'Chasing its tail',
      'Slow blink',
      'Stuck in a tree',
      'Hissing at a cucumber',
      'Litter box',
      'Scratching post',
      'Cardboard box',
      'Cat tree',
      'Treat bag',
      'Purring',
      'Napping in the laundry',
      'Sitting on the keyboard',
      'Staring at a wall',
      'Meowing at the door',
      'Ignoring its name',
      'Chasing a bug',
      'Sleeping in a sink',
      'Hiding presents under the tree',
      'Climbing the Christmas tree',
      'Batting an ornament',
      'Stealing a hair tie',
      'Licking a paw',
      'Loafing',
      'The belly rub trap',
      'Tail flick',
      'Head bump',
      'Ear scratches',
      'Wet food time',
      'Empty food bowl',
      'Cat grass',
      'Feather wand',
      'Crinkle ball',
      'Bird on TV',
      'Chirping at birds',
      'Getting stuck in a bag',
      'Cat in a sweater',
      'Sleeping on your head',
      'Hunting a sock',
      'Playing with a ribbon',
      'Lavi',
      'Pouncing on your feet',
      'Making a mess of the yarn',
      'Hiding in a paper bag',
      'Refusing the new expensive bed',
      'Sleeping on clean laundry',
      'Chasing the red dot',
      'Drinking from the faucet',
      'Swatting a curtain',
      'Watching you sleep',
      'Climbing the curtains',
      'Rolling on the floor',
      'Sniffing your shoes',
      'Yelling at a closed door',
      'Sitting on your book',
      'Zoomies after the litter box',
      'Rubbing on your leg',
      'Falling off the couch',
      'Chasing a fly',
      'Showing its belly',
      'Puffing up its tail',
      'Riding the robot vacuum',
      'Ignoring the new toy',
      'Guarding the stairs',
    ],
    Christmas: [
      'Wrapping presents',
      'Decorating the tree',
      'Reindeer',
      'Hanging stockings',
      'Ugly sweater',
      'Sledding',
      'Gingerbread house',
      'Caroling',
      'Santa down the chimney',
      'Untangling lights',
      'Hot cocoa',
      'Mistletoe',
      "Opening a gift you don't like",
      'Snow angel',
      'Nutcracker',
      'Elf',
      'Candy cane',
      'Snowman',
      'Wrapping paper',
      'Christmas lights',
      'Fruitcake',
      'Rudolph',
      'Frosty the Snowman',
      'Christmas morning',
      'Sleigh bells',
      'North Pole',
      "Santa's workshop",
      'Milk and cookies',
      'Advent calendar',
      'Tinsel',
      'Ornament',
      'Star on top of the tree',
      'Wreath',
      'Eggnog',
      'Fireplace',
      'Pajamas on Christmas',
      'Kissing under the mistletoe',
      'Christmas movie marathon',
      'Mall Santa',
      'Writing a letter to Santa',
      'Ice skating',
      'Building a snowman',
      'Shaking a present',
      'Stuck in the chimney',
      'Reindeer games',
      'Sugar cookies',
      'Christmas dinner',
      'Snowflake',
      'Mittens',
      'Jingle bells',
      'The Grinch',
      'Fighting over the last cookie',
      'Regifting',
      'Waking up too early',
      'Hiding presents',
      'Secret Santa',
      'Christmas carols',
      'Snow day',
      "Santa's naughty list",
      'The Elf on the Shelf',
      'Opening one present on Christmas Eve',
      'Turkey leftovers',
      'Nap after dinner',
      'Kids tearing paper',
      'Family photo',
      'Hanging a wreath',
      'Snowball fight',
      'Gift bag',
      'Peppermint bark',
      'Matching pajamas',
      'Leaving out carrots for the reindeer',
      'Untying a big bow',
      'Running out of tape',
      'Building a gingerbread house',
      'The Nutcracker ballet',
      'Christmas card',
      'Snow globe',
      'Toy train',
      'Candy cane hunt',
      'Baking cookies',
      'Mrs. Claus',
      'Sleigh ride',
    ],
    Halloween: [
      'Zombie',
      'Vampire',
      'Mummy',
      'Werewolf',
      'Carving a pumpkin',
      'Haunted house',
      'Witch on a broom',
      'Ghost',
      'Black cat',
      'Scarecrow',
      'Dancing skeleton',
      'Jump scare',
      'Bobbing for apples',
      'Candy corn',
      'Spider web',
      'Monster',
      'Trick or treat',
      'Jack-o-lantern',
      'Costume party',
      'Graveyard',
      'Frankenstein',
      'Pumpkin patch',
      'Hayride',
      'Corn maze',
      'Candy bucket',
      'Full-size candy bar',
      'Fog machine',
      'Glow stick',
      'Cauldron',
      'Magic wand',
      'Potion',
      'Crystal ball',
      'Fortune teller',
      'Full moon',
      'Coffin',
      'Tombstone',
      'Creaky stairs',
      'Cobweb',
      'Eyeball',
      'Slime',
      'Spell book',
      'Ghost story',
      'Scary movie',
      'Superhero costume',
      'Princess costume',
      'Pirate costume',
      'Bedsheet ghost',
      'Caramel apple',
      'Monster mash',
      'Zombie walk',
      'Pumpkin pie',
      'Owl hoot',
      'Headless horseman',
      'Dracula',
      'Casper the ghost',
      'Candy trade',
      'Sugar rush',
      'Porch light',
      'Witch hat',
      'Creepy doll',
      'Flashlight under the chin',
      'Howling wind',
      'Trick-or-treat bag',
      'Hayride at night',
      'Bat',
      'Haunted mansion',
      'Rubber mask',
      'Fake blood',
      'Apple cider',
      'Pumpkin seeds',
      'Candle in a pumpkin',
      'Face paint',
      'Giant spider',
      'Ghost town',
      'Owl',
      'Vampire teeth',
      'Wizard',
      'Mad scientist',
      'Thriller dance',
      'Raven',
      'Potion bottle',
      'Costume contest',
      'Creaking door',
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
      'Monsters, Inc.',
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
      'Lilo & Stitch',
      'Mulan',
      'Hercules',
      'Brave',
      'Turning Red',
      'How to Train Your Dragon',
      'The Lego Movie',
      'Sing',
      'Trolls',
      'The Karate Kid',
      "Ferris Bueller's Day Off",
      'Babe',
      'Free Willy',
      'Space Jam',
      'Enchanted',
      'Mrs. Doubtfire',
      'School of Rock',
      'The Goonies',
      'Dirty Dancing',
    ],
    'Harry Potter': [
      'Hermione Granger',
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
      'Neville Longbottom',
      'Professor McGonagall',
      'Bellatrix',
      'Fred and George',
      'Ginny Weasley',
      'Hogwarts',
      'Hogwarts Express',
      'Platform 9¾',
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
      'Horcrux',
      'Nearly Headless Nick',
      'Whomping Willow',
      'Flying broomstick',
      'Polyjuice Potion',
      'Mandrake',
      'Floo powder',
      'Fluffy the three-headed dog',
      "Bertie Bott's jelly beans",
      'The Knight Bus',
      'Moaning Myrtle',
      'The Triwizard Tournament',
      'The Great Hall',
      "Harry's scar",
      'Time-Turner',
      'The Mirror of Erised',
      'Professor Umbridge',
      'Mad-Eye Moody',
      'Remus Lupin',
      'Cornelius Fudge',
      'Aunt Marge floating away',
      'Dudley Dursley',
      'The cupboard under the stairs',
      'Ollivanders',
      'Honeydukes',
      'Crookshanks',
      'Scabbers',
      'Buckbeak',
      'Nagini',
      'Fawkes the phoenix',
      'Aragog the spider',
      'The Deathly Hallows',
      'Wizard chess',
      'Gillyweed',
      "Sorcerer's Stone",
      'Pensieve',
      'Accio',
      'The Weasley sweater',
    ],
    'Universal Studios': [
      'Universal Studios',
      'Roller coaster',
      'Theme park map',
      'Churros',
      'Giant turkey leg',
      'Souvenir shop',
      'Waiting in line',
      'Getting soaked',
      'Studio tour',
      'Velociraptor',
      'T-Rex',
      'Minions',
      'Despicable Me ride',
      'Gru',
      'Shrek',
      'Donkey',
      'Puss in Boots',
      'King Kong',
      'The Mummy',
      'E.T. flying bike',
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
      'Halloween Horror Nights',
      'Fast and Furious',
      'Kung Fu Panda',
      'Trolls',
      'Secret Life of Pets',
      'Water ride poncho',
      'Ride photo',
      'Front row seat',
      'Hands up on the drop',
      'Character parade',
      'Express Pass',
      'Epic Universe',
      'VelociCoaster',
      "Hagrid's motorbike ride",
      'Hogwarts Express',
      'Wand shop',
      'Toothless',
      'Hiccup',
      'Princess Peach',
      'Yoshi',
      'Bowser',
      'Donkey Kong',
      'Luigi',
      'Toadstool Cafe',
      'Jurassic Park gates',
      'Blue the raptor',
      'Bart Simpson',
      "Frankenstein's monster",
      'Bride of Frankenstein',
      'The Wolf Man',
      'Single rider line',
      'Ride lockers',
      'Tired feet',
      'Sunscreen',
      'Park bench nap',
      'Fireworks',
      'Lost in the gift shop',
      'Souvenir cup',
      'Spinning teacups',
      'Wet shoes',
      'Photo with a character',
      'Bumblebee',
      'Betty Boop',
      'Popeye',
      'The Cat in the Hat',
      'The Grinch',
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
      'The finger snap',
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
      'Falcon',
      'Winter Soldier',
      'War Machine',
      'Ms. Marvel',
      'She-Hulk',
      'Moon Knight',
      'Shang-Chi',
      'Doctor Doom',
      'Doctor Octopus',
      'Magneto',
      'Professor X',
      'Cyclops',
      'Mystique',
      'Rogue',
      'Beast',
      'Human Torch',
      'The Thing',
      'Invisible Woman',
      'Mister Fantastic',
      'Silver Surfer',
      'Galactus',
      'Ultron',
      'Hela',
      'Korg',
      'Nebula',
      'Mantis',
      'Yondu',
      'Wong',
      'Peggy Carter',
      'Miles Morales',
      'Mary Jane',
      'J. Jonah Jameson',
      'The Daily Bugle',
      'Stark Tower',
      'The Vibranium suit',
      'Multiverse',
    ],
    'Sports and games': [
      'Basketball',
      'Soccer',
      'Baseball',
      'Football',
      'Tennis',
      'Golf',
      'Hockey',
      'Volleyball',
      'Ping pong',
      'Bowling',
      'Archery',
      'Gymnastics',
      'Figure skating',
      'Skateboarding',
      'Snowboarding',
      'Surfing',
      'Swimming',
      'High jump',
      'Pole vault',
      'Relay race',
      'Marathon',
      'Tug-of-war',
      'Dodgeball',
      'Kickball',
      'Hopscotch',
      'Hide and seek',
      'Tag',
      'Musical chairs',
      'Limbo',
      'Three-legged race',
      'Sack race',
      'Tic-tac-toe',
      'Chess',
      'Checkers',
      'Dominoes',
      'Bingo',
      'Darts',
      'Pool',
      'Air hockey',
      'Pinball',
      'Foosball',
      'Mini golf',
      'Cornhole',
      'Horseshoes',
      'Frisbee',
      'Yo-yo',
      'Jenga',
      'Twister',
      'Monopoly',
      'Scrabble',
      'Charades',
      'Rock paper scissors',
      'Thumb war',
      'Arm wrestling',
      'Go Fish',
      'Solitaire',
      'Poker',
      'Crossword puzzle',
      'Jigsaw puzzle',
      "Rubik's Cube",
      'Video game boss',
      'Slam dunk',
      'Home run',
      'Touchdown dance',
      'Penalty kick',
      'Hole in one',
      'Strike',
      'Free throw',
      'The wave',
      'Cheerleader pyramid',
      'Referee whistle',
      'Halftime show',
      'Gold medal',
      'Trophy',
      'Water bottle flip',
      'Team huddle',
      'Belly flop',
      'Bike race',
      'Karate chop',
      'Sumo wrestling',
      'Fencing',
      'Wrestling',
    ],
    Places: [
      'Beach',
      'Airport',
      'Library',
      'Grocery store',
      'Movie theater',
      'Zoo',
      'Aquarium',
      'Museum',
      'Amusement park',
      'Water park',
      'Playground',
      'School bus',
      'Classroom',
      'Gym',
      'Hospital',
      'Dentist office',
      'Hair salon',
      'Car wash',
      'Gas station',
      'Drive-thru',
      'Coffee shop',
      'Bakery',
      'Pizza place',
      'Ice cream shop',
      'Toy store',
      'Pet store',
      'Farm',
      'Campground',
      'Cave',
      'Desert island',
      'Volcano',
      'Rainforest',
      'North Pole',
      'Outer space',
      'The Moon',
      'Submarine',
      'Cruise ship',
      'Pirate ship',
      'Castle',
      'Haunted house',
      'Treehouse',
      'Elevator',
      'Escalator',
      'Rooftop',
      'Basement',
      'Attic',
      'Bowling alley',
      'Ice rink',
      'Football stadium',
      'Circus tent',
      'County fair',
      'Farmers market',
      'Post office',
      'Bank vault',
      'Police station',
      'Fire station',
      'Train station',
      'Subway',
      'Hotel lobby',
      'Swimming pool',
      'Ski lodge',
      'Lighthouse',
      'Wedding',
      'Laundromat',
      'Eiffel Tower',
      'Statue of Liberty',
      'Grand Canyon',
      'Niagara Falls',
      'Great Wall of China',
      'Pyramids',
      'Hollywood',
      'Las Vegas',
      'Hawaii',
      'Paris',
      'New York City',
      'Mount Everest',
      'The White House',
      'Times Square',
      'London',
      'Egypt',
    ],
  };
  const KEY = 'gn-hu1',
    ROUND = 60;
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const sfx = k => {
    playSound(k);
  };
  const myName = () => {
    try {
      return nameOf(me) || 'Me';
    } catch (_) {
      return 'Me';
    }
  };
  let state = null,
    element = null,
    roundTimer = 0,
    raf = 0,
    tilt = null;
  function load() {
    return Saved.json(KEY, {});
  }
  function save(o) {
    attempt(() => Saved.set(KEY, JSON.stringify(Object.assign(load(), o))));
  }
  function close() {
    stopTilt();
    clearInterval(roundTimer);
    cancelAnimationFrame(raf);
    if (element) element.remove();
    element = null;
    state = null;
    document.documentElement.classList.remove('hu1on');
  }
  function shell() {
    if (element) return element;
    element = document.createElement('div');
    element.className = 'hu1';
    document.body.appendChild(element);
    document.documentElement.classList.add('hu1on');
    element.addEventListener('click', onClick);
    return element;
  }
  function open() {
    const L = load();
    const mine = myName();
    let names = (L.names || []).filter(Boolean);
    if (!names.length) names = [mine, ''];
    if (names[0] !== mine) {
      names = [mine, ...names.filter(n => n !== mine)];
    }
    state = { phase: 'setup', names: names.slice(0, 8), cat: BANK[L.cat] ? L.cat : 'Animals', rounds: L.rounds || 1 };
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
    'Sports and games': ['🏆', '#0E8C99', '#5CC7CF'],
    Places: ['🗺️', '#2B8A5B', '#6BC79A'],
  };
  const HERO = `<svg viewBox="0 0 100 110" class="huhero"><defs><linearGradient id="hhr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0505F"/><stop offset="1" stop-color="#A50E22"/></linearGradient><linearGradient id="hhg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE58A"/><stop offset="1" stop-color="#D9A21E"/></linearGradient></defs><path d="M50 4C24 4 10 22 10 48c0 26 12 46 24 54l16 6 16-6c12-8 24-28 24-54C90 22 76 4 50 4z" fill="url(#hhr)" stroke="#5a0610" stroke-width="3"/><path d="M50 22c-16 0-26 10-26 26 0 6 1 12 3 18l9 22 14 6 14-6 9-22c2-6 3-12 3-18 0-16-10-26-26-26z" fill="url(#hhg)" stroke="#7a5200" stroke-width="2.5"/><path d="M30 50l16 5-2 6-15-4z M70 50l-16 5 2 6 15-4z" fill="#7FF6FF" stroke="#0a6f86" stroke-width="1.5"/><path d="M40 80h20M43 87h14" stroke="#7a5200" stroke-width="3" stroke-linecap="round"/><path d="M28 34c6-8 14-11 22-11" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5" fill="none"/></svg>`;
  const deckOf = cat => DECK[cat] || ['🃏', '#1F8BFF', '#6BB5FF'],
    ico = cat => (cat === 'Marvel' ? HERO : `<i>${deckOf(cat)[0]}</i>`);
  const deckCard = (cat, on) => {
    const [, c, c2] = deckOf(cat);
    return `<button class="hudk ${on ? 'on' : ''}" style="--c:${c};--c2:${c2}" data-h="cat" data-c="${esc(cat)}"><div class="face"><span class="hugloss"></span><div class="oval">${ico(cat)}</div><b class="${cat.length > 12 ? 'lg' : ''}">${esc(cat)}</b></div></button>`;
  };
  const COLS = ['#1F6BFF', '#FF2D87', '#22A653', '#F5821F', '#8E44C9', '#16B2C6', '#E5322B', '#F7C51E'];
  const face = (i, big) => {
    const n = String(state.names[i] || '?');
    return `<span class="hu1f${big ? ' big' : ''}" style="--c:${COLS[i % 8]}">${esc(n.slice(0, 1).toUpperCase())}</span>`;
  };
  const wk = w => {
    const parts = w.split(/\s+/),
      mx = Math.max(...parts.map(part => part.length), 1),
      k1 = Math.min(22, 84 / (0.68 * Math.max(w.length, 1)));
    return k1 >= 10 ? k1 : Math.min(15, 84 / (0.68 * mx), 27 / parts.length);
  };
  function head(inner, rdy) {
    const [, d, d2] = deckOf(state.cat);
    return `<div class="huhead v2 v3 hx4${rdy ? ' rdy' : ''}" style="--d:${d};--d2:${d2}" data-h="tap"><div class="hurot${state.flip ? ' f' : ''}">${inner}</div></div>`;
  }
  function draw() {
    if (!element) return;
    const phase = state.phase;
    element.dataset.ph = phase;
    element.classList.toggle('hu1g', phase === 'count' || phase === 'act');
    if (phase === 'setup') {
      const cats = Object.keys(BANK);
      element.innerHTML = `<div class="hu1in"><button class="hu1x" data-h="x" aria-label="Close">✕</button><div class="hxph">
    <h3>Heads Up</h3><p class="sub">One phone, passed around the room. No TV needed.</p>
    <div class="hu1box"><div class="hu1lbl">Who's playing?</div>${state.names.map((n, i) => `<div class="hu1prow">${face(i)}<input data-i="${i}" maxlength="14" placeholder="Name" value="${esc(n)}">${state.names.length > 2 ? `<button data-h="rm" data-i="${i}" aria-label="Remove">✕</button>` : ''}</div>`).join('')}
    ${state.names.length < 8 ? '<button class="hu1add" data-h="add">+ Add a player</button>' : ''}</div>
    <h3 class="hu1h">Pick a deck</h3><div class="hxmini">${cats.map(cat => deckCard(cat, cat === state.cat)).join('')}</div>
    <p class="sub">Turns each (60 seconds)</p><div class="hxseg">${[1, 2, 3].map(r => `<button class="${r === state.rounds ? 'on' : ''}" data-h="rd" data-r="${r}">${r}</button>`).join('')}</div>
    <button class="hxbtn p" data-h="start">Start</button></div></div>`;
      element.querySelectorAll('.hu1prow input').forEach(element =>
        element.addEventListener('input', () => {
          state.names[+element.dataset.i] = element.value;
          const sibling = element.previousElementSibling;
          if (sibling) sibling.textContent = (element.value || '?').slice(0, 1).toUpperCase();
        }),
      );
      return;
    }
    if (phase === 'pass') {
      const n = state.order[state.turn],
        [e] = deckOf(state.cat);
      element.innerHTML = `<div class="hu1in"><button class="hu1x" data-h="quit" aria-label="Stop">✕</button><div class="hxph hu1mid">
    <p class="sub">Turn ${state.turn + 1} of ${state.order.length} · ${e} ${esc(state.cat)}</p>
    <div class="hxcard">${face(n, 1)}<span>Pass the phone to</span><b class="hu1nm">${esc(state.names[n])}</b><span>Hold it sideways on your forehead, screen facing out. Everyone else gives clues, no saying the word!</span></div>
    <div class="hu1tips"><div><b>⬇️ Tilt down</b><span>Got it</span></div><div><b>⬆️ Tilt up</b><span>Pass</span></div></div>
    <button class="hxbtn p" data-h="ready">I'm ready</button><p class="sub">No tilt? The others tap the right side for Got it, the left side for Pass.</p></div></div>`;
      return;
    }
    if (phase === 'count') {
      const [e] = deckOf(state.cat);
      element.innerHTML = head(
        `<div class="hdeck">${e} ${esc(state.cat)}</div><div class="hw rd">Place on forehead</div><i class="hucd">${state.cd}</i><div class="hsub">${esc(state.names[state.order[state.turn]])}, hold the phone sideways, screen facing out.</div>`,
        1,
      );
      return;
    }
    if (phase === 'act') {
      element.innerHTML = head(
        `<div class="htm">1:00</div><div class="hw"></div><div class="hsub">Tilt down: got it · Tilt up: pass</div><div class="hn">0 right</div><div class="hu1fl"></div>`,
      );
      word();
      return;
    }
    if (phase === 'done') {
      const n = state.order[state.turn],
        log = state.log,
        count = log.filter(x => x.ok).length;
      element.innerHTML = `<div class="hu1in"><div class="hxph hu1mid"><div class="hxcard">${face(n, 1)}<b>${esc(state.names[n])} got ${count}!</b><span>${state.turn + 1 < state.order.length ? 'Next up: ' + esc(state.names[state.order[state.turn + 1]]) : 'That was the last turn'}</span></div>
    <div class="hxrec">${log.map(x => `<span class="${x.ok ? '' : 'x'}">${x.ok ? '✓' : '✗'} ${esc(x.w)}</span>`).join('') || '<span class="x">No cards this time</span>'}</div>
    <button class="hxbtn p" data-h="next">${state.turn + 1 < state.order.length ? 'Pass to ' + esc(state.names[state.order[state.turn + 1]]) : 'See who won'}</button></div></div>`;
      return;
    }
    if (phase === 'end') {
      const r = state.names.map((n, i) => ({ n, i, s: state.score[i] })).sort((a, b) => b.s - a.s),
        top = r[0].s,
        tie = r.filter(x => x.s === top).length > 1;
      element.innerHTML = `<div class="hu1in"><div class="hxph hu1mid"><div class="hu1crown">${tie ? '🤝' : '👑'}</div><div class="hxcard">${tie ? '' : face(r[0].i, 1)}<b>${tie ? 'It’s a tie!' : esc(r[0].n) + ' won!'}</b><span class="big">${top}</span><span>${top === 1 ? 'card' : 'cards'}</span></div>
    <div class="hu1rank">${r.map((x, k) => `<div class="${x.s === top ? 'top' : ''}"><em>${k + 1}</em>${face(x.i)}<b>${esc(x.n)}</b><strong>${x.s}</strong></div>`).join('')}</div>
    <button class="hxbtn p" data-h="again">Play again</button><button class="hu1lnk" data-h="x">Done</button></div></div>`;
      return;
    }
  }
  function rot() {
    const p = element && element.querySelector('.hurot');
    if (p) p.classList.toggle('f', !!state.flip);
  }
  /* game */
  function onClick(event) {
    const button = event.target.closest('[data-h]');
    if (!button) return;
    const height = button.dataset.h;
    if (height === 'x') {
      sfx('tap');
      close();
      return;
    }
    if (height === 'quit') {
      sfx('tap');
      state.phase = 'setup';
      draw();
      return;
    }
    if (height === 'add') {
      state.names.push('');
      sfx('tap');
      draw();
      const ins = element.querySelectorAll('.hu1prow input');
      if (ins.length) ins[ins.length - 1].focus();
      return;
    }
    if (height === 'rm') {
      state.names.splice(+button.dataset.i, 1);
      sfx('tap');
      draw();
      return;
    }
    if (height === 'cat') {
      state.cat = button.dataset.c;
      sfx('tap');
      draw();
      return;
    }
    if (height === 'rd') {
      state.rounds = +button.dataset.r;
      sfx('tap');
      draw();
      return;
    }
    if (height === 'start') {
      start();
      return;
    }
    if (height === 'ready') {
      askTilt().then(countdown);
      return;
    }
    if (height === 'tap') {
      if (state.phase !== 'act' || state.lock) return;
      const clientX = event.clientX,
        clientY = event.clientY;
      let right = clientX > innerWidth / 2;
      if (innerHeight > innerWidth) right = state.flip ? clientY < innerHeight / 2 : clientY > innerHeight / 2;
      mark(right);
      return;
    }
    if (height === 'next') {
      state.turn++;
      if (state.turn >= state.order.length) {
        finish();
        return;
      }
      state.phase = 'pass';
      sfx('tap');
      draw();
      return;
    }
    if (height === 'again') {
      sfx('tap');
      start();
      return;
    }
  }
  function start() {
    const nm = state.names.map(n => String(n || '').trim()).map((n, i) => n || 'Player ' + (i + 1));
    if (nm.length < 2) {
      toast('Heads Up needs at least 2 players.');
      return;
    }
    state.names = nm;
    save({ names: nm, cat: state.cat, rounds: state.rounds });
    const P = nm.map((_, i) => i);
    state.order = [];
    for (let r = 0; r < state.rounds; r++) state.order.push(...P);
    state.turn = 0;
    state.score = nm.map(() => 0);
    state.began = Date.now();
    state.seen = new Set(load().seen || []);
    state.deck = deck();
    state.phase = 'pass';
    sfx('start');
    draw();
  }
  function deck() {
    let w = (BANK[state.cat] || []).filter(x => !state.seen.has(x));
    if (w.length < 15) {
      (BANK[state.cat] || []).forEach(x => state.seen.delete(x));
      w = (BANK[state.cat] || []).slice();
    }
    for (let i = w.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [w[i], w[j]] = [w[j], w[i]];
    }
    return w;
  }
  function word() {
    if (!state.deck.length) state.deck = deck();
    state.cur = state.deck.pop();
    state.seen.add(state.cur);
    const box = element.querySelector('.hurot .hw');
    if (box) {
      box.textContent = state.cur;
      box.style.setProperty('--k', wk(state.cur).toFixed(1));
    }
    const n = element.querySelector('.hurot .hn');
    if (n) n.textContent = state.score[state.order[state.turn]] + ' right';
  }
  function countdown() {
    state.phase = 'count';
    state.cd = 3;
    state.flip = false;
    draw();
    sfx('tap');
    clearInterval(roundTimer);
    roundTimer = setInterval(() => {
      if (!state) return;
      state.cd--;
      if (state.cd <= 0) {
        clearInterval(roundTimer);
        go();
        return;
      }
      draw();
      sfx('tap');
    }, 1000);
  }
  function go() {
    state.phase = 'act';
    state.log = [];
    state.end = performance.now() + ROUND * 1000 * 1;
    state.lock = false;
    state.need0 = true;
    draw();
    sfx('ding');
    loop();
  }
  function loop() {
    cancelAnimationFrame(raf);
    const f = () => {
      if (!state || state.phase !== 'act') return;
      PhoneWheel.stayAwake(); // on the forehead nobody touches the screen, so the phone would go dark
      const left = Math.max(0, state.end - performance.now()),
        sec = Math.ceil(left / 1000);
      const box = element.querySelector('.hurot .htm'),
        tx = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
      if (box && box.textContent !== tx) {
        box.textContent = tx;
        box.classList.toggle('low', sec <= 10);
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
    if (!state || state.phase !== 'act' || state.lock) return;
    state.lock = true;
    state.log.push({ w: state.cur, ok });
    if (ok) state.score[state.order[state.turn]]++;
    sfx(ok ? 'ding' : 'lose');
    const box = element.querySelector('.hu1fl');
    if (box) {
      const n = state.score[state.order[state.turn]];
      box.outerHTML = `<div class="hu1fl huflash ${ok ? 'ok' : 'no'}"><b>${ok ? 'CORRECT!' : 'PASS'}</b><span>${esc(state.cur)} · ${n} right</span></div>`;
    }
    setTimeout(() => {
      if (!state || state.phase !== 'act') return;
      const box = element.querySelector('.hu1fl');
      if (box) box.outerHTML = '<div class="hu1fl"></div>';
      word();
      state.lock = false;
      state.need0 = true;
    }, 800);
  }
  function timeUp() {
    state.phase = 'done';
    save({ seen: [...state.seen].slice(-400) });
    sfx('win');
    draw();
  }
  function finish() {
    state.phase = 'end';
    draw();
    sfx('win');
    pay();
  }
  /* tilt: the screen's up/down facing = cos(beta)*cos(gamma) (1 = facing the ceiling, -1 = the floor) */
  function askTilt() {
    const deviceOrientationEvent = window.DeviceOrientationEvent;
    if (deviceOrientationEvent && typeof deviceOrientationEvent.requestPermission === 'function') {
      return deviceOrientationEvent.requestPermission().then(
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
      if (e.beta == null || e.gamma == null || !state) return;
      const r = Math.PI / 180,
        v = Math.cos(e.beta * r) * Math.cos(e.gamma * r);
      if (state.phase === 'count' || state.phase === 'act') {
        const port = innerHeight > innerWidth;
        if (port && Math.abs(e.gamma) > 50) {
          const fl = e.gamma > 0;
          if (fl !== state.flip) {
            state.flip = fl;
            rot();
          }
        }
      }
      if (state.phase !== 'act' || state.lock) return;
      if (state.need0) {
        if (Math.abs(v) < 0.35) state.need0 = false;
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
                    GameOutbox.later(id, x);
                    return Promise.resolve();
                  },
                }),
              }),
            };
      let realSeat = Saved.get('gn2-real-me');
      if (me === 'p1' || me === 'p2') realSeat = me;
      if (realSeat !== 'p1' && realSeat !== 'p2') return;
      const top = Math.max(...state.score),
        tie = state.score.filter(x => x === top).length > 1,
        now = Date.now();
      const w = state.score[0] === top ? (tie ? 'tie' : realSeat) : 'other';
      const doc = {
        type: 'tv-headsup',
        tv: true,
        hu1: true,
        title: 'Heads Up (one phone)',
        status: 'done',
        winner: w,
        pl: [realSeat],
        n: state.names.length,
        createdAt: state.began || now,
        finishedAt: now,
        updatedAt: now,
        res: { [realSeat]: { score: state.score[0] } },
      };
      D.collection('games')
        .doc('hu1-' + now.toString(36))
        .set(doc)
        .then(
          () => {
            window.headsUpPaid = (window.headsUpPaid || 0) + 1;
          },
          e => console.warn('hu1 pay', e && e.message),
        );
    } catch (error) {
      console.warn('hu1 pay', error && error.message);
    }
  }
  addEventListener('resize', () => {
    if (state && (state.phase === 'act' || state.phase === 'count')) rot();
  });
  window.HeadsUpSheet = { open, close, _mark: mark };
})();
