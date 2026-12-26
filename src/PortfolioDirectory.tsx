import { useEffect, useState } from "react";
import "./portfolio-directory.css";
import { names, projects as labs } from "./catalog";

const owner = "LakshSuri";
const github = `https://github.com/${owner}`;
const api = `https://api.github.com/repos/${owner}`;

type Project = {
  slug: string;
  title: string;
  area: string;
  status: string;
  available?: boolean;
  recordedRelease?: string;
  recordedTests?: number;
  report?: string;
  application?: string;
  features: string;
};

// Preserve the curated research sequence; discover additional public projects below.
// Keep the display order independent of GitHub creation dates.
const projects: Project[] = [
  { slug: "coding-journey", title: "Coding Journey", area: "Portfolio infrastructure", status: "Active portfolio", available: true, features: "Interactive experiments, source documentation, and research roadmap." },
  { slug: "finance-calculator", recordedTests: 225, report: "research/technical_report.md", title: "Finance Calculator", area: "Financial mathematics", status: "Released · public application", available: true, recordedRelease: "v1.0.0", application: "https://finance-research-lab.streamlit.app", features: "Five workspaces: overview, growth, financial mathematics, scenarios, and methodology. Eight analytical chart types." },
  { slug: "derivatives-pricing-lab", recordedTests: 309, report: "research/technical_report.md", title: "Derivatives Pricing Laboratory", area: "Numerical valuation", status: "Released · public application", available: true, recordedRelease: "v1.1.0", application: "https://derivatives-research-lab.streamlit.app", features: "Seven workspaces, analytical and binomial valuation, Monte Carlo estimators, Greeks, implied volatility, pricing surfaces and research library." },
  { slug: "stochastic-volatility-lab", recordedTests: 141, report: "research/technical_report.md", title: "Stochastic Volatility Laboratory", area: "Stochastic processes", status: "Released · public application", available: true, recordedRelease: "v1.0.1", application: "https://stochastic-volatility-lab.streamlit.app/", features: "Seven workspaces covering Heston variance dynamics, stochastic simulation, option pricing, parameter calibration, volatility surfaces and numerical validation." },
  { slug: "monte-carlo-simulator", recordedTests: 143, report: "research/technical_report.md", title: "Monte Carlo Research Laboratory", area: "Numerical simulation", status: "Released · public application", available: true, recordedRelease: "v1.0.0", application: "https://monte-carlo-research-lab.streamlit.app/", features: "Eight workspaces covering simulation, variance reduction, convergence, tail risk, jump diffusion, asset correlation and mean reversion." },
  { slug: "portfolio-optimization-engine", recordedTests: 119, report: "research/technical_report.md", title: "Portfolio Optimization Engine", area: "Mathematical optimization", status: "Released · public application", available: true, recordedRelease: "v1.0.0", application: "https://portfolio-optimization-research-lab.streamlit.app/", features: "Eight workspaces covering constrained allocation, efficient frontiers, covariance shrinkage, risk attribution, bootstrap uncertainty and rolling evaluation." },
  { slug: "financial-risk-lab", recordedTests: 138, report: "research/technical_report.md", title: "Financial Risk Laboratory", area: "Risk measurement", status: "Released · public application", available: true, recordedRelease: "v1.0.0", application: "https://financial-risk-research-lab.streamlit.app/", features: "Eight workspaces covering loss distributions, tail estimation, stress testing, reverse stress analysis, risk attribution, rolling forecasts, exception coverage and bootstrap uncertainty." },
  { slug: "quantitative-factor-research", title: "Quantitative Factor Research", area: "Empirical statistics", status: "Planned", features: "Factor analysis, statistical validation and reproducible research (planned)." },
  { slug: "quantitative-research-platform", title: "Quantitative Research Platform", area: "Integrated research infrastructure", status: "Planned flagship", features: "Integration of validated research engines into a unified workspace (planned)." },
];

export const totals = {
  previews: names.length,
  tests: projects.reduce((sum, p) => sum + (p.recordedTests ?? 0), 0),
  apps: projects.filter(p => p.application).length,
};

export type Metadata = { release?: string | null; homepage?: string; pushed?: string };
type GithubRepo = { name?: string; homepage?: unknown; pushed_at?: unknown; description?: unknown; fork?: boolean; private?: boolean; archived?: boolean; owner?: { login?: string } };

