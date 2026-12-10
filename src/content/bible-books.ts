/**
 * The 66 books of the Protestant Bible, in canonical order.
 * `bsbName` is how the Berean Standard Bible text file names the book.
 * `aliases` are extra spellings the reference box accepts (lowercase,
 * no dots), on top of the name and slug.
 */
export type BibleBook = {
  slug: string;
  name: string;
  bsbName: string;
  testament: "old" | "new";
  aliases: readonly string[];
};

const book = (
  name: string,
  testament: "old" | "new",
  aliases: string[] = [],
  bsbName = name,
): BibleBook => ({
  slug: name.toLowerCase().replace(/ /g, "-"),
  name,
  bsbName,
  testament,
  aliases,
});

export const BIBLE_BOOKS: readonly BibleBook[] = [
  book("Genesis", "old", ["gen", "ge", "gn"]),
  book("Exodus", "old", ["exod", "exo", "ex"]),
  book("Leviticus", "old", ["lev", "le", "lv"]),
  book("Numbers", "old", ["num", "nu", "nm"]),
  book("Deuteronomy", "old", ["deut", "deu", "dt"]),
  book("Joshua", "old", ["josh", "jos"]),
  book("Judges", "old", ["judg", "jdg"]),
  book("Ruth", "old", ["rut", "ru"]),
  book("1 Samuel", "old", ["1 sam", "1sam", "1 sa", "1sa"]),
  book("2 Samuel", "old", ["2 sam", "2sam", "2 sa", "2sa"]),
  book("1 Kings", "old", ["1 kgs", "1kgs", "1 ki", "1ki"]),
  book("2 Kings", "old", ["2 kgs", "2kgs", "2 ki", "2ki"]),
  book("1 Chronicles", "old", ["1 chron", "1 chr", "1chr", "1ch"]),
  book("2 Chronicles", "old", ["2 chron", "2 chr", "2chr", "2ch"]),
  book("Ezra", "old", ["ezr"]),
  book("Nehemiah", "old", ["neh", "ne"]),
  book("Esther", "old", ["esth", "est"]),
  book("Job", "old", ["jb"]),
  book("Psalms", "old", ["psalm", "psa", "ps", "pss"], "Psalm"),
  book("Proverbs", "old", ["prov", "pro", "prv", "pr"]),
  book("Ecclesiastes", "old", ["eccl", "ecc", "qoh"]),
  book("Song of Solomon", "old", ["song of songs", "song", "sos", "canticles"]),
  book("Isaiah", "old", ["isa", "is"]),
  book("Jeremiah", "old", ["jer", "je"]),
  book("Lamentations", "old", ["lam", "la"]),
  book("Ezekiel", "old", ["ezek", "eze", "ezk"]),
  book("Daniel", "old", ["dan", "da", "dn"]),
  book("Hosea", "old", ["hos", "ho"]),
  book("Joel", "old", ["jl"]),
  book("Amos", "old", ["am"]),
  book("Obadiah", "old", ["obad", "ob"]),
  book("Jonah", "old", ["jon", "jnh"]),
  book("Micah", "old", ["mic", "mi"]),
  book("Nahum", "old", ["nah", "na"]),
  book("Habakkuk", "old", ["hab", "hb"]),
  book("Zephaniah", "old", ["zeph", "zep"]),
  book("Haggai", "old", ["hag", "hg"]),
  book("Zechariah", "old", ["zech", "zec"]),
  book("Malachi", "old", ["mal"]),
  book("Matthew", "new", ["matt", "mat", "mt"]),
  book("Mark", "new", ["mrk", "mk", "mr"]),
  book("Luke", "new", ["luk", "lk"]),
  book("John", "new", ["jhn", "jn"]),
  book("Acts", "new", ["act", "ac"]),
  book("Romans", "new", ["rom", "ro", "rm"]),
  book("1 Corinthians", "new", ["1 cor", "1cor", "1 co", "1co"]),
  book("2 Corinthians", "new", ["2 cor", "2cor", "2 co", "2co"]),
  book("Galatians", "new", ["gal", "ga"]),
  book("Ephesians", "new", ["eph", "ephes"]),
  book("Philippians", "new", ["phil", "php", "pp"]),
  book("Colossians", "new", ["col", "co"]),
  book("1 Thessalonians", "new", ["1 thess", "1thess", "1 th", "1th"]),
  book("2 Thessalonians", "new", ["2 thess", "2thess", "2 th", "2th"]),
  book("1 Timothy", "new", ["1 tim", "1tim", "1 ti", "1ti"]),
  book("2 Timothy", "new", ["2 tim", "2tim", "2 ti", "2ti"]),
  book("Titus", "new", ["tit", "ti"]),
  book("Philemon", "new", ["philem", "phm", "pm"]),
  book("Hebrews", "new", ["heb"]),
  book("James", "new", ["jas", "jm"]),
  book("1 Peter", "new", ["1 pet", "1pet", "1 pe", "1pe", "1 pt", "1pt"]),
  book("2 Peter", "new", ["2 pet", "2pet", "2 pe", "2pe", "2 pt", "2pt"]),
  book("1 John", "new", ["1 jn", "1jn", "1 jhn", "1jhn"]),
  book("2 John", "new", ["2 jn", "2jn", "2 jhn", "2jhn"]),
  book("3 John", "new", ["3 jn", "3jn", "3 jhn", "3jhn"]),
  book("Jude", "new", ["jud", "jd"]),
  book("Revelation", "new", ["rev", "re", "revelations", "apocalypse"]),
];

export function getBook(slug: string): BibleBook | undefined {
  return BIBLE_BOOKS.find((b) => b.slug === slug);
}
