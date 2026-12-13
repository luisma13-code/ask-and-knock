/**
 * Notes shown in the Bible reader above the two longer New Testament passages
 * that aren't in the earliest manuscripts. The BSB prints both in its main text.
 * Facts from gotquestions.org/Mark-16-9-20.html and /John-7-53-8-11.html.
 */
const ADULTERY =
  "John 7:53–8:11, the story of the woman caught in adultery, isn’t in the earliest manuscripts of John. Many Bibles print it in brackets.";

const NOTES: Record<string, string> = {
  "mark/16/9":
    "Mark 16:9–20 isn’t in two of the oldest manuscripts of Mark. Most later copies have it, and many Bibles print it with a note.",
  "john/7/53": ADULTERY,
  "john/8/1": ADULTERY,
};

/** The note to show above a verse, or null. */
export function getTextNote(book: string, chapter: number, verse: number): string | null {
  return NOTES[`${book}/${chapter}/${verse}`] ?? null;
}