export function projectWebsite(slug: string, metadata: Record<string, Metadata>) {
  if (slug === "coding-journey") return undefined;
  const fallback = projects.find(p => p.slug === slug)?.application;
  const href = safeHttps(metadata[slug]?.homepage) ?? safeHttps(fallback);
  if (!href) return undefined;
  const isApp = new URL(href).hostname.endsWith(".streamlit.app") || href === safeHttps(fallback);
  return { href, label: isApp ? "Launch application" : "Project website", isApp };
}

function safeHttps(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch { /* no valid URL */ }
  return undefined;
}

export function usePortfolioMetadata() {
  const [metadata, setMetadata] = useState<Record<string, Metadata>>({});
  const [additionalProjects, setAdditionalProjects] = useState<Project[]>([]);
  const [state, setState] = useState<"loading" | "live" | "partial" | "fallback">("loading");
  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;
    const timeout = window.setTimeout(() => controller.abort(), 8500);
    async function load() {
      const known: Record<string, Metadata> = {};
      let partial = false;
      const additional: Project[] = [];
      try {
        // Fetch each curated repository independently. A private/nonexistent repo
        // is never linked merely because its slug appears in the roadmap.
        await Promise.all(projects.map(async (p) => {
          try {
            const response = await fetch(`${api}/${p.slug}`, { signal: controller.signal });
            if (response.status === 404 && !p.available) return;
            if (!response.ok) throw new Error("Repository metadata unavailable");
            const data = await response.json() as GithubRepo;
            if (data.name !== p.slug) throw new Error("Unexpected repository");
            const item: Metadata = {
              homepage: safeHttps(data.homepage),
              pushed: typeof data.pushed_at === "string" ? data.pushed_at : undefined,
            };
            known[p.slug] = item;
            if (p.slug === "coding-journey") return;
            const release = await fetch(`${api}/${p.slug}/releases/latest`, { signal: controller.signal });
            if (release.status === 404) item.release = null;
            else if (release.ok) {
              const data = await release.json() as { tag_name?: unknown; draft?: boolean; prerelease?: boolean };
              if (typeof data.tag_name === "string" && !data.draft && !data.prerelease) item.release = data.tag_name;
              else partial = true;
            } else partial = true;
          } catch { partial = true; }
        }));
        // Discover additional public repositories without treating forks or the
        // special profile README repository as original coding projects.
        try {
          const curated = new Set(projects.map(p => p.slug.toLowerCase()));
          const seen = new Set<string>();
          for (let page = 1; page <= 10; page++) {
            const response = await fetch(`https://api.github.com/users/${owner}/repos?type=owner&sort=full_name&per_page=100&page=${page}`, { signal: controller.signal });
            if (!response.ok) throw new Error("Project discovery unavailable");
            const rows = await response.json() as GithubRepo[];
            if (!Array.isArray(rows)) throw new Error("Unexpected repository list");
            for (const row of rows) {
              const slug = row.name;
              if (typeof slug !== "string" || !/^[a-zA-Z0-9_.-]+$/.test(slug) || row.private || row.fork || row.owner?.login?.toLowerCase() !== owner.toLowerCase()) continue;
              const key = slug.toLowerCase();
              if (key === owner.toLowerCase() || curated.has(key) || seen.has(key)) continue;
              seen.add(key);
              known[slug] = {
                homepage: safeHttps(row.homepage),
                pushed: typeof row.pushed_at === "string" ? row.pushed_at : undefined,
              };
              additional.push({
                slug, title: slug.replace(/[-_]+/g, " ").replace(/\b\w/g, char => char.toUpperCase()),
                area: "Additional public project", status: row.archived ? "Archived repository" : "Public repository",
                available: true,
                features: typeof row.description === "string" && row.description.trim() ? row.description : "Explore the source and documentation on GitHub.",
              });
            }
            if (rows.length < 100) break;
            if (page === 10) partial = true;
          }
        } catch { partial = true; }
        if (!mounted) return;
        setAdditionalProjects(additional);
        setMetadata(known);
        setState(Object.keys(known).length ? (partial ? "partial" : "live") : "fallback");
      } finally { window.clearTimeout(timeout); }
    }
    void load();
    return () => { mounted = false; controller.abort(); window.clearTimeout(timeout); };
  }, []);
  return { metadata, state, additionalProjects };
}

