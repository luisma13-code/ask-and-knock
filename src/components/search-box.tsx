import { listPublishedQuestions } from "@/server/services/questions";
import { QuestionSearch } from "./question-search";

/**
 * Big pill search box. Without JavaScript it is a plain GET form to /search.
 * With JavaScript it also suggests matching questions as you type. The
 * question list is small (titles only), so it ships with the page.
 */
export async function SearchBox({ defaultValue }: { defaultValue?: string }) {
  const questions = (await listPublishedQuestions({ forSearch: true })).map(
    ({ slug, title, categoryName }) => ({
      slug,
      title,
      categoryName,
    }),
  );
  return <QuestionSearch questions={questions} defaultValue={defaultValue} />;
}
