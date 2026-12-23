"use client";

import { Button } from "@moritzbrantner/ui/components/stable/button";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@moritzbrantner/ui/components/stable/native-select";
import {
  PageContent,
  PageDescription,
  PageHeader,
  PageTitle,
  Surface,
  SurfaceContent,
} from "@moritzbrantner/ui/shell";
import { CheckIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import {
  type ChoiceExhibit,
  type PhilosophyFamily,
  familyLabels,
  philosophyFamilies,
  resolveChoice,
} from "@/lib/choice-exhibit.ts";
import { choiceExhibits } from "@/lib/exhibits.ts";
import { writeQuery } from "@/lib/navigation.ts";
import { type Selection, readSelection, selectionQuery } from "@/lib/selection.ts";

type Answers = Readonly<Record<string, string>>;
type Change = (next: Selection, mode: "push" | "replace") => void;

/** The prerendered page shows the first problem. The link decides once the browser takes over. */
export function Problems() {
  return (
    <Suspense
      fallback={
        <ProblemView
          selection={readSelection(new URLSearchParams(), choiceExhibits)}
          onChange={() => {}}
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

  // The argument used to be a section of this page.
  useEffect(() => {
    if (window.location.hash === "#exhibit") {
      router.replace("/argument/");
    }
  }, [router]);

  return (
    <ProblemView
      selection={selection}
      onChange={(next, mode) => writeQuery(selectionQuery(next), mode)}
    />
  );
}

function ProblemView({ selection, onChange }: { selection: Selection; onChange: Change }) {
  const { exhibit, choice, topic } = selection;
  const [answers, setAnswers] = useState<Answers>({});
  if (choice && answers[exhibit.id] !== choice) {
    setAnswers({ ...answers, [exhibit.id]: choice });
  }
  const visible = topic
    ? choiceExhibits.filter((candidate) => candidate.family === topic)
    : choiceExhibits;

  const open = (next: ChoiceExhibit, nextTopic: PhilosophyFamily | undefined) =>
    onChange({ exhibit: next, choice: answers[next.id], topic: nextTopic }, "push");
  const showTopic = (nextTopic: PhilosophyFamily | undefined) => {
    const stays = !nextTopic || exhibit.family === nextTopic;
    const first = choiceExhibits.find((candidate) => candidate.family === nextTopic);
    open(stays || !first ? exhibit : first, nextTopic);
  };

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
      <div role="group" aria-label="Topic" className="flex flex-wrap gap-2">
        {[undefined, ...philosophyFamilies].map((family) => (
          <Button
            key={family ?? "all"}
            size="sm"
            variant={family === topic ? "default" : "outline"}
            aria-pressed={family === topic}
            onClick={() => showTopic(family)}
          >
            {family ? familyLabels[family] : "All"}{" "}
            {family
              ? choiceExhibits.filter((candidate) => candidate.family === family).length
              : choiceExhibits.length}
          </Button>
        ))}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <Catalog
          exhibits={visible}
          current={exhibit}
          answers={answers}
          onOpen={(next) => open(next, topic)}
        />
        <Problem
          exhibit={exhibit}
          choice={choice}
          onChoose={(option) => onChange({ exhibit, choice: option, topic }, "replace")}
        />
      </div>
    </PageContent>
  );
}

function Catalog(props: {
  exhibits: readonly ChoiceExhibit[];
  current: ChoiceExhibit;
  answers: Answers;
  onOpen(exhibit: ChoiceExhibit): void;
}) {
  const groups = philosophyFamilies
    .map((family) => ({
      family,
      exhibits: props.exhibits.filter((exhibit) => exhibit.family === family),
    }))
    .filter((group) => group.exhibits.length > 0);

  return (
    <>
      <label className="grid gap-1 text-sm lg:hidden">
        Problem
        <NativeSelect
          className="w-full"
          value={props.current.id}
          onChange={(event) => {
            const id = event.currentTarget.value;
            const next = props.exhibits.find((exhibit) => exhibit.id === id);
            if (next) {
              props.onOpen(next);
            }
          }}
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
                    className="flex w-full items-center justify-between gap-2 rounded-md px-3 py-1 text-left text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-[current]:bg-muted aria-[current]:font-medium"
                    onClick={() => props.onOpen(exhibit)}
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

function Problem(props: {
  exhibit: ChoiceExhibit;
  choice: string | undefined;
  onChoose(option: string): void;
}) {
  const { exhibit } = props;
  const chosen = resolveChoice(exhibit, props.choice);
  return (
    <Surface aria-label={exhibit.title}>
      <SurfaceContent className="grid gap-5 p-6 sm:p-8">
        <div className="grid max-w-3xl gap-3">
          <h2 className="font-serif text-3xl tracking-tight text-balance">{exhibit.title}</h2>
          <p className="font-serif text-lg leading-8">{exhibit.setup}</p>
        </div>
        <fieldset className="grid gap-3">
          <legend className="pb-3 text-lg font-medium text-balance">{exhibit.question}</legend>
          {exhibit.options.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option.id === props.choice}
              className="grid gap-1 rounded-md border bg-background px-4 py-3 text-left hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-primary aria-pressed:bg-muted"
              onClick={() => props.onChoose(option.id)}
            >
              <span className="font-medium">{option.label}</span>
              <span className="text-sm leading-6 text-muted-foreground">{option.summary}</span>
            </button>
          ))}
        </fieldset>
        <div role="status" aria-label="Your answer">
          {chosen ? (
            <dl className="grid gap-6 leading-7 md:grid-cols-2">
              <div>
                <dt className="font-medium">What this commits you to</dt>
                <dd className="font-serif text-lg">{chosen.commitment}</dd>
              </div>
              <div>
                <dt className="font-medium">What remains difficult</dt>
                <dd className="font-serif text-lg">{chosen.challenge}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">
              There is no score and no right answer here.
            </p>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Read more:{" "}
          <a className="underline underline-offset-4" href={exhibit.reference.url} rel="noreferrer">
            {exhibit.reference.label}
          </a>
        </p>
      </SurfaceContent>
    </Surface>
  );
}
