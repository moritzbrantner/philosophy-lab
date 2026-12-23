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
  return (
    <Suspense
      fallback={<ArgumentView accepted={initialAcceptance(argumentAnatomy)} onChange={() => {}} />}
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
  onChange(accepted: AcceptanceState): void;
}) {
  const support = conclusionSupport(argumentAnatomy, props.accepted, conclusion.id);
  const missing = support.missingPremiseIds.map(
    (id) => premises.find((premise) => premise.id === id)?.label ?? id,
  );
  return (
    <PageContent>
      <PageHeader>
        <div>
          <PageTitle>What an argument supports</PageTitle>
          <PageDescription>
            Reject a premise. Does the argument still support its conclusion?
          </PageDescription>
        </div>
      </PageHeader>
      <LogicalArgument className="max-w-3xl">
        <LogicalArgumentBody>
          <LogicalArgumentPremiseList>
            {premises.map((premise) => (
              <LogicalArgumentPremise key={premise.id} label={premise.label}>
                <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <span className="font-serif text-xl">{premise.text}</span>
                  <span className="flex shrink-0 items-center gap-2 text-sm">
                    <span aria-hidden="true">
                      {props.accepted[premise.id] ? "Accepted" : "Rejected"}
                    </span>
                    <Switch
                      aria-label={`Accept ${premise.label}: ${premise.text}`}
                      checked={props.accepted[premise.id] === true}
                      onCheckedChange={() =>
                        props.onChange(togglePremise(argumentAnatomy, props.accepted, premise.id))
                      }
                    />
                  </span>
                </span>
              </LogicalArgumentPremise>
            ))}
          </LogicalArgumentPremiseList>
          <LogicalArgumentInference>Therefore</LogicalArgumentInference>
          <LogicalArgumentConclusion label={conclusion.label}>
            <span className="font-serif text-xl">{conclusion.text}</span>
          </LogicalArgumentConclusion>
        </LogicalArgumentBody>
      </LogicalArgument>
      <div role="status" className="grid max-w-3xl gap-1" data-support={support.kind}>
        <p className="font-medium">
          {support.kind === "supported"
            ? "These premises support the conclusion."
            : "This argument no longer supports the conclusion."}
        </p>
        <p className="text-muted-foreground">
          {support.kind === "supported"
            ? "That says nothing about whether the premises are true."
            : `${missing.join(" and ")} ${missing.length === 1 ? "is" : "are"} rejected. The conclusion may still be true for another reason.`}
        </p>
      </div>
    </PageContent>
  );
}
