"use client";

import { Button } from "@moritzbrantner/ui/components/stable/button";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@moritzbrantner/ui/components/stable/native-select";
import { PageContent, PageDescription, PageHeader, PageTitle } from "@moritzbrantner/ui/shell";
import { CheckIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useSyncExternalStore } from "react";

import {
  type Answers,
  forgetAnswers,
  noAnswers,
  readAnswers,
  rememberAnswer,
  subscribeToAnswers,
} from "@/lib/answers.ts";
import {
  type ChoiceExhibit,
  type PhilosophyFamily,
  familyLabels,
  philosophyFamilies,
} from "@/lib/choice-exhibit.ts";
import { choiceExhibits } from "@/lib/exhibits.ts";
import { writeQuery } from "@/lib/navigation.ts";
import { type Selection, readSelection, selectionQuery } from "@/lib/selection.ts";

import { AnswerSummary } from "./answer-summary";
import { Problem } from "./problem";

type Topic = PhilosophyFamily | undefined;
type Change = (next: Selection, mode: "push" | "replace") => void;

const exhibitsOf = (topic: Topic) =>
  topic ? choiceExhibits.filter((exhibit) => exhibit.family === topic) : choiceExhibits;

/**
 * The prerendered page shows the first problem. The link decides once the browser takes over.
 * Until then nothing keeps a choice, so the prerendered page gets no way to take one.
 */
export function Problems() {
  return (
    <Suspense
      fallback={
        <ProblemView
          selection={readSelection(new URLSearchParams(), choiceExhibits)}
          stored={noAnswers}
          onChange={undefined}
        />
      }
    >
      <LinkedProblems />
    </Suspense>
  );
}

function LinkedProblems() {
  const router = useRouter();
  const selection = readSelection(new URLSearchParams(useSearchParams()), choiceExhibits);
  const stored = useSyncExternalStore(subscribeToAnswers, readAnswers, () => noAnswers);
  const problem = selection.exhibit.id;
  const { choice } = selection;

  // The argument used to be a section of this page.
  useEffect(() => {
    if (window.location.hash === "#exhibit") {
      router.replace("/argument/");
    }
  }, [router]);

  // The address holds the answer on the screen, whether chosen here or opened from a link.
  useEffect(() => {
    if (choice) {
      rememberAnswer(problem, choice);
    }
  }, [problem, choice]);

  return (
    <ProblemView
      selection={selection}
      stored={stored}
      onChange={(next, mode) => writeQuery(selectionQuery(next), mode)}
    />
  );
}

function ProblemView(props: {
  selection: Selection;
  stored: Answers;
  /** Undefined while nothing could keep a choice: the controls are then disabled. */
  onChange: Change | undefined;
}) {
  const { onChange } = props;
  const { exhibit, topic } = props.selection;
  const choice = props.selection.choice ?? props.stored[exhibit.id];
  const answers = choice ? { ...props.stored, [exhibit.id]: choice } : props.stored;

  const heading = useRef<HTMLHeadingElement>(null);
  const goToHeading = useRef(false);
  useEffect(() => {
    if (goToHeading.current) {
      goToHeading.current = false;
      heading.current?.focus();
    }
  }, [exhibit]);

  const visible = exhibitsOf(topic);
  const index = visible.indexOf(exhibit);
  const select = (next: ChoiceExhibit | undefined, nextTopic: Topic) =>
    next && { exhibit: next, choice: answers[next.id], topic: nextTopic };
  const open =
    onChange &&
    ((next: ChoiceExhibit, nextTopic: Topic) =>
      onChange({ exhibit: next, choice: answers[next.id], topic: nextTopic }, "push"));
  const showTopic =
    open &&
    ((nextTopic: Topic) => {
      const stays = !nextTopic || exhibit.family === nextTopic;
      open(stays ? exhibit : (exhibitsOf(nextTopic)[0] ?? exhibit), nextTopic);
    });

  return (
    <PageContent>
      <PageHeader>
        <div>
          <PageTitle>Classic problems</PageTitle>
          <PageDescription>
            Pick the answer closest to your view and see what it commits you to.
          </PageDescription>
        </div>
      </PageHeader>
      <div role="group" aria-label="Topic" className="hidden flex-wrap gap-2 lg:flex">
        {[undefined, ...philosophyFamilies].map((family) => (
          <Button
            key={family ?? "all"}
            size="sm"
            variant={family === topic ? "default" : "outline"}
            aria-pressed={family === topic}
            disabled={!showTopic}
            onClick={showTopic && (() => showTopic(family))}
          >
            {topicLabel(family)}
          </Button>
        ))}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <Catalog
          exhibits={visible}
          topic={topic}
          current={exhibit}
          answers={answers}
          onTopic={showTopic}
          onOpen={open && ((next) => open(next, topic))}
        />
        <div className="grid min-w-0 gap-6">
          <Problem
            exhibit={exhibit}
            choice={choice}
            position={
              topic
                ? `${familyLabels[topic]}: problem ${index + 1} of ${visible.length}`
                : `Problem ${index + 1} of ${visible.length}: ${familyLabels[exhibit.family]}`
            }
            previous={select(visible[index - 1], topic)}
            next={select(visible[index + 1], topic)}
            heading={heading}
            onChoose={
              onChange && ((option) => onChange({ exhibit, choice: option, topic }, "replace"))
            }
            onStep={
              onChange &&
              ((next) => {
                goToHeading.current = true;
                onChange(next, "push");
              })
            }
          />
          <AnswerSummary
            answers={answers}
            onOpen={
              open &&
              ((next) => {
                if (next === exhibit) {
                  heading.current?.focus();
                  return;
                }
                goToHeading.current = true;
                open(next, undefined);
              })
            }
            onClear={
              onChange &&
              (() => {
                forgetAnswers();
                if (props.selection.choice) {
                  onChange({ exhibit, choice: undefined, topic }, "replace");
                }
              })
            }
          />
        </div>
      </div>
    </PageContent>
  );
}

