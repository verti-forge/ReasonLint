import type { ReasonLintOutputV0 } from "../lib/types";

function Section(props: { title: string; items: string[] }) {
  const { title, items } = props;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontWeight: 700, marginBottom: 6 }}>{title}</div>
      {items.length === 0 ? (
        <div style={{ opacity: 0.7, fontStyle: "italic" }}>—</div>
      ) : (
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {items.map((it, idx) => (
            <li key={`${title}-${idx}`} style={{ marginBottom: 6 }}>
              {it}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TreeView({ data }: { data: ReasonLintOutputV0 }) {
  return (
    <div>
      <Section title="CLAIMS" items={data.claims} />
      <Section title="PREMISES" items={data.premises} />
      <Section title="ASSUMPTIONS" items={data.assumptions} />
      <Section title="VALUE JUDGMENTS" items={data.value_judgments} />
      <Section title="EVIDENCE USED" items={data.evidence_used} />
      <Section title="UNCERTAINTIES" items={data.uncertainties} />
      <Section title="INFERENCE GAPS" items={data.inference_gaps} />
      <div style={{ opacity: 0.7, marginTop: 8, fontSize: 12 }}>
        meta: {data.meta.timestamp} | strict: {String(data.meta.strict)}
      </div>
    </div>
  );
}
