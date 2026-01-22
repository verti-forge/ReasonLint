import type { ReasonLintOutputV0 } from "./types";

const MAX_CHARS = 10_000;

// Minimal clause splitter to avoid comma-heavy mega-sentences in v0.
function splitSentences(text: string): string[] {
  // Normalize whitespace
  const cleaned = text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();

  if (!cleaned) return [];

  // Hard boundaries: . ? ! ; and newlines
  let working = cleaned.replace(/[.!?;]+/g, "$&\n").replace(/\n+/g, "\n");

  // Soft boundaries: comma + conjunctions
  working = working.replace(/,\s+(and|but|so)\b/gi, ",\n$1");

  // Discourse markers as boundaries (split before markers)
  working = working.replace(/\b(because|since|therefore|thus|so)\b/gi, "\n$1");

  const parts = working
    .split(/\n+/g)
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
    const normalized = s.trim();
    const lower = normalized.toLowerCase();

    const isValue = hasAny(RE_VALUE, lower);
    const isClaim = hasAny(RE_CLAIM, lower);
    const isEvidence = hasAny(RE_EVIDENCE, lower);
    const isAssumption = hasAny(RE_ASSUMPTION, lower);
    const isUncertain = hasAny(RE_UNCERTAINTY, lower);
    const isGap = hasAny(RE_GAP, lower);
    const isEmotional = hasAny(RE_EMOTIONAL, lower);

    // Evidence used
    if (isEvidence) out.evidence_used.push(normalized);

    // Uncertainties
    if (isUncertain) out.uncertainties.push(normalized);

    // Inference gaps
    if (isGap) out.inference_gaps.push(normalized);

    // Assumptions (only if not classified higher later)
    if (isAssumption) out.assumptions.push(normalized);

    // Value judgments (only if not classified higher later)
    if (isValue) out.value_judgments.push(normalized);

    const hasPremiseMarker =
      isEvidence || /\b(because|since|due to|according to)\b/i.test(lower);

    const hasConclusionMarker = isClaim;

    // Claims vs premises:
    // - Claims require conclusion markers OR (non-strict) default assertion without evidence.
    // - Premises only when premise markers exist.
    if (hasConclusionMarker) {
      out.claims.push(normalized);
    } else if (hasPremiseMarker) {
      out.premises.push(normalized);
    } else if (opts.strict) {
      // Strict: keep ambiguous statements out of claims/premises.
      const alreadyClassified =
        isValue || isAssumption || isUncertain || isEvidence || isGap;

      if (!alreadyClassified) {
        out.uncertainties.push(`Ambiguous statement (could be premise or claim): ${normalized}`);
      }
    } else {
      // Non-strict: treat remaining clauses as possible claims unless emotional framing dominates.
      if (!isEmotional) {
        out.claims.push(normalized);
      } else {
        out.uncertainties.push(`Emotionally framed statement (classification uncertain): ${normalized}`);
      }
    }
  }

  // Arbitration: pick a single primary category per clause (no double-listing).
  const precedence = ["claims", "premises", "value_judgments", "assumptions"] as const;
  const normalize = (s: string) => s.trim();

  const seen = new Set<string>();
  const pickPrimary = (s: string) => {
    const key = normalize(s);
    if (!key || seen.has(key)) return;

    for (const bucket of precedence) {
      if (out[bucket].includes(key)) {
        // Remove from all buckets first
        for (const b of precedence) {
          out[b] = out[b].filter((item) => normalize(item) !== key);
        }
        out[bucket].push(key);
        seen.add(key);
        return;
      }
    }
  };

  // Compute arbitration for all clause candidates
  const allClauses = new Set([
    ...out.claims,
    ...out.premises,
    ...out.value_judgments,
    ...out.assumptions
  ]);

  for (const clause of allClauses) {
    pickPrimary(clause);
  }

  // Ensure at least one claim when possible to satisfy AC1 on simple arguments.
  if (sentences.length > 0 && out.claims.length === 0) {
    if (out.premises.length > 0) {
      const promoted = out.premises[out.premises.length - 1];
      out.premises = out.premises.filter((p) => p !== promoted);
      out.claims.push(`(Inferred conclusion marker absent) Possible claim: ${promoted}`);
    } else if (!opts.strict) {
      // Non-strict fallback: treat last sentence as a possible claim
      out.claims.push(`(Inferred) Possible claim: ${sentences[sentences.length - 1]}`);
    } else {
      out.uncertainties.push("No explicit claim detected (strict mode).");
    }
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
