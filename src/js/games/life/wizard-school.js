/* Wizard school: its houses, classes, pets and pictures */
/* the land of the game on the screen; lifeUse in board.js sets it */
let lifeTheme = null;
/* false: a new game offers only the length of a life, games on this board can still be played */
const LIFE_WIZARD_OPEN = true;
const lifeIsWizard = () => lifeTheme === 'wizard';
/* the six school houses, in the order of server/school-life.js: a name, a color and the animal on its shield */
const LIFE_SCHOOL_HOUSES = [
  ['Emberfox', '#B4482E', 'fox'],
  ['Stormowl', '#3B5C9C', 'owl'],
  ['Moonhare', '#775596', 'hare'],
  ['Thornbear', '#3E7448', 'bear'],
  ['Sunstag', '#B27A17', 'stag'],
  ['Frostlynx', '#2F8792', 'lynx'],
];
const lifeSchoolHouse = player => (player && player.order != null ? LIFE_SCHOOL_HOUSES[player.order] : null);
/* the classes, clubs and pets in the same order as there: a short name and a picture */
const LIFE_SCHOOL_CLASSES = [
  ['Potions', 'potion'],
  ['Dragon Care', 'dragon'],
  ['Spells', 'wand'],
  ['Creatures', 'owl'],
  ['Flying', 'broom'],
  ['Dueling', 'hat'],
  ['History', 'scroll'],
  ['Night Sky', 'moon'],
  ['Maps', 'chest'],
  ['Magic Plants', 'mushroom'],
  ['Riddles', 'spellbook'],
  ['Crystal Ball', 'crystal'],
];
const LIFE_SCHOOL_CLUBS = ['Choir', 'Explorers', 'Dueling Club', 'Prank Club', 'Flying Club'];
const LIFE_SCHOOL_PETS = [
  ['Owl', 'owl'],
  ['Cat', 'cat'],
  ['Toad', 'frog'],
  ['Fox Cub', 'fox'],
  ['Bat', 'bat'],
  ['Dragon', 'dragon'],
];
/* the secret spell cards of server/school-life.js: a name and its points */
const LIFE_SPELL_CARDS = [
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
/* how many points a space of the road gave, in words */
const lifeInPoints = n => n.toLocaleString('en-US') + (n === 1 ? ' point' : ' points');
/* 32 x 32, in the same style as icons.js */
const LIFE_WIZARD_ART = {
  wand: '<path fill="#8A4E2A" d="M5 25L19 11l2.500 2.500L7.500 27.500z"/><path fill="#F6B73C" d="M4 24.500l3.500 3.500-2 1.500L2.500 26z"/><path fill="#F6B73C" d="M23 2l1.700 4.300L29 8l-4.300 1.700L23 14l-1.700-4.300L17 8l4.300-1.700z"/><circle cx="12" cy="7" r="1.400" fill="#F2559A"/><circle cx="27" cy="18" r="1.400" fill="#4C9BF0"/>',
  potion:
    '<path fill="#CBE6FF" d="M13 4h6v8l7 11q2 5-3 5H9q-5 0-3-5l7-11z"/><path fill="#9B6BE0" d="M9.500 18h13l3 5q2 5-3 5h-13q-5 0-3-5z"/><rect x="12" y="2.500" width="8" height="3.500" rx="1.200" fill="#A9693A"/><circle cx="13" cy="22" r="1.600" fill="#fff" stroke="none"/><circle cx="18.500" cy="24" r="1.200" fill="#fff" stroke="none"/><circle cx="18" cy="14.500" r="1.200" fill="#9B6BE0" stroke="none"/>',
  cauldron:
    '<path fill="none" d="M10 9q-2-3 0-5M16 8q-2-3 0-5M22 9q-2-3 0-5" stroke="#3FB56B" stroke-width="2.200"/><path fill="#4A4F60" d="M5 14h22q3 14-11 14T5 14z"/><rect x="3" y="11" width="26" height="5" rx="2.500" fill="#6F7487"/><path fill="#3FB56B" d="M7 11.500q2-2.500 4 0 2-3 5 0 3-3 5 0 2-2.500 4 0z"/><path fill="none" d="M9 27l-1.500 2.500M23 27l1.500 2.500"/><path fill="none" stroke="#fff" stroke-width="1.800" opacity=".6" d="M9 20q.5 3 3 4.500"/>',
  owl: '<path fill="#A9693A" d="M6 5l6 3h8l6-3v14q0 10-10 10T6 19z"/><path fill="#F2D9B0" d="M10 19q6-5 12 0-.5 8-6 8t-6-8z"/><circle cx="11.500" cy="13" r="4.200" fill="#fff"/><circle cx="20.500" cy="13" r="4.200" fill="#fff"/><circle cx="11.500" cy="13" r="1.700" fill="#2A2D3A"/><circle cx="20.500" cy="13" r="1.700" fill="#2A2D3A"/><path fill="#F6B73C" d="M14.300 15.500h3.400L16 19z"/><path fill="none" d="M13 23h.1M16 24.500h.1M19 23h.1"/>',
  dragon:
    '<path fill="#2C8C50" d="M18 14Q17 4 28 4q-1 4-3 5 2 1 4 1-3 6-8 8z"/><path fill="#3FB56B" d="M4 12q0-7 7-7 6 0 7 6 8 3 8 10 0 7-9 7H8q6-2 5-7-3 1-6-1-4-2-3-8z"/><path fill="#F2D9B0" d="M14 20q6 0 7 8h-4q-6 0-8-.300 6-2 5-7.700z"/><circle cx="10" cy="10" r="1.500" fill="#2A2D3A"/><path fill="#F6B73C" d="M12 5.200l2-3 1 4zM16 7l3-2-.5 4z"/><path fill="none" d="M5 14h.1M5 17q2 1 4 .5"/>',
  crystal:
    '<path fill="#A9693A" d="M7 27l3-5h12l3 5q0 2-2 2H9q-2 0-2-2z"/><circle cx="16" cy="13.500" r="10.500" fill="#B79CF0"/><path fill="#E3D6FF" d="M8 17q4-5 8-2t8-2q-1 9-8 10-6 0-8-6z" stroke="none"/><path fill="#F6B73C" d="M19 7l1 2.300 2.300 1L20 11.300 19 13.600 18 11.300l-2.300-1L18 9.300z" stroke-width="1"/><path fill="none" stroke="#fff" stroke-width="1.800" opacity=".8" d="M9 11q1-4 4.500-5"/>',
  spellbook:
    '<path fill="#7B3FE4" d="M7 3h18q2 0 2 2v22H8q-3 0-3-3V5q0-2 2-2z"/><path fill="#fff" d="M8 23h19v5H8q-3 0-3-2.500T8 23z"/><path fill="#F6B73C" d="M16.500 7l1.700 3.700 4 .5-3 2.700.8 4-3.500-2-3.500 2 .8-4-3-2.700 4-.5z"/><path fill="none" d="M9 3v20"/>',
  broom:
    '<path fill="none" d="M28 4L15 17" stroke-width="5"/><path fill="none" d="M28 4L15 17" stroke="#A9693A" stroke-width="2.600"/><path fill="#F6B73C" d="M12 14q6 1 6 6-3 8-14 9 0-3 1.500-4L3 24q3-8 9-10z"/><path fill="none" d="M8 26l5-5M6 21l4-2"/><path fill="none" d="M11 15l6 6" stroke="#E5503C" stroke-width="2.800"/>',
  hat: '<path fill="#7B3FE4" d="M8 23q1-12 6-17 4-4 10-2-4 2-3 6 1 7 3 13z"/><path fill="#F2559A" d="M8.500 19h14.700l.8 4H8z"/><ellipse cx="16" cy="25" rx="13.500" ry="3.800" fill="#7B3FE4"/><path fill="#F6B73C" d="M16 9l1 2.200 2.300 1-2.300 1L16 15.500l-1-2.300-2.300-1 2.300-1z" stroke-width="1"/>',
  castle:
    '<path fill="#B9A6E8" d="M4 14h7v14H4zM21 14h7v14h-7z"/><path fill="#CDBEF2" d="M10 11h12v17H10z"/><path fill="#7B3FE4" d="M3 14l4.500-8L12 14zM20 14l4.500-8 4.500 8zM9 11.500L16 2l7 9.500z"/><path fill="#8A4E2A" d="M13 28v-5q3-4 6 0v5z"/><path fill="#F6B73C" d="M14.500 14h3v4h-3zM6.500 18h2v3h-2zM23.500 18h2v3h-2z" stroke-width="1"/>',
  moon: '<circle cx="16" cy="16" r="13" fill="#34408C"/><path fill="#F6D56B" d="M19 6a10 10 0 1 0 6.500 14A9 9 0 0 1 19 6z"/><path fill="#fff" d="M23 9l.8 1.800 1.800.8-1.800.8L23 14.200l-.8-1.800-1.800-.8 1.800-.8z" stroke="none"/><circle cx="20.500" cy="17" r=".9" fill="#fff" stroke="none"/>',
  mushroom:
    '<path fill="#FFF1D6" d="M12 16h8q-1 7 2 12H10q3-5 2-12z"/><path fill="#E5503C" d="M3 17Q4 4 16 4t13 13q-6 2.500-13 2.500T3 17z"/><circle cx="10" cy="12" r="2.400" fill="#fff" stroke="none"/><circle cx="17" cy="8.500" r="2" fill="#fff" stroke="none"/><circle cx="22.500" cy="14" r="2.200" fill="#fff" stroke="none"/><circle cx="16" cy="15" r="1.400" fill="#fff" stroke="none"/>',
  coins:
    '<ellipse cx="12" cy="24" rx="9" ry="4" fill="#F6B73C"/><ellipse cx="12" cy="20" rx="9" ry="4" fill="#FFD76A"/><ellipse cx="12" cy="16" rx="9" ry="4" fill="#F6B73C"/><circle cx="21" cy="11" r="8" fill="#FFD76A"/><path fill="#fff" d="M21 6l1.300 3.300 3.300.3-2.500 2.100.8 3.300-2.900-1.800-2.900 1.800.8-3.300-2.500-2.100 3.300-.3z" stroke-width="1"/>',
  ghost:
    '<path fill="#F4F1FF" d="M5 28V14Q5 3 16 3t11 11v14l-3.700-3-3.600 3L16 25l-3.700 3-3.600-3z"/><circle cx="12" cy="13" r="1.900" fill="#2A2D3A"/><circle cx="20" cy="13" r="1.900" fill="#2A2D3A"/><path fill="#F2559A" d="M13.500 17.500h5q0 4-2.500 4t-2.500-4z"/><path fill="none" d="M8.500 17h1.500M22 17h1.500" stroke="#F2A0C4" stroke-width="2.200"/>',
  scroll:
    '<path fill="#FFF1D6" d="M8 5h17v20H8z"/><rect x="5" y="2.500" width="23" height="5" rx="2.500" fill="#F2D9B0"/><rect x="4" y="24" width="23" height="5" rx="2.500" fill="#F2D9B0"/><path fill="none" d="M12 12h9M12 16h9M12 20h5"/><circle cx="21" cy="20" r="2.300" fill="#E5503C"/>',
  star: '<path fill="#F6B73C" d="M16 2.500l4 8.800 9.500 1.100-7 6.500 1.900 9.400L16 23.600l-8.400 4.700 1.900-9.400-7-6.500 9.500-1.100z"/><path fill="none" stroke="#fff" stroke-width="2" opacity=".8" d="M11 13.500l3-.5 1.300-3"/>',
  lantern:
    '<path fill="none" d="M11 8q0-5 5-5t5 5"/><path fill="#6F7487" d="M9 8h14l2 4H7zM8 25h16v3.500H8z"/><path fill="#FFE9A8" d="M9 12h14v13H9z"/><path fill="#F28A2E" d="M16 14q5 5 2.500 8.500h-5Q11 19 16 14z"/><path fill="none" d="M9 12v13M23 12v13"/>',
  egg: '<path fill="#A9693A" d="M3 22q13 6 26 0-1 8-13 8T3 22z"/><path fill="#8CD8C4" d="M16 3q9 8 9 15 0 7-9 7t-9-7q0-7 9-15z"/><path fill="none" d="M8 16l4 3 3-4 4 4 3-3 2.500 2"/><circle cx="15" cy="9.500" r="1.400" fill="#F2559A"/><circle cx="19" cy="12" r="1.100" fill="#F6B73C"/>',
  frog: '<path fill="#3FB56B" d="M4 20q0-8 12-8t12 8q0 8-12 8T4 20z"/><circle cx="9.500" cy="10" r="4.600" fill="#3FB56B"/><circle cx="22.500" cy="10" r="4.600" fill="#3FB56B"/><circle cx="9.500" cy="9.500" r="2.300" fill="#fff"/><circle cx="22.500" cy="9.500" r="2.300" fill="#fff"/><circle cx="9.500" cy="9.500" r="1" fill="#2A2D3A"/><circle cx="22.500" cy="9.500" r="1" fill="#2A2D3A"/><path fill="none" d="M9 19q7 5 14 0"/><circle cx="7.500" cy="19.500" r="1.400" fill="#F2A0C4" stroke="none"/><circle cx="24.500" cy="19.500" r="1.400" fill="#F2A0C4" stroke="none"/>',
  candle:
    '<path fill="#A9693A" d="M5 24h22q-1 5-5 5H10q-4 0-5-5z"/><rect x="12" y="13" width="8" height="12" rx="1" fill="#fff"/><path fill="#F6B73C" d="M16 2q5 5 2.500 9h-5Q11 7 16 2z"/><path fill="none" d="M16 11v2"/><path fill="none" d="M7 17h1.500M23.500 17H25M7 8l1.500 1M25 8l-1.500 1" stroke="#F6B73C" stroke-width="2"/><path fill="none" d="M20 16q2 0 2 3"/>',
  cup: '<path fill="none" d="M8 7H3.500q0 8 6.500 8M24 7h4.500q0 8-6.500 8" stroke-width="2.600"/><path fill="#F6B73C" d="M8 4h16v8q0 8-8 8t-8-8z"/><rect x="14" y="19" width="4" height="5" fill="#F6B73C"/><rect x="9" y="23.500" width="14" height="5" rx="1.500" fill="#7B3FE4"/><path fill="#7B3FE4" d="M12 7h8v4q0 4-4 5.500Q12 15 12 11z" stroke-width="1.200"/>',
  cat: '<path fill="#4A4F60" d="M6 4l7 5h6l7-5 1 13q0 11-11 11T5 17z"/><path fill="#F2D9B0" d="M10 21q6-5 12 0-1 7-6 7t-6-7z"/><ellipse cx="11" cy="15.500" rx="2.600" ry="3" fill="#F6D56B"/><ellipse cx="21" cy="15.500" rx="2.600" ry="3" fill="#F6D56B"/><path fill="none" d="M11 14v3M21 14v3M16 22.500v1.500M3 19l5 .5M29 19l-5 .5"/><path fill="#F2A0C4" d="M14.500 20.500h3L16 22.500z" stroke-width="1.200"/>',
  fox: '<path fill="#E07A3A" d="M4 3l9 6h6l9-6q2 9-1 15L16 29 5 18Q2 12 4 3z"/><path fill="#fff" d="M5 18q5-1 11 6 6-7 11-6L16 29z"/><circle cx="11" cy="15" r="1.600" fill="#2A2D3A"/><circle cx="21" cy="15" r="1.600" fill="#2A2D3A"/><circle cx="16" cy="27" r="1.900" fill="#2A2D3A"/>',
  bat: '<path fill="#5B4A78" d="M16 13q2-5 5-6l1 4q5-3 9-2-4 4-3 9-4-2-6 2-3-1-4 4l-2 3-2-3q-1-5-4-4-2-4-6-2 1-5-3-9 4-1 9 2l1-4q3 1 5 6z"/><circle cx="13.800" cy="15.500" r="1.300" fill="#F6D56B" stroke-width="1"/><circle cx="18.200" cy="15.500" r="1.300" fill="#F6D56B" stroke-width="1"/><path fill="none" d="M15 19h2" stroke="#fff"/>',
  cloak:
    '<path fill="#5B4A78" d="M16 3q6 0 7 6 5 8 5 19-3 2-6 0-3 2-6 0-3 2-6 0-3 2-6 0 0-11 5-19 1-6 7-6z"/><path fill="#2A2D3A" d="M16 6.500q4 0 4 5t-4 6-4-1-0-5q0-5 4-5z"/><circle cx="16" cy="19.500" r="1.800" fill="#F6B73C"/><path fill="none" d="M10 17q-1 6-1 10M22 17q1 6 1 10" stroke="#8C7AB0" stroke-width="1.500"/>',
};
