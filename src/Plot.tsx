import { useEffect, useId, useRef, useState } from "react";
import type { Graph } from "./models";
import { compact, money } from "./models";

function tickStep(maximum: number, count: number) {
  const raw = maximum / count || 1;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  return (
    ([1, 2, 2.5, 5, 10].find((n) => n * magnitude >= raw) || 10) * magnitude
  );
}

function download(graph: Graph) {
  const rows = [
    [graph.xLabel, ...graph.series.map((s) => s.label + (graph.unit === "USD" ? "" : " (%)"))],
    ...graph.x.map((x, i) => [
      x,
      ...graph.series.map((s) => s.values[i].toFixed(6)),
    ]),
  ];
  const url = URL.createObjectURL(
    new Blob([rows.map((row) => row.join(",")).join("\r\n") + "\r\n"], {
      type: "text/csv;charset=utf-8",
    }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download =
    graph.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Plot({ graph }: { graph: Graph }) {
  const clip = useId(),
    gradient = useId();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(580),
    [seen, setSeen] = useState(false);
  const [progress, setProgress] = useState(1),
    [replay, setReplay] = useState(0);
  const [selected, select] = useState<number | null>(null);
  const [reduced, reduce] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const el = box.current!;
    const resize = new ResizeObserver(([entry]) =>
      setWidth(Math.max(220, entry.contentRect.width)),
    );
    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          visibility.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => reduce(media.matches);
    resize.observe(el);
    visibility.observe(el);
    media.addEventListener("change", change);
    return () => {
      resize.disconnect();
      visibility.disconnect();
      media.removeEventListener("change", change);
    };
  }, []);
  useEffect(() => {
    if (reduced || !seen) {
      setProgress(reduced ? 1 : 0);
      return;
    }
    let frame = 0,
      start: number | undefined;
    setProgress(0);
    function animate(time: number) {
      start ??= time;
      const t = Math.min(1, (time - start) / 900);
      setProgress(1 - (1 - t) ** 1.45);
      if (t < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [graph.curve ?? graph, replay, reduced, seen]);
  useEffect(() => select(null), [graph, replay]);

  const h = 236,
    left = 47,
    right = 16,
    top = 13,
    bottom = h - 36,
    plotWidth = width - left - right;
  const step = tickStep(Math.max(...graph.series.flatMap((s) => s.values)), 4);
  const ymax =
    Math.ceil(Math.max(...graph.series.flatMap((s) => s.values)) / step) *
      step || 1;
  const last = graph.x.length - 1;
  const px = (i: number) => left + (i / last) * plotWidth;
  const py = (v: number) => bottom - (v / ymax) * (bottom - top);
  const line = (values: number[]) =>
    values
      .map(
        (v, i) => (i ? "L" : "M") + px(i).toFixed(2) + " " + py(v).toFixed(2),
      )
      .join(" ");
  const rawIndex = progress * last;
  const moving = Math.min(last, Math.floor(rawIndex));
  const tracing = seen && progress < 1;
  const resting = graph.mark ?? (graph.xLabel.startsWith("Spot") ? graph.x.indexOf(100) : last);
  const value = (n: number) => graph.unit === "USD" ? money(n, 2) : n.toFixed(2) + "%";
  const axis = (n: number) => Number(n.toFixed(2));
  const inspected = selected === null ? null : Math.min(selected, last);
  const reading = inspected ?? (tracing ? moving : resting);
  const indexAt = (clientX: number) => {
    const bounds = box.current!.getBoundingClientRect();
    return Math.max(
      0,
      Math.min(
        last,
        Math.round(((clientX - bounds.left - left) / plotWidth) * last),
      ),
    );
  };
  const xText = (n: number) =>
    graph.xLabel.startsWith("Spot") ? "Spot " + money(n) : graph.xLabel.replace(" (%)", "") + " " + axis(n) +
      (graph.xLabel.endsWith("(%)") ? "%" : "");
  const ticksX = Array.from(
    new Set(
      Array.from({ length: width < 400 ? 4 : 5 }, (_, i) =>
        Math.round((i * last) / (width < 400 ? 3 : 4)),
      ),
    ),
  );
  const ticksY = Array.from(
    { length: Math.round(ymax / step) + 1 },
    (_, i) => i * step,
  );
  const key = (event: React.KeyboardEvent) => {
    let next = inspected ?? resting;
    if (event.key === "ArrowLeft") next--;
    else if (event.key === "ArrowRight") next++;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "Escape") {
      select(null);
      return;
    } else return;
    event.preventDefault();
    select(Math.min(last, Math.max(0, next)));
  };
  const primary = graph.series[0];
  return (
    <div className="plot-card">
      <div className="plot-head">
        <div>
          <span className="micro">
            {inspected !== null
              ? xText(graph.x[reading])
              : tracing
                ? "Tracing · " + xText(graph.x[reading])
                : graph.focus}
          </span>
          <strong className="plot-value">
            {value(primary.values[reading])}
          </strong>
        </div>
        {!reduced && (
          <button
            className="replay"
            aria-label="Replay chart drawing"
            onClick={() => setReplay((r) => r + 1)}
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 10a9 9 0 1 1 2 8M3 4v6h6"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Replay</span>
          </button>
        )}
      </div>
      <div className="chart-legend">
        {graph.series.map((s) => (
          <span key={s.label}>
            <i
              style={{
                borderColor: s.color,
                borderTopStyle: s.dash ? "dashed" : "solid",
              }}
            />
            {s.label}{graph.mark !== undefined && " · " + value(s.values[inspected ?? resting])}
          </span>
        ))}
      </div>
      <div
        className="plot-interact"
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label={
          graph.title + ". Inspect data with left and right arrow keys"
        }
        aria-valuemin={graph.x[0]}
        aria-valuemax={graph.x[last]}
        aria-valuenow={graph.x[reading]}
        aria-valuetext={
          xText(graph.x[reading]) +
          ", " +
          graph.series
            .map((s) => s.label + " " + value(s.values[reading]))
            .join(", ")
        }
        onKeyDown={key}
        onBlur={() => select(null)}
        onPointerMove={(e) => select(indexAt(e.clientX))}
        onPointerDown={(e) => select(indexAt(e.clientX))}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") select(null);
        }}
      >
        <svg
          width="100%"
          height={h}
          viewBox={`0 0 ${width} ${h}`}
          aria-hidden="true"
        >
          <defs>
            <clipPath id={clip}>
              <rect
                x={left - 2}
                y="0"
                width={Math.max(0, plotWidth * (inspected === null ? progress : 1) + 4)}
                height={h}
              />
            </clipPath>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={primary.color} stopOpacity=".21" />
              <stop
                offset="100%"
                stopColor={primary.color}
                stopOpacity=".015"
              />
            </linearGradient>
          </defs>
          {ticksY.map((v) => (
            <g key={v}>
              <line
                x1={left}
                x2={width - right}
                y1={py(v)}
                y2={py(v)}
                stroke="#42443e"
                strokeDasharray={v === 0 ? undefined : "2 5"}
              />
              <text x={left - 7} y={py(v) + 4} textAnchor="end">
                {compact.format(v)}
              </text>
            </g>
          ))}
          {ticksX.map((i) => (
            <text key={i} x={px(i)} y={bottom + 18} textAnchor="middle">
              {axis(graph.x[i])}
            </text>
          ))}
          <g clipPath={`url(#${clip})`}>
            {graph.band ? (
              <path
                fill="#a8cdd2"
                opacity=".10"
                d={
                  line(graph.series[graph.band[1]].values) +
                  " " +
                  graph.series[graph.band[0]].values
                    .map(
                      (_, j, a) => "L" + px(last - j) + "," + py(a[last - j]),
                    )
                    .join(" ") +
                  " Z"
                }
              />
            ) : (
              <path
                d={
                  line(primary.values) +
                  ` L${px(last)} ${bottom} L${left} ${bottom}Z`
                }
                fill={`url(#${gradient})`}
              />
            )}
            {[...graph.series].reverse().map((s) => (
              <path
                key={s.label}
                d={line(s.values)}
                fill="none"
                stroke={s.color}
                strokeWidth={s === primary ? 2.8 : 1.8}
                strokeDasharray={s.dash}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
          </g>
          {tracing && inspected === null && (
            <circle
              cx={px(rawIndex)}
              cy={py(
                primary.values[moving] +
                  (primary.values[Math.min(last, moving + 1)] -
                    primary.values[moving]) *
                    (rawIndex - moving),
              )}
              r="3.7"
              fill={primary.color}
            />
          )}
          {(inspected !== null || (!tracing && graph.mark !== undefined)) && (
            <g>
              <line
                x1={px(reading)}
                x2={px(reading)}
                y1={top}
                y2={bottom}
                stroke="#e9e6dc"
                opacity=".55"
                strokeDasharray="3 4"
              />
              {graph.series.map((s) => (
                <circle
                  key={s.label}
                  cx={px(reading)}
                  cy={py(s.values[reading])}
                  fill={s.color}
                  stroke="#171815"
                  strokeWidth="1.5"
                  r="4"
                />
              ))}
            </g>
          )}
        </svg>
        {inspected !== null && (
          <div
            aria-hidden="true"
            className="point-tip"
            style={{
              left: Math.max(
                2,
                Math.min(
                  width - 172,
                  px(reading) + (px(reading) > width * 0.55 ? -170 : 10),
                ),
              ),
              top: 8,
            }}
          >
            <b>{xText(graph.x[reading])}</b>
            {graph.series.map((s) => (
              <span key={s.label}>
                {s.label}
                <em>{value(s.values[reading])}</em>
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="axis-title">
        <span>{graph.unit}</span>
        <span>{graph.xLabel}</span>
      </div>
      <div className="plot-bottom">
        <details>
          <summary>Data table</summary>
          <div className="data-scroll">
            <table>
              <thead>
                <tr>
                  <th>{graph.xLabel}</th>
                  {graph.series.map((s) => (
                    <th key={s.label}>{s.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {graph.x.map((x, i) => (
                  <tr key={x}>
                    <th scope="row">{axis(x)}</th>
                    {graph.series.map((s) => (
                      <td key={s.label}>{value(s.values[i])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
        <button className="csv" onClick={() => download(graph)}>
          Download CSV
        </button>
      </div>
    </div>
  );
}
