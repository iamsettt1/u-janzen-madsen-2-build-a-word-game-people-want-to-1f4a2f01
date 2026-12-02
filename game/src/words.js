// WORDLOOM's words: the three themed rounds and their hidden target words, the
// compact common-words list used to tell a real word from a jumble, and the seeded
// placement that hides the targets in the grid (they may cross each other — a crossing
// is where a KNOT is tied later).

export const THEMES = [
  { name: 'Ocean', color: '#2e6f8e', words: ['CORAL', 'WAVE', 'TIDE', 'SHELL'] },
  { name: 'Kitchen', color: '#c96f4a', words: ['OVEN', 'SPICE', 'PLATE', 'KNIFE'] },
  { name: 'Space', color: '#5b4a8a', words: ['MOON', 'COMET', 'STAR', 'ORBIT'] },
];

/** Everyday words, 3 to 7 letters, the game accepts as real (but not targets). */
export const COMMON_WORDS = new Set([
  'THE', 'AND', 'FOR', 'ARE', 'BUT', 'NOT', 'YOU', 'ALL', 'ANY', 'CAN', 'HAD', 'HER', 'WAS', 'ONE',
  'OUR', 'OUT', 'DAY', 'GET', 'HAS', 'HIM', 'HIS', 'HOW', 'MAN', 'NEW', 'NOW', 'OLD', 'SEE', 'TWO',
  'WAY', 'WHO', 'BOY', 'DID', 'ITS', 'LET', 'PUT', 'SAY', 'SHE', 'TOO', 'USE', 'DAD', 'MOM', 'CAT',
  'DOG', 'BIRD', 'FISH', 'CAKE', 'MILK', 'EGGS', 'RICE', 'SOUP', 'MEAT', 'SALT', 'SUGAR', 'HONEY',
  'APPLE', 'BREAD', 'BUTTER', 'CHEESE', 'COFFEE', 'TEA', 'JUICE', 'WATER', 'PIZZA', 'PASTA',
  'HOUSE', 'HOME', 'ROOM', 'DOOR', 'WINDOW', 'TABLE', 'CHAIR', 'BED', 'LAMP', 'BOOK', 'PAGE',
  'PEN', 'PAPER', 'SCHOOL', 'CLASS', 'TEACHER', 'STUDENT', 'LESSON', 'LEARN', 'READ', 'WRITE',
  'DRAW', 'SING', 'DANCE', 'PLAY', 'GAME', 'BALL', 'TOY', 'KITE', 'BIKE', 'CAR', 'TRAIN',
  'PLANE', 'BOAT', 'SHIP', 'ROAD', 'STREET', 'TOWN', 'CITY', 'PARK', 'TREE', 'FLOWER', 'GRASS',
  'LEAF', 'STONE', 'SAND', 'BEACH', 'SEA', 'LAKE', 'RIVER', 'MOUNTAIN', 'HILL', 'FOREST',
  'SUN', 'MOON', 'STAR', 'SKY', 'CLOUD', 'RAIN', 'SNOW', 'WIND', 'STORM', 'LIGHT', 'DARK',
  'FIRE', 'EARTH', 'AIR', 'GOLD', 'SILVER', 'IRON', 'WOOD', 'GLASS', 'PAPER', 'CLOTH',
  'HAPPY', 'SMILE', 'LAUGH', 'LOVE', 'FRIEND', 'FAMILY', 'MOTHER', 'FATHER', 'SISTER',
  'BROTHER', 'BABY', 'CHILD', 'PEOPLE', 'WOMAN', 'WOMEN', 'GIRL', 'BOY', 'KING', 'QUEEN',
  'PRINCE', 'HERO', 'MAGIC', 'DREAM', 'WISH', 'HOPE', 'PEACE', 'JOY', 'LUCK', 'BRAVE',
  'QUICK', 'SLOW', 'FAST', 'STRONG', 'WEAK', 'BIG', 'SMALL', 'LONG', 'SHORT', 'HIGH', 'LOW',
  'DEEP', 'WIDE', 'ROUND', 'SQUARE', 'SOFT', 'HARD', 'WARM', 'COLD', 'HOT', 'COOL', 'SWEET',
  'SOUR', 'FRESH', 'CLEAN', 'DIRTY', 'BRIGHT', 'QUIET', 'LOUD', 'BUSY', 'EASY', 'SIMPLE',
  'MUSIC', 'SONG', 'VOICE', 'SOUND', 'NOISE', 'PIANO', 'GUITAR', 'DRUM', 'DANCE', 'PARTY',
  'MORNING', 'EVENING', 'NIGHT', 'TODAY', 'TOMORROW', 'WEEK', 'MONTH', 'YEAR', 'SPRING',
  'SUMMER', 'AUTUMN', 'WINTER', 'MONDAY', 'FRIDAY', 'SUNDAY',
  'WORK', 'JOB', 'MONEY', 'PRICE', 'SHOP', 'MARKET', 'STORE', 'BUY', 'SELL', 'PAY', 'FREE',
  'RICH', 'POOR', 'COUNT', 'NUMBER', 'FIRST', 'LAST', 'NEXT', 'EARLY', 'LATE', 'SOON',
  'RUN', 'WALK', 'JUMP', 'SWIM', 'CLIMB', 'RIDE', 'DRIVE', 'FLY', 'SLEEP', 'WAKE', 'EAT',
  'DRINK', 'COOK', 'BAKE', 'TASTE', 'SMELL', 'TOUCH', 'WATCH', 'LISTEN', 'SPEAK', 'TALK',
  'ASK', 'ANSWER', 'HELP', 'THANK', 'SORRY', 'PLEASE', 'HELLO', 'GOODBYE',
  'RED', 'BLUE', 'GREEN', 'YELLOW', 'ORANGE', 'PURPLE', 'PINK', 'BROWN', 'BLACK', 'WHITE',
  'GREY', 'SILVER', 'GOLDEN',
  'HAND', 'FOOT', 'HEAD', 'EYE', 'EAR', 'NOSE', 'MOUTH', 'HAIR', 'HEART', 'BODY', 'ARM',
  'LEG', 'FINGER', 'SHOULDER',
  'SHOE', 'SHIRT', 'DRESS', 'HAT', 'COAT', 'GLOVE', 'SCARF', 'POCKET',
  'KEY', 'LOCK', 'BELL', 'CLOCK', 'WATCH', 'PHONE', 'COMPUTER', 'SCREEN', 'CAMERA', 'PHOTO',
  'LETTER', 'WORD', 'STORY', 'POEM', 'NOVEL', 'MAGIC', 'PUZZLE', 'RIDDLE', 'SECRET',
  'OCEAN', 'CORAL', 'WAVE', 'TIDE', 'SHELL', 'PEARL', 'SANDY', 'SAIL', 'ANCHOR', 'PIRATE',
  'OVEN', 'SPICE', 'PLATE', 'KNIFE', 'FORK', 'SPOON', 'POT', 'PAN', 'RECIPE', 'DINNER',
  'LUNCH', 'BREAKFAST', 'SNACK', 'TASTE', 'FLAVOR', 'SUGAR', 'PEPPER',
  'COMET', 'ORBIT', 'PLANET', 'ROCKET', 'ASTRONAUT', 'GALAXY', 'COSMOS', 'LUNAR', 'SOLAR',
  'ECLIPSE', 'METEOR',
  'GARDEN', 'SEED', 'PLANT', 'GROW', 'BLOOM', 'PETAL', 'ROSE', 'TULIP', 'APPLE', 'GRAPE',
  'LEMON', 'ORANGE', 'BANANA', 'CHERRY', 'BERRY', 'PEACH',
  'HORSE', 'COW', 'PIG', 'SHEEP', 'GOAT', 'MOUSE', 'RABBIT', 'DEER', 'BEAR', 'WOLF', 'FOX',
  'LION', 'TIGER', 'MONKEY', 'SNAKE', 'FROG', 'DUCK', 'CHICKEN', 'EAGLE', 'OWL',
]);