const descriptions = {
  loading: "Checking public GitHub metadata…",
  live: "Public GitHub metadata refreshed. Test counts and roadmap descriptions are recorded, not live.",
  partial: "Some GitHub information is unavailable. Recorded values are shown where needed.",
  fallback: "GitHub metadata is unavailable. Showing recorded portfolio information.",
};

export default function PortfolioDirectory({ metadata, state, additionalProjects }: ReturnType<typeof usePortfolioMetadata>) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <section className="portfolio-directory" id="projects" aria-labelledby="directory-title">
      <div className="wrap">
        <div className="directory-intro">
          <div>
            <div className="eyebrow"><span className="short-rule" /> Project index / 01–{String(projects.length + additionalProjects.length).padStart(2, "0")}</div>
            <h2 id="directory-title">The research <em>directory.</em></h2>
          </div>
          <p>Explore the full applications, inspect their source code, and follow the planned sequence of research. The experiments above are previews, not replacements for the complete software.</p>
        </div>
        <p className="directory-sync" role="status">{descriptions[state]}</p>
        <ol className="directory-list">
          {[...projects, ...additionalProjects].map((p, i) => {
            const demo = names.find(name => labs[name].repo === p.slug);
            const data = metadata[p.slug];
            const available = p.available || Boolean(data);
            const release = data?.release === null ? undefined : (data?.release ?? p.recordedRelease);
            const website = projectWebsite(p.slug, metadata);
            const status = !p.available && data ? "Repository available · progress not verified" : p.status;
            const open = expanded === p.slug;
            return (
              <li key={p.slug}>
                <div className="directory-row">
                  <span className="directory-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <div className="directory-name"><h3>{p.title}</h3><span>{p.area}</span></div>
                  <div className="directory-state"><span>{status}</span>{release && <span className="directory-version">{release}{data?.release === undefined ? " · recorded" : ""}</span>}{website && <a className="directory-direct" href={website.href}>{website.label} ↗</a>}{p.slug === "finance-calculator" && !website && <a className="directory-direct" href={`${github}/${p.slug}#readme`}>Local run instructions ↗</a>}</div>
                  <button className="directory-toggle" aria-expanded={open} aria-controls={`project-detail-${p.slug}`} onClick={() => setExpanded(open ? null : p.slug)} aria-label={`${open ? "Hide" : "Show"} ${p.title} details`}><span aria-hidden="true">{open ? "−" : "+"}</span></button>
                </div>
                <div className="directory-detail" id={`project-detail-${p.slug}`} hidden={!open}>
                  <p>{p.features}</p>
                  <div className="directory-links">
                    {website && <a className="directory-primary" href={website.href}>{website.label} <span aria-hidden="true">↗</span></a>}
                    {demo && <a href={`#${demo}`} onClick={() => {
                      if (location.hash === "#" + demo) {
                        document.getElementById("tab-" + demo)?.focus({ preventScroll: true });
                        document.getElementById("laboratories")?.scrollIntoView();
                      }
                    }}>Interactive preview <span aria-hidden="true">↑</span></a>}
                    {available && <a href={`${github}/${p.slug}`}>Repository <span aria-hidden="true">↗</span></a>}
                    {available && <a href={`${github}/${p.slug}#readme`}>Documentation <span aria-hidden="true">↗</span></a>}
                    {available && release && <a href={`${github}/${p.slug}/releases/tag/${encodeURIComponent(release)}`}>Release notes <span aria-hidden="true">↗</span></a>}
                    {available && !release && p.slug !== "coding-journey" && <a href={`${github}/${p.slug}/releases`}>Release history <span aria-hidden="true">↗</span></a>}
                    {p.report && <a href={`${github}/${p.slug}/blob/main/${p.report}`}>Technical report <span aria-hidden="true">↗</span></a>}
                    {!available && <span>Not yet published in this portfolio.</span>}
                  </div>
                  {p.slug === "finance-calculator" && !website && <p className="directory-note">The complete Streamlit application runs locally. Public hosting is not yet verified.</p>}
                </div>
              </li>
            );
          })}
        </ol>
        <div className="directory-end"><span>Established 2026 / Educational and computational research</span><a href={github}>GitHub profile ↗</a></div>
      </div>
    </section>
  );
}
