export type Fixture = {
  id: string;
  label: string;
  text: string;
};

export const FIXTURES: Fixture[] = [
  {
    id: "A_simple_causal",
    label: "A) Simple causal argument",
    text:
      "Remote work increases productivity because employees have fewer interruptions. Therefore companies should allow remote work."
  },
  {
    id: "B_value_judgment",
    label: "B) Value judgment",
    text:
      "It’s wrong to price gouge during disasters. Companies should be punished for doing it."
  },
  {
    id: "C_ambiguous",
    label: "C) Ambiguous / unsupported",
    text:
      "People are lazy. That’s why everything is falling apart."
  },
  {
    id: "D_evidence_reference",
    label: "D) Evidence reference",
    text:
      "According to a 2023 survey, most users prefer simple tools. This suggests that complexity reduces adoption."
  },
  {
    id: "E_assumption_heavy",
    label: "E) Assumption-heavy framing",
    text:
      "Obviously everyone wants freedom. So any regulation is inherently bad."
  },
  {
    id: "F_emotional_framing",
    label: "F) Emotional framing",
    text:
      "This is outrageous and corrupt. They’re clearly lying to all of us."
  },
  {
    id: "G_mixed_paragraph",
    label: "G) Mixed paragraph",
    text:
      "We should standardize receipts because it improves traceability. The data is messy right now, and people disagree on what happened. If we don’t fix it, automation will amplify bad assumptions."
  },
  {
    id: "H_definition_dispute",
    label: "H) Definition dispute",
    text:
      "This isn’t really 'AI safety'—it’s censorship. If you define safety as restricting speech, then of course you’ll call it safe."
  }
];