function topicLabel(topic: Topic) {
  return `${topic ? familyLabels[topic] : "All"} ${exhibitsOf(topic).length}`;
}

function Catalog(props: {
  exhibits: readonly ChoiceExhibit[];
  topic: Topic;
  current: ChoiceExhibit;
  answers: Answers;
  /** Both are undefined while nothing could keep a choice: the lists and buttons are disabled. */
  onTopic: ((topic: Topic) => void) | undefined;
  onOpen: ((exhibit: ChoiceExhibit) => void) | undefined;
}) {
  const { onTopic, onOpen } = props;
  const groups = philosophyFamilies
    .map((family) => ({
      family,
      exhibits: props.exhibits.filter((exhibit) => exhibit.family === family),
    }))
    .filter((group) => group.exhibits.length > 0);

  return (
    <>
      <div className="grid grid-cols-[2fr_3fr] gap-3 text-sm lg:hidden">
        <label className="grid gap-1">
          Topic
          <NativeSelect
            className="w-full"
            value={props.topic ?? "all"}
            disabled={!onTopic}
            onChange={
              onTopic &&
              ((event) => {
                const id = event.currentTarget.value;
                onTopic(philosophyFamilies.find((family) => family === id));
              })
            }
          >
            {[undefined, ...philosophyFamilies].map((family) => (
              <NativeSelectOption key={family ?? "all"} value={family ?? "all"}>
                {topicLabel(family)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <label className="grid gap-1">
          Problem
          <NativeSelect
            className="w-full"
            value={props.current.id}
            disabled={!onOpen}
            onChange={
              onOpen &&
              ((event) => {
                const id = event.currentTarget.value;
                const next = props.exhibits.find((exhibit) => exhibit.id === id);
                if (next) {
                  onOpen(next);
                }
              })
            }
          >
            {groups.map((group) => (
              <NativeSelectOptGroup key={group.family} label={familyLabels[group.family]}>
                {group.exhibits.map((exhibit) => (
                  <NativeSelectOption key={exhibit.id} value={exhibit.id}>
                    {exhibit.title}
                    {props.answers[exhibit.id] ? " (answered)" : ""}
                  </NativeSelectOption>
                ))}
              </NativeSelectOptGroup>
            ))}
          </NativeSelect>
        </label>
      </div>
      <nav aria-label="Problems" className="hidden gap-4 lg:grid">
        {groups.map((group) => (
          <section key={group.family}>
            <h2 className="px-3 pb-1 text-sm text-muted-foreground">
              {familyLabels[group.family]}
            </h2>
            <ul>
              {group.exhibits.map((exhibit) => (
                <li key={exhibit.id}>
                  <button
                    type="button"
                    title={exhibit.question}
                    aria-current={exhibit === props.current ? "true" : undefined}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-3 py-1 text-left text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-[current]:bg-muted aria-[current]:font-medium"
                    disabled={!onOpen}
                    onClick={onOpen && (() => onOpen(exhibit))}
                  >
                    {exhibit.title}
                    {props.answers[exhibit.id] ? (
                      <CheckIcon aria-label="answered" className="size-4 shrink-0 text-primary" />
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </>
  );
}
