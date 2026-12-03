// The words the thief can steal from, grouped by how hard they are to rebuild.
// Every word is a common English word with one short clue, so the clue plus the
// consonants pin the word down even when several words share a skeleton.
// Rules the list obeys: only A E I O U count as vowels (Y is a consonant),
// every word holds at least one vowel, and no word is a plural or a proper name.
export const WORDS = {
  easy: [
    { word: 'APPLE', clue: 'Keeps the doctor away, they say' },
    { word: 'BREAD', clue: 'You toast it for breakfast' },
    { word: 'WATER', clue: 'It falls as rain and you drink it' },
    { word: 'HOUSE', clue: 'You live in one' },
    { word: 'MUSIC', clue: 'Songs and melodies' },
    { word: 'OCEAN', clue: 'Big salty water' },
    { word: 'PIANO', clue: 'It has 88 keys' },
    { word: 'TIGER', clue: 'A striped big cat' },
    { word: 'SUNNY', clue: 'A bright, cloudless day' },
    { word: 'CLOUD', clue: 'It floats and brings rain' },
    { word: 'RIVER', clue: 'It flows to the sea' },
    { word: 'GREEN', clue: 'The colour of grass' },
    { word: 'LIGHT', clue: 'It chases away the dark' },
    { word: 'STONE', clue: 'A small rock' },
    { word: 'HEART', clue: 'It beats in your chest' },
    { word: 'DANCE', clue: 'Move to the music' },
  ],
  medium: [
    { word: 'BANANA', clue: 'A yellow fruit monkeys love' },
    { word: 'GUITAR', clue: 'Six strings, you strum it' },
    { word: 'PUZZLE', clue: 'You solve it piece by piece' },
    { word: 'ROCKET', clue: 'It blasts off to space' },
    { word: 'CASTLE', clue: 'A king lives here' },
    { word: 'VOLCANO', clue: 'It erupts with lava' },
    { word: 'MYSTERY', clue: 'A puzzle with no easy answer' },
    { word: 'JOURNEY', clue: 'A long trip' },
    { word: 'PENGUIN', clue: 'A bird that waddles and never flies' },
    { word: 'BOTTLE', clue: 'You drink from it' },
    { word: 'GARDEN', clue: 'Flowers grow here' },
    { word: 'MONKEY', clue: 'It swings through the trees' },
    { word: 'COFFEE', clue: 'A hot morning drink' },
    { word: 'BRIDGE', clue: 'It spans a river' },
    { word: 'PLANET', clue: 'Earth is one' },
    { word: 'DRAGON', clue: 'It breathes fire' },
  ],
  hard: [
    { word: 'COMPUTER', clue: 'It runs programs' },
    { word: 'ELEPHANT', clue: 'The biggest land animal' },
    { word: 'CHOCOLATE', clue: 'A sweet brown treat' },
    { word: 'MOUNTAIN', clue: 'You climb it' },
    { word: 'ADVENTURE', clue: 'A bold, exciting journey' },
    { word: 'RAINBOW', clue: 'A colourful arc after the rain' },
    { word: 'BUTTERFLY', clue: 'It was once a caterpillar' },
    { word: 'TELEPHONE', clue: 'You call people on it' },
    { word: 'SUNFLOWER', clue: 'A tall yellow flower' },
    { word: 'KANGAROO', clue: 'It hops in Australia' },
    { word: 'WATERFALL', clue: 'Water tumbling off a cliff' },
    { word: 'TREASURE', clue: 'Pirates bury it' },
    { word: 'FIREWORKS', clue: 'They light up the night sky' },
    { word: 'BOOKSTORE', clue: 'A shop full of stories' },
    { word: 'SANDWICH', clue: 'Bread with filling inside' },
    { word: 'PINEAPPLE', clue: 'A spiky tropical fruit' },
  ],
};

/** How many words of each tier one game draws: easy first, hard last. */
export const GAME_MIX = { easy: 3, medium: 4, hard: 3 };
