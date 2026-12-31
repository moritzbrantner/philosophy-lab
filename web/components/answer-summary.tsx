"use client";

import { Button } from "@moritzbrantner/ui/components/stable/button";
import { Surface, SurfaceContent } from "@moritzbrantner/ui/shell";
import { useRef } from "react";

import type { Answers } from "@/lib/answers.ts";
import { type ChoiceExhibit, resolveChoice } from "@/lib/choice-exhibit.ts";
import { choiceExhibits } from "@/lib/exhibits.ts";

import { ProblemLink } from "./problem-link";

/** Every answer beside its commitment. It does not judge whether they fit together. */
export function AnswerSummary(props: {
  answers: Answers;
  /** Undefined while the page cannot change in place: the links then load their address. */
  onOpen: ((exhibit: ChoiceExhibit) => void) | undefined;
  /** Undefined while nothing could keep the change: the button is then disabled. */
  onClear: (() => void) | undefined;
}) {
  const { onOpen, onClear } = props;
  const heading = useRef<HTMLHeadingElement>(null);
  const answered = choiceExhibits.flatMap((exhibit) => {
    const answer = resolveChoice(exhibit, props.answers[exhibit.id]);
    return answer ? [{ exhibit, answer }] : [];
  });
  return (
    <Surface aria-labelledby="your-answers">
      <SurfaceContent className="grid gap-4 p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <h2
            ref={heading}
            id="your-answers"
            tabIndex={-1}
            className="text-lg font-medium outline-none"
          >
            Your answers
            {answered.length > 0 ? `: ${answered.length} of ${choiceExhibits.length}` : ""}
          </h2>
          {answered.length > 0 ? (
            <Button
              variant="outline"
              className="min-h-10"
              disabled={!onClear}
              onClick={
                onClear &&
                (() => {
                  onClear();
                  heading.current?.focus();
                })
              }
            >
              Clear my answers
            </Button>
          ) : null}
        </div>
        <p className="max-w-prose text-base text-muted-foreground">
          {answered.length > 0
            ? "Would you defend all of these together? They are kept in this browser only."
            : "None yet. They will be listed here and kept in this browser only."}
        </p>
        {answered.length > 0 ? (
          <ul className="grid gap-x-8 gap-y-5 md:grid-cols-2">
            {answered.map(({ exhibit, answer }) => (
              <li key={exhibit.id} className="grid content-start gap-1">
                <ProblemLink
                  selection={{ exhibit, choice: answer.id, topic: undefined }}
                  onOpen={onOpen && (() => onOpen(exhibit))}
                  className="w-fit py-1 text-muted-foreground underline underline-offset-4 hover:text-foreground"
                >
                  {exhibit.title}
                </ProblemLink>
                <p className="text-base font-medium">{answer.label}</p>
                <p className="font-serif text-base leading-7">{answer.commitment}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </SurfaceContent>
    </Surface>
  );
}
