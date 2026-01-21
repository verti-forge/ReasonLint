import type { ReasonLintOutputV0 } from "./types";

const MAX_CHARS = 10_000;

// Lightweight sentence splitter. Good enough for v0.
function splitSentences(text: string): string[] {
  // Normalize whitespace
  const cleaned = text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();

  if (!cleaned) return [];

  // Split on sentence-ish boundaries while keeping content readable
  const parts = cleaned
    .split(/(?<=[.!?])\s+|\n+/g)
    .map((s) => s.trim())
    .filter(Boolean);

  return parts.length ? parts : [cleaned];
}

function hasAny(re: RegExp, s: string): boolean {
  return re.test(s);
}

// Tags that suggest value language (not exhaustive)
const RE_VALUE = /\b(should|must|ought|good|bad|right|wrong|fair|unfair|better|worse|moral|immoral|responsible|irresponsible|deserve|deserves)\b/i;

// Tags suggesting a claim / conclusion
const RE_CLAIM = /\b(therefore|thus|so|hence|consequently|this shows|this proves|it follows|overall|in conclusion)\b/i;

// Tags suggesting premises / evidence
const RE_EVIDENCE = /\b(study|research|data|evidence|according to|report|survey|statistics|source|paper|experiment|observed|measured|found)\b/i;

// Tags suggesting assumptions / hidden premises
const RE_ASSUMPTION = /\b(assume|assuming|implicitly|obviously|clearly|everyone knows|of course|naturally)\b/i;

// Uncertainty markers
const RE_UNCERTAINTY = /\b(maybe|might|could|possibly|likely|unlikely|uncertain|not sure|seems|appears|suggests)\b/i;

// Inference gap markers
const RE_GAP = /\b(leap|jump|without evidence|no evidence|unsupported|doesn’t follow|non sequitur)\b/i;

// Very light emotional framing detection (flag, don’t judge)
const RE_EMOTIONAL = /\b(disgusting|outrageous|ridiculous|absurd|insane|crazy|evil|corrupt|scam|fraud)\b/i;

type ExtractOptions = {
  strict: boolean;
};

export function extractReasoning(raw: string, opts: ExtractOptions): ReasonLintOutputV0 {
  const timestamp = new Date().toISOString();

  // Enforce char limit from spec
  let text = raw ?? "";
  if (text.length > MAX_CHARS) text = text.slice(0, MAX_CHARS);

  const sentences = splitSentences(text);

  const out: ReasonLintOutputV0 = {
    claims: [],
    premises: [],
    assumptions: [],
    value_judgments: [],
    evidence_used: [],
    uncertainties: [],
    inference_gaps: [],
    meta: { timestamp, strict: opts.strict }
  };

  // If strict mode, we prefer to classify conservatively and push ambiguous things to uncertainties.
  for (const s of sentences) {
    const lower = s.toLowerCase();

    const isValue = hasAny(RE_VALUE, lower);
    const isClaim = hasAny(RE_CLAIM, lower);
    const isEvidence = hasAny(RE_EVIDENCE, lower);
    const isAssumption = hasAny(RE_ASSUMPTION, lower);
    const isUncertain = hasAny(RE_UNCERTAINTY, lower);
    const isGap = hasAny(RE_GAP, lower);
    const isEmotional = hasAny(RE_EMOTIONAL, lower);

    // Value judgments
    if (isValue) out.value_judgments.push(s);

    // Evidence used
    if (isEvidence) out.evidence_used.push(s);

    // Assumptions
    if (isAssumption) out.assumptions.push(s);

    // Uncertainties
    if (isUncertain) out.uncertainties.push(s);

    // Inference gaps
    if (isGap) out.inference_gaps.push(s);

    // Claims vs premises:
    // - If it contains explicit conclusion markers => claim
    // - Else if it looks like evidence or causal support => premise
    // - Else, in strict mode, leave ambiguous statements out of claims/premises and mark uncertainty.
    // - In non-strict mode, treat remaining sentences as premises by default, unless emotional framing dominates.
    if (isClaim) {
      out.claims.push(s);
    } else {
      const looksLikePremise = isEvidence || /\b(because|since|due to|as a result|given that)\b/i.test(lower);
      if (looksLikePremise) {
        out.premises.push(s);
      } else if (opts.strict) {
        // If we already flagged it as value/assumption/uncertainty, no need to duplicate.
        // Otherwise, acknowledge ambiguity.
        const alreadyClassified =
          isValue || isAssumption || isUncertain || isEvidence || isGap;

        if (!alreadyClassified) {
          out.uncertainties.push(`Ambiguous statement (could be premise or claim): ${s}`);
        }
      } else {
        // Non-strict: default to premise if it's not pure emotional framing.
        if (!isEmotional) out.premises.push(s);
        else out.uncertainties.push(`Emotionally framed statement (classification uncertain): ${s}`);
      }
    }
  }

  // Ensure at least one claim/premise when possible to satisfy AC1 on simple arguments.
  // Do this gently without inventing new content: promote the last premise to claim if no claims exist.
  if (sentences.length > 0 && out.claims.length === 0) {
    if (out.premises.length > 0) {
      const promoted = out.premises[out.premises.length - 1];
      out.claims.push(`(Inferred conclusion marker absent) Possible claim: ${promoted}`);
    } else if (!opts.strict) {
      // Non-strict fallback: treat last sentence as a possible claim
      out.claims.push(`(Inferred) Possible claim: ${sentences[sentences.length - 1]}`);
    } else {
      out.uncertainties.push("No explicit claim detected (strict mode).");
    }
  }

  if (sentences.length > 0 && out.premises.length === 0 && !opts.strict) {
    // Non-strict fallback: treat any non-empty sentence as a premise
    out.premises.push(`(Inferred) Possible premise: ${sentences[0]}`);
  }

  // De-dup identical strings (avoid noise)
  const dedupe = (arr: string[]) => Array.from(new Set(arr.map((x) => x.trim()).filter(Boolean)));

  out.claims = dedupe(out.claims);
  out.premises = dedupe(out.premises);
  out.assumptions = dedupe(out.assumptions);
  out.value_judgments = dedupe(out.value_judgments);
  out.evidence_used = dedupe(out.evidence_used);
  out.uncertainties = dedupe(out.uncertainties);
  out.inference_gaps = dedupe(out.inference_gaps);

  return out;
}
