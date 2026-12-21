import "server-only";
import { CATEGORIES } from "@/content/categories";
import { plainAnswer } from "@/lib/answer-text";
import { shareDescription } from "@/lib/site";
import { content } from "@/server/content/source";

/** A topic page: the category, and its published questions with a line of each answer. */
export type Topic = Awaited<ReturnType<typeof getTopic>>;

/** Every topic, in site order, with how many published questions it has. */
export async function listTopics() {
  const questions = await content.listQuestions();
  return CATEGORIES.map((c) => ({
    slug: c.slug,
    name: c.name,
    count: questions.filter((q) => q.category === c.slug).length,
  }));
}

/** One topic for /topics/[slug], or null if there is no such topic or it has no questions. */
export async function getTopic(slug: string) {
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) return null;
  const questions = (await content.listQuestions())
    .filter((q) => q.category === category.slug)
    .toSorted((a, b) => a.question.localeCompare(b.question))
    .map((q) => ({
      slug: q.slug,
      title: q.question,
      // The answer's opening, so the page says something about each question.
      teaser: shareDescription(plainAnswer(q.answer_summary)),
    }));
  if (questions.length === 0) return null;
  return { slug: category.slug, name: category.name, intro: category.intro, questions };
}
