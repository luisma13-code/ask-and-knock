import { ArrowUpRight, ListChecks } from "lucide-react";
import { AnswerText, type PassageHref } from "@/components/answer-text";
import type { TestsBox as TestsBoxData } from "@/content/schema";
import { parseAnswer } from "@/lib/answer-text";

/** The tests historians use, how the Bible does on each, and how it compares with other records. */
export function TestsBox({ box, passageHref }: { box: TestsBoxData; passageHref?: PassageHref }) {
  return (
    <section
      aria-labelledby="tests"
      className="border-highlight/60 bg-highlight-soft rounded-2xl border p-6 shadow-sm"
    >
      <h2 id="tests" className="flex items-start gap-2 text-2xl font-semibold">
        <ListChecks className="text-highlight-foreground mt-1 size-5 shrink-0" aria-hidden />
        {box.title}
      </h2>
      {box.intro && (
        <p className="mt-3 leading-relaxed">
          <AnswerText parts={parseAnswer(box.intro)} passageHref={passageHref} />
        </p>
      )}
      <ol className="mt-5 list-decimal space-y-4 pl-6 leading-relaxed marker:font-semibold">
        {box.tests.map((t) => (
          <li key={t.name}>
            <p className="font-semibold">{t.name}</p>
            <ul className="marker:text-highlight-foreground mt-1 list-disc space-y-1 pl-5">
              {t.points.map((point) => (
                <li key={point}>
                  <AnswerText parts={parseAnswer(point)} passageHref={passageHref} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      {box.tables?.map((t, n) => (
        <div key={t.title} className="mt-8">
          {/* On a phone each row becomes a block with its column names, so nothing is cut off.
              The roles keep it a table for screen readers there. */}
          <div className="bg-card overflow-hidden rounded-xl border">
            <h3
              id={`tests-table-${n}`}
              className="font-heading px-4 pt-4 pb-2 text-lg font-semibold"
            >
              {t.title}
            </h3>
            <table
              role="table"
              aria-labelledby={`tests-table-${n}`}
              className="block text-left text-sm sm:table sm:w-full sm:border-separate sm:border-spacing-0"
            >
              <thead role="rowgroup" className="sr-only sm:not-sr-only sm:table-header-group">
                <tr role="row">
                  {t.columns.map((c) => (
                    <th key={c} role="columnheader" scope="col" className="px-4 py-2 font-semibold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup" className="block sm:table-row-group">
                {t.rows.map(([first, ...cells]) => (
                  <tr
                    key={first}
                    role="row"
                    className="block border-t px-4 py-3 align-top sm:table-row sm:p-0"
                  >
                    <th
                      role="rowheader"
                      scope="row"
                      className="block font-semibold sm:table-cell sm:border-t sm:px-4 sm:py-3"
                    >
                      {first}
                    </th>
                    {cells.map((cell, i) => (
                      <td
                        key={i}
                        role="cell"
                        className="mt-1 block sm:table-cell sm:border-t sm:px-4 sm:py-3"
                      >
                        <span aria-hidden className="text-muted-foreground sm:hidden">
                          {t.columns[i + 1]}:{" "}
                        </span>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {t.note && <p className="mt-2 text-sm leading-relaxed">{t.note}</p>}
        </div>
      ))}

      <p className="mt-6 border-t pt-4 text-xs font-semibold tracking-wider uppercase">
        Where this comes from
      </p>
      <ul className="mt-2 space-y-1 text-sm">
        {box.sources.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              rel="noopener"
              className="text-highlight-foreground inline-flex items-start gap-1 font-medium hover:underline"
            >
              <span>
                {s.name}: {s.title}
              </span>
              <ArrowUpRight className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