/** True when the traced letters spell a word the game knows (target or common). */
export function isKnownWord(word, targets) {
  if (targets.includes(word)) return true;
  return COMMON_WORDS.has(word);
}

/** The eight directions a word can run in the grid: right, down, two diagonals. */
const DIRECTIONS = [
  { dr: 0, dc: 1 },
  { dr: 1, dc: 0 },
  { dr: 1, dc: 1 },
  { dr: 1, dc: -1 },
];

/**
 * Hide `words` in a rows x cols grid, seeded. Each word after the first tries to
 * cross one already placed (a shared letter at a shared cell) before it settles for
 * a free run, so most rounds have at least one crossing — the knot spots. Returns
 * { letters, placements } where placements are { word, cells: [{r, c}] }.
 */
export function placeWords(random, words, rows, cols) {
  const letters = Array.from({ length: rows }, () => Array(cols).fill(''));
  const placements = [];
  const lettersOf = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function tryPlace(word, requireCross) {
    for (let attempt = 0; attempt < 240; attempt += 1) {
      const dir = DIRECTIONS[Math.floor(random() * DIRECTIONS.length)];
      const r0 = Math.floor(random() * rows);
      const c0 = Math.floor(random() * cols);
      const cells = [];
      let ok = true;
      let crosses = 0;
      for (let i = 0; i < word.length; i += 1) {
        const r = r0 + dir.dr * i;
        const c = c0 + dir.dc * i;
        if (r < 0 || r >= rows || c < 0 || c >= cols) { ok = false; break; }
        if (letters[r][c] !== '' && letters[r][c] !== word[i]) { ok = false; break; }
        if (letters[r][c] === word[i]) crosses += 1;
        cells.push({ r, c });
      }
      if (!ok) continue;
      if (requireCross && crosses === 0) continue;
      for (let i = 0; i < word.length; i += 1) letters[cells[i].r][cells[i].c] = word[i];
      return { word, cells };
    }
    return null;
  }

  for (let w = 0; w < words.length; w += 1) {
    let placed = null;
    if (w > 0) placed = tryPlace(words[w], true);
    if (placed === null) placed = tryPlace(words[w], false);
    if (placed === null) {
      // Last resort: first free row, left to right (cannot happen on a 6x6 with 4 words).
      const r = w;
      const cells = [];
      for (let i = 0; i < words[w].length; i += 1) {
        letters[r][i] = words[w][i];
        cells.push({ r, c: i });
      }
      placed = { word: words[w], cells };
    }
    placements.push(placed);
  }

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (letters[r][c] === '') letters[r][c] = lettersOf[Math.floor(random() * 26)];
    }
  }
  return { letters, placements };
}
