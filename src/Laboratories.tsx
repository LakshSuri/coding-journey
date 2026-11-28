import { useEffect, useMemo, useRef, useState } from "react";
import Plot from "./Plot";
import { projectWebsite, type Metadata } from "./PortfolioDirectory";
import {
  growthGraph,
  optionGraph,
  simulationGraph,
  type Project,
} from "./models";

const projects = {
  finance: {
    tab: "Finance Calculator",
    title: "Compound growth",
    copy: "See when earnings start to outweigh the money you put in. Change the rate or the monthly deposit and follow the two lines.",
    note: "$1,000 to start. Deposits arrive at month-end. The annual rate is effective.",
    repo: "finance-calculator",
  },
  derivatives: {
    tab: "Derivatives Pricing",
    title: "Pricing an option",
    copy: "What is time worth in a contract? Compare a European option’s model value today with its payoff at expiration.",
    note: "$100 strike. The annual risk-free rate is 5% and the continuous dividend yield is 2%.",
    repo: "derivatives-pricing-lab",
  },
  simulation: {
    tab: "Monte Carlo",
    title: "A range of outcomes",
    copy: "Identical assumptions can lead to very different paths. Change the volatility and compare the middle outcome with the outer percentiles.",
    note: "1,200 paths start at $10,000, with normally distributed annual simple returns averaging 7%. The band spans the 10th to 90th percentiles.",
    repo: "monte-carlo-simulator",
  },
} as const;
const names = Object.keys(projects) as Project[];
function fromHash() {
  const key = location.hash.slice(1);
  return names.find((name) => key === name);
}

