"use client";

import {
  LogicalArgument,
  LogicalArgumentBody,
  LogicalArgumentConclusion,
  LogicalArgumentInference,
  LogicalArgumentPremise,
  LogicalArgumentPremiseList,
} from "@moritzbrantner/ui/components/labs/logical-argument";
import { Switch } from "@moritzbrantner/ui/components/stable/switch";
import { PageContent, PageDescription, PageHeader, PageTitle } from "@moritzbrantner/ui/shell";
import { CheckIcon, UnlinkIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import {
  type AcceptanceState,
  conclusionSupport,
  initialAcceptance,
  togglePremise,
} from "@/lib/argument-state.ts";
import { argumentAnatomy } from "@/lib/exhibits.ts";
import { writeQuery } from "@/lib/navigation.ts";
import { acceptanceQuery, readAcceptance } from "@/lib/selection.ts";

const premises = argumentAnatomy.claims.filter((claim) => claim.role === "premise");
const conclusion = argumentAnatomy.claims.find((claim) => claim.role === "conclusion")!;

export function ArgumentExhibit() {
  // The exported page is the fallback. Nothing keeps a choice there, so it gets no way to take one.
  return (
    <Suspense
      fallback={<ArgumentView accepted={initialAcceptance(argumentAnatomy)} onChange={undefined} />}
    >
      <LinkedArgument />
    </Suspense>
  );
}

function LinkedArgument() {
  const accepted = readAcceptance(new URLSearchParams(useSearchParams()), argumentAnatomy);
  return (
    <ArgumentView
      accepted={accepted}
      onChange={(next) => writeQuery(acceptanceQuery(next), "replace")}
    />
  );
}

function ArgumentView(props: {
  accepted: AcceptanceState;
  /** Undefined while nothing could keep a choice: the switches are then disabled. */
  onChange: ((accepted: AcceptanceState) => void) | undefined;
}) {
  const { onChange } = props;
  const support = conclusionSupport(argumentAnatomy, props.accepted, conclusion.id);
  const supported = support.kind === "supported";
  const missing = support.missingPremiseIds.map(
    (id) => premises.find((premise) => premise.id === id)?.label ?? id,
  );
  return (
    <PageContent>
      <PageHeader>
        <div>
          <PageTitle>What an argument supports</PageTitle>
          <PageDescription>
            Premises are the reasons an argument gives for its conclusion. Reject one and see
            whether the argument still supports the conclusion.
          </PageDescription>
        </div>
      </PageHeader>
      <LogicalArgument className="max-w-3xl">
        <LogicalArgumentBody>
          <LogicalArgumentPremiseList>
            {premises.map((premise) => (
              <LogicalArgumentPremise
                key={premise.id}
                label={premise.label}
                className={props.accepted[premise.id] ? undefined : "border-dashed"}
              >
                <span className="flex flex-wrap items-center justify-between gap-x-4">
                  <span
                    className={
                      props.accepted[premise.id]
                        ? "font-serif text-xl"
                        : "font-serif text-xl text-muted-foreground line-through"
                    }
                  >
                    {premise.text}
                  </span>
                  <label className="flex min-h-10 shrink-0 cursor-pointer items-center gap-2 text-base">
                    <span aria-hidden="true">
                      {props.accepted[premise.id] ? "Accepted" : "Rejected"}
                    </span>
                    <Switch
                      aria-label={`Accept ${premise.label}: ${premise.text}`}
                      checked={props.accepted[premise.id] === true}
                      disabled={!onChange}
                      onCheckedChange={
                        onChange &&
                        (() => onChange(togglePremise(argumentAnatomy, props.accepted, premise.id)))
                      }
                    />
                  </label>
                </span>
              </LogicalArgumentPremise>
            ))}
          </LogicalArgumentPremiseList>
          <LogicalArgumentInference>Therefore</LogicalArgumentInference>
          <LogicalArgumentConclusion
            label={conclusion.label}
            className={supported ? undefined : "border-dashed bg-background"}
          >
            <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <span className="font-serif text-xl">{conclusion.text}</span>
              <span className="flex min-h-10 shrink-0 items-center gap-2 text-base">
                {supported ? (
                  <CheckIcon aria-hidden="true" className="size-5 text-primary" />
                ) : (
                  <UnlinkIcon aria-hidden="true" className="size-5" />
                )}
                {supported ? "Supported" : "Not supported"}
              </span>
            </span>
          </LogicalArgumentConclusion>
        </LogicalArgumentBody>
      </LogicalArgument>
      <div role="status" className="grid max-w-prose gap-1 text-lg" data-support={support.kind}>
        <p className="font-medium">
          {supported
            ? "These premises support the conclusion."
            : "This argument no longer supports the conclusion."}
        </p>
        <p className="text-muted-foreground">
          {supported
            ? "That says nothing about whether the premises are true."
            : `${missing.join(" and ")} ${missing.length === 1 ? "is" : "are"} rejected. The conclusion may still be true for another reason.`}
        </p>
      </div>
    </PageContent>
  );
}
