import { useMemo, useState } from "react";
import "./App.css";
import { extractReasoning } from "./lib/extract";
import type { ReasonLintOutputV0 } from "./lib/types";
import { TreeView } from "./components/TreeView";
import { FIXTURES } from "./fixtures/fixtures";
import type { Fixture } from "./fixtures/fixtures";

const EMPTY_OUTPUT: ReasonLintOutputV0 = {
  claims: [],
  premises: [],
  assumptions: [],
  value_judgments: [],
  evidence_used: [],
  uncertainties: [],
  inference_gaps: [],
  meta: { timestamp: new Date(0).toISOString(), strict: false }
};

function clampTo10k(s: string) {
  return s.length > 10_000 ? s.slice(0, 10_000) : s;
}

export default function App() {
  const [text, setText] = useState<string>("");
  const [strict, setStrict] = useState<boolean>(false);
  const [fixtureId, setFixtureId] = useState<string>(FIXTURES[0]?.id ?? "");
  const [error, setError] = useState<string>("");
  const [output, setOutput] = useState<ReasonLintOutputV0 | null>(null);

  const charCount = useMemo(() => text.length, [text]);

  function loadFixture(f: Fixture) {
    setText(f.text);
    setOutput(null);
    setError("");
  }

  function onReveal() {
    const trimmed = text.trim();
    if (!trimmed) {
      setError("Please paste some text first.");
      setOutput(null);
      return;
    }
    setError("");
    const clamped = clampTo10k(text);
    const res = extractReasoning(clamped, { strict });
    setOutput(res);
  }

  async function onCopy() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(output, null, 2));
    } catch {
      // Fallback: do nothing (user can copy manually)
    }
  }

  function onClear() {
    setText("");
    setOutput(null);
    setError("");
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <div className="title">ReasonLint v0</div>
          <div className="subtitle">Structure only, not correctness.</div>
        </div>

        <div className="controls">
          <div className="fixture">
            <select
              className="select"
              value={fixtureId}
              onChange={(e) => setFixtureId(e.target.value)}
              aria-label="Select fixture"
            >
              {FIXTURES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>

            <button
              className="btn"
              onClick={() => {
                const f = FIXTURES.find((x) => x.id === fixtureId) ?? FIXTURES[0];
                if (f) loadFixture(f);
              }}
            >
              Load
            </button>
          </div>

          <label className="toggle">
            <input
              type="checkbox"
              checked={strict}
              onChange={(e) => setStrict(e.target.checked)}
            />
            <span>Strict mode</span>
          </label>

          <button className="btn" onClick={onReveal}>
            Reveal structure
          </button>
          <button className="btn" onClick={onCopy} disabled={!output}>
            Copy JSON
          </button>
          <button className="btn secondary" onClick={onClear}>
            Clear
          </button>
        </div>
      </header>

      {error ? <div className="error">{error}</div> : null}

      <main className="grid">
        <section className="panel">
          <div className="panelTitle">
            Input <span className="muted">({charCount}/10000)</span>
          </div>
          <textarea
            className="textarea"
            value={text}
            onChange={(e) => setText(clampTo10k(e.target.value))}
            placeholder="Paste an argument, rationale, or belief statement..."
          />
          <div className="hint">
            No storage. Local-only. No advice. No persuasion.
          </div>
        </section>

        <section className="panel">
          <div className="panelTitle">Output</div>

          {!output ? (
            <div className="muted" style={{ paddingTop: 6 }}>
              Click “Reveal structure” to generate a structured breakdown.
            </div>
          ) : (
            <div className="outputWrap">
              <div className="outputCol">
                <div className="outputLabel">Tree</div>
                <div className="card">
                  <TreeView data={output} />
                </div>
              </div>

              <div className="outputCol">
                <div className="outputLabel">JSON</div>
                <pre className="pre">{JSON.stringify(output, null, 2)}</pre>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        v0 prototype. If it doesn’t already exist in the text, it shouldn’t appear in the output.
      </footer>
    </div>
  );
}