function Range({
  label,
  value,
  set,
  min,
  max,
  step = 1,
  format,
}: {
  label: string;
  value: number;
  set: (n: number) => void;
  min: number;
  max: number;
  step?: number;
  format: (n: number) => string;
}) {
  return (
    <label className="range-control">
      <span>
        {label}
        <output>{format(value)}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        aria-valuetext={format(value)}
        onChange={(e) => set(Number(e.target.value))}
        style={
          {
            "--fill": ((value - min) / (max - min)) * 100 + "%",
          } as React.CSSProperties
        }
      />
    </label>
  );
}
function Choices<T extends string | number>({
  label,
  values,
  value,
  set,
  format = String,
}: {
  label: string;
  values: readonly T[];
  value: T;
  set: (n: T) => void;
  format?: (n: T) => string;
}) {
  return (
    <div className="choice-control">
      <span>{label}</span>
      <div className="segments" role="group" aria-label={label}>
        {values.map((v) => (
          <button key={v} aria-pressed={v === value} onClick={() => set(v)}>
            {format(v)}
          </button>
        ))}
      </div>
    </div>
  );
}
export default function Laboratories({ metadata }: { metadata: Record<string, Metadata> }) {
  const [active, setActive] = useState<Project>(fromHash() ?? "finance");
  const [rate, setRate] = useState(7),
    [years, setYears] = useState(20),
    [monthly, setMonthly] = useState(100);
  const [kind, setKind] = useState<"call" | "put">("call"),
    [months, setMonths] = useState(12),
    [vol, setVol] = useState(25);
  const [sVol, setSVol] = useState(15),
    [seed, setSeed] = useState(11);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    function sync() {
      const name = fromHash();
      if (location.hash === "#laboratories") setActive("finance");
      if (name) {
        setActive(name);
        requestAnimationFrame(() =>
          section.current?.scrollIntoView({ behavior: "instant" }),
        );
      }
    }
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  function choose(name: Project) {
    if (active !== name) history.pushState(null, "", "#" + name);
    setActive(name);
  }
  function switchTab(e: React.KeyboardEvent, index: number) {
    let i = index;
    if (e.key === "ArrowRight") i = (index + 1) % names.length;
    else if (e.key === "ArrowLeft")
      i = (index + names.length - 1) % names.length;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = names.length - 1;
    else return;
    e.preventDefault();
    choose(names[i]);
    document.getElementById("tab-" + names[i])?.focus();
  }
  const project = projects[active];
  const website = projectWebsite(project.repo, metadata);
  const graph = useMemo(() => {
    if (active === "finance") return growthGraph(rate, years, monthly);
    if (active === "derivatives") return optionGraph(kind, months, vol);
    return simulationGraph(sVol, seed);
  }, [active, rate, years, monthly, kind, months, vol, sVol, seed]);

  return (
    <section
      className="lab-section"
      id="laboratories"
      ref={section}
      aria-labelledby="lab-title"
    >
      <div className="wrap">
        <div className="section-head">
          <h2 id="lab-title">
            The <em>laboratories.</em>
          </h2>
          <p>
            Explore selected experiments based on Python model outputs. For full
            applications, documentation and the development roadmap, see the <a href="#projects">project directory</a>.
          </p>
        </div>
        <div className="lab-tabs" role="tablist" aria-label="Research project">
          {names.map((name, i) => (
            <button
              key={name}
              id={"tab-" + name}
              role="tab"
              aria-selected={active === name}
              aria-controls="lab-panel"
              tabIndex={active === name ? 0 : -1}
              onKeyDown={(e) => switchTab(e, i)}
              onClick={() => choose(name)}
            >
              <i aria-hidden="true" className={"tab-icon " + name} />
              {projects[name].tab}
            </button>
          ))}
        </div>
        <div
          id="lab-panel"
          className="lab-grid"
          role="tabpanel"
          aria-labelledby={"tab-" + active}
        >
          <div className="experiment" key={active}>
            <h3>{project.title}</h3>
            <p>{project.copy}</p>
            <div className="controls">
              {active === "finance" && (
                <>
                  <Range
                    label="Annual growth"
                    value={rate}
                    set={setRate}
                    min={-5}
                    max={12}
                    format={(v) => v + "%"}
                  />
                  <Range
                    label="Monthly deposit"
                    value={monthly}
                    set={setMonthly}
                    min={0}
                    max={500}
                    step={25}
                    format={(v) => "$" + v}
                  />
                  <Choices
                    label="Time horizon"
                    values={[5, 10, 20, 30]}
                    value={years}
                    set={setYears}
                    format={(v) => v + "y"}
                  />
                </>
              )}
              {active === "derivatives" && (
                <>
                  <Choices
                    label="Contract"
                    values={["call", "put"] as const}
                    value={kind}
                    set={setKind}
                    format={(v) => (v === "call" ? "Call" : "Put")}
                  />
                  <Range
                    label="Annual volatility"
                    value={vol}
                    set={setVol}
                    min={10}
                    max={40}
                    step={5}
                    format={(v) => v + "%"}
                  />
                  <Choices
                    label="Time to expiry"
                    values={[3, 6, 12, 24]}
                    value={months}
                    set={setMonths}
                    format={(v) => v + "m"}
                  />
                </>
              )}
              {active === "simulation" && (
                <>
                  <Range
                    label="Annual volatility"
                    value={sVol}
                    set={setSVol}
                    min={5}
                    max={30}
                    step={5}
                    format={(v) => v + "%"}
                  />
                  <Choices
                    label="Sample seed"
                    values={[11, 29, 47]}
                    value={seed}
                    set={setSeed}
                  />
                </>
              )}
            </div>
            <details className="assumptions">
              <summary>Model assumptions</summary>
              <p>{project.note}</p>
            </details>
            <div className="source-links">
              <a href={"https://github.com/LakshSuri/" + project.repo}>
                Project source
              </a>
              {website && (
                <a href={website.href}>{website.label}</a>
              )}
              {!website && (
                <a href={"https://github.com/LakshSuri/" + project.repo + "#readme"}>
                  Full project & local run instructions
                </a>
              )}
            </div>
          </div>
          <Plot graph={graph} />
        </div>
      </div>
    </section>
  );
}
