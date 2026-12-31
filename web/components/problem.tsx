"use client";

import { buttonVariants } from "@moritzbrantner/ui/components/stable/button-variants";
import { CopyButton, copyText } from "@moritzbrantner/ui/components/stable/copy-button";
import { RadioGroup, RadioGroupItem } from "@moritzbrantner/ui/components/stable/radio-group";
import { Surface, SurfaceContent } from "@moritzbrantner/ui/shell";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import type { Ref } from "react";

import { type ChoiceExhibit, resolveChoice } from "@/lib/choice-exhibit.ts";
import { termsOf } from "@/lib/exhibit-data/terms.ts";
import { type Selection, selectionQuery } from "@/lib/selection.ts";

import { ProblemLink } from "./problem-link";

export function Problem(props: {
  exhibit: ChoiceExhibit;
  choice: string | undefined;
  position: string;
  previous: Selection | undefined;
  next: Selection | undefined;
  heading: Ref<HTMLHeadingElement>;
  /** Undefined while nothing could keep an answer: the answers and the copy button are disabled. */
  onChoose: ((option: string) => void) | undefined;
  /** Undefined while the page cannot change in place: the links then load their address. */
  onStep: ((selection: Selection) => void) | undefined;
}) {
  const { exhibit } = props;
  const chosen = resolveChoice(exhibit, props.choice);
  const terms = termsOf(exhibit);
  return (
    <Surface aria-label={exhibit.title}>
      <SurfaceContent className="grid gap-6 p-5 sm:p-8">
        <div className="grid max-w-prose gap-3 text-lg">
          <p className="text-sm text-muted-foreground">{props.position}</p>
          <h2
            ref={props.heading}
            tabIndex={-1}
            className="scroll-mt-16 font-serif text-3xl tracking-tight text-balance outline-none"
          >
            {exhibit.title}
          </h2>
          <p className="font-serif leading-8">{exhibit.setup}</p>
          {terms.length > 0 ? (
            <details key={exhibit.id} className="text-base">
              <summary className="cursor-pointer rounded-md py-2 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
                Terms used here: {terms.map((term) => term.name).join(", ")}
              </summary>
              <dl className="grid gap-3 border-l pt-1 pl-4">
                {terms.map((term) => (
                  <div key={term.name}>
                    <dt className="font-medium first-letter:uppercase">{term.name}</dt>
                    <dd className="font-serif leading-7">{term.meaning}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ) : null}
        </div>
        <div className="grid gap-3">
          <h3 id="question" className="max-w-prose text-lg font-medium text-balance">
            {exhibit.question}
          </h3>
          <RadioGroup
            aria-labelledby="question"
            className="gap-3"
            value={props.choice ?? ""}
            disabled={!props.onChoose}
            onValueChange={props.onChoose}
          >
            {exhibit.options.map((option) => (
              <label
                key={option.id}
                className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] gap-x-1 rounded-md border bg-background py-2 pr-4 pl-1 hover:border-primary has-data-[state=checked]:border-primary has-data-[state=checked]:bg-muted"
              >
                <RadioGroupItem
                  value={option.id}
                  aria-labelledby={`label-${option.id}`}
                  aria-describedby={`summary-${option.id}`}
                />
                <span className="grid gap-1 py-2 text-base">
                  <span id={`label-${option.id}`} className="font-medium">
                    {option.label}
                  </span>
                  <span id={`summary-${option.id}`} className="leading-6 text-muted-foreground">
                    {option.summary}
                  </span>
                </span>
              </label>
            ))}
          </RadioGroup>
        </div>
        <div role="status" aria-label="Your answer">
          {chosen ? (
            <dl className="grid gap-6 md:grid-cols-2">
              <Consequence term="What this commits you to">{chosen.commitment}</Consequence>
              <Consequence term="What remains difficult">{chosen.challenge}</Consequence>
            </dl>
          ) : (
            <p className="text-base text-muted-foreground">
              Choose an answer to see what it commits you to. There is no score, and you can change
              your answer at any time.
            </p>
          )}
        </div>
        {chosen ? (
          <details className="rounded-md border">
            <summary className="cursor-pointer rounded-md px-4 py-3 text-base font-medium focus-visible:outline-2 focus-visible:outline-ring">
              Compare with the other answers
            </summary>
            <div className="grid gap-6 border-t p-4">
              {exhibit.options
                .filter((option) => option !== chosen)
                .map((option) => (
                  <section key={option.id} className="grid gap-3">
                    <h4 className="text-lg font-medium">{option.label}</h4>
                    <dl className="grid gap-4 md:grid-cols-2 md:gap-6">
                      <Consequence term="What it would commit you to">
                        {option.commitment}
                      </Consequence>
                      <Consequence term="What would remain difficult">
                        {option.challenge}
                      </Consequence>
                    </dl>
                  </section>
                ))}
            </div>
          </details>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="text-muted-foreground">
            Read more:{" "}
            <a
              className="underline underline-offset-4 hover:text-foreground"
              href={exhibit.reference.url}
              rel="noreferrer"
            >
              {exhibit.reference.label}
            </a>
          </p>
          <CopyButton
            className="min-h-10"
            disabled={!props.onChoose}
            value={selectionQuery({ exhibit, choice: undefined, topic: undefined })}
            idleLabel="Copy link to this problem"
            copiedLabel="Link copied"
            copy={(query) => copyText(new URL(query, window.location.href).href)}
          />
        </div>
        <nav
          aria-label="Previous and next problem"
          className="grid gap-3 border-t pt-6 sm:grid-cols-2"
        >
          {props.previous ? (
            <Step selection={props.previous} direction="Previous" onStep={props.onStep} />
          ) : null}
          {props.next ? (
            <Step selection={props.next} direction="Next" onStep={props.onStep} />
          ) : null}
        </nav>
      </SurfaceContent>
    </Surface>
  );
}

function Consequence({ term, children }: { term: string; children: string }) {
  return (
    <div className="max-w-prose text-lg">
      <dt className="text-base font-medium">{term}</dt>
      <dd className="font-serif leading-8">{children}</dd>
    </div>
  );
}

function Step(props: {
  selection: Selection;
  direction: "Previous" | "Next";
  onStep: ((selection: Selection) => void) | undefined;
}) {
  const { onStep } = props;
  const next = props.direction === "Next";
  return (
    <ProblemLink
      selection={props.selection}
      onOpen={onStep && (() => onStep(props.selection))}
      className={buttonVariants({
        variant: "outline",
        className: `h-auto min-h-10 max-w-full whitespace-normal py-2 ${next ? "sm:col-start-2 sm:justify-self-end" : "sm:justify-self-start"}`,
      })}
    >
      {next ? null : <ArrowLeftIcon aria-hidden="true" />}
      <span>
        {props.direction}: {props.selection.exhibit.title}
      </span>
      {next ? <ArrowRightIcon aria-hidden="true" /> : null}
    </ProblemLink>
  );
}
