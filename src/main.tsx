import { useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import Surface from "./Surface";
import Laboratories from "./Laboratories";
import PortfolioDirectory, { totals, usePortfolioMetadata } from "./PortfolioDirectory";
import { research } from "./models";
import "./style.css";

const github = "https://github.com/LakshSuri";
const report =
  github + "/derivatives-pricing-lab/blob/main/research/technical_report.md";
const source =
  github +
  "/derivatives-pricing-lab/blob/main/results/data/monte_carlo_summary.csv";

function Brand() {
  const [avatarAvailable, setAvatarAvailable] = useState(true);
  return (
    <a href="#top" className="brand" aria-label="Laksh Suri, back to top">
      <img
        src={avatarAvailable ? "https://github.com/LakshSuri.png?size=160" : "./mark.svg"}
        alt=""
        width="34"
        height="34"
        referrerPolicy="no-referrer"
        onError={() => setAvatarAvailable(false)}
      />
      <span>
        Laksh Suri<span className="brand-dot">.</span>
      </span>
    </a>
  );
}
function GitMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="currentColor"
    >
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.1.68-3.75-1.3-3.75-1.3-.5-1.29-1.23-1.63-1.23-1.63-1-.68.08-.67.08-.67 1.11.08 1.69 1.14 1.69 1.14.98 1.69 2.59 1.2 3.22.92.1-.72.39-1.2.7-1.48-2.47-.29-5.06-1.23-5.06-5.49 0-1.22.43-2.21 1.14-2.99-.12-.28-.49-1.42.11-2.95 0 0 .93-.3 3.05 1.14A10.6 10.6 0 0 1 12 6.22c.95 0 1.89.13 2.78.37 2.12-1.44 3.05-1.14 3.05-1.14.6 1.53.23 2.67.11 2.95.71.78 1.14 1.77 1.14 2.99 0 4.27-2.6 5.2-5.08 5.48.4.35.76 1.02.76 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
  );
}
function FieldNote() {
  const budgets = [1024, 4096, 16384, 65536],
    [budget, choose] = useState(65536);
  const data = research.filter((r) => r.budget === budget);
  const standard = data.find((r) => r.method === "standard")!.rmse,
    combined = data.find((r) => r.method === "combined")!.rmse;
  const reduction = (1 - combined / standard) * 100;
  const labels: Record<string, string> = {
    standard: "Standard",
    antithetic: "Antithetic",
    control: "Control variate",
    combined: "Combined",
  };
  return (
    <section
      id="field-note"
      className="note-section"
      aria-labelledby="note-title"
    >
      <div className="wrap note-grid">
        <div className="note-words">
          <div className="eyebrow">
            <span className="short-rule" />
            Research field note
          </div>
          <h2 id="note-title">
            How much error
            <br />
            can we <em>remove?</em>
          </h2>
          <p>
            The pricing lab tested four Monte Carlo estimators against an
            analytical option price. Select an evaluation budget to see how much
            sampling error each method left behind.
          </p>
          <a className="text-link" href={report}>
            Read the technical report
          </a>
        </div>
        <div className="research-figure">
          <h3>Pricing error by estimator</h3>
          <div className="budget">
            <label htmlFor="budget">Evaluations per run</label>
            <select
              id="budget"
              value={budget}
              onChange={(e) => choose(Number(e.target.value))}
            >
              {budgets.map((b) => (
                <option key={b} value={b}>
                  {b.toLocaleString("en-US")}
                </option>
              ))}
            </select>
          </div>
          <div className="bar-rows">
            {data.map((row) => (
              <div
                className={
                  "bar-row " + (row.method === "combined" ? "highlight" : "")
                }
                key={row.method}
              >
                <span>{labels[row.method]}</span>
                <div className="bar-track">
                  <i style={{ width: (100 * row.rmse) / standard + "%" }} />
                </div>
                <strong>{row.rmse.toFixed(4)}</strong>
              </div>
            ))}
          </div>
          <div className="research-result" aria-live="polite">
            <strong>
              {reduction.toFixed(1)}
              <small>%</small>
            </strong>
            <p>
              less root mean squared error with the combined estimator than with
              standard sampling.
            </p>
          </div>
          <div className="research-foot">
            <span>100 replications per method and budget</span>
            <a href={source}>Source data</a>
          </div>
        </div>
      </div>
    </section>
  );
}
function App() {
  const portfolio = usePortfolioMetadata();
  return (
    <>
      <a href="#laboratories" className="skip">
        Skip to laboratories
      </a>
      <div className="mast" id="top">
        <header className="wrap nav">
          <Brand />
          <nav aria-label="Main navigation">
            <a href="#laboratories">Laboratories</a>
            <a href="#projects">Projects</a>
            <a href="#field-note">Field note</a>
            <a href={github} className="github">
              <GitMark />
              <span>GitHub</span>
            </a>
          </nav>
        </header>
        <main className="hero wrap" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="short-rule" />
              Computational finance &amp; software
            </div>
            <h1 id="hero-title">
              <span>Coding</span>
              <em>
                Journey<span className="hero-dot">.</span>
              </em>
            </h1>
            <p>
              I’m Laksh. I build tools to study how money grows, how options are
              priced, and how uncertainty changes the answer.
            </p>
            <a href="#laboratories" className="primary-link">
              Explore the laboratories
            </a>
          </div>
          <Surface />
        </main>
        <div className="wrap metric-strip" aria-label="Portfolio at a glance">
          <div>
            <strong>{String(totals.previews).padStart(2, '0')}</strong>
            <span>Interactive previews</span>
          </div>
          <div>
            <strong>{totals.tests.toLocaleString('en-US')}</strong>
            <span>Recorded tests</span>
          </div>
          <div>
            <strong>{String(totals.apps).padStart(2, '0')}</strong>
            <span>Public applications</span>
          </div>
        </div>
      </div>
      <Laboratories metadata={portfolio.metadata} />
      <FieldNote />
      <PortfolioDirectory {...portfolio} />
      <footer>
        <div className="wrap footer-inner">
          <Brand />
          <p className="portfolio-credit">Maintained by Laksh Suri · Established 2026</p>
          <a href={github + "/coding-journey"}>Portfolio source</a>
          <a href="#top">Back to top</a>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
