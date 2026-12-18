"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { LucideIcon } from "lucide-react";

export const ink = "#243b58",
  blue = "#3557ad",
  teal = "#177360",
  amber = "#96600c",
  red = "#ab403e";
export const washes = ["#dfe8ff", "#cfeee4", "#ffe2a8", "#ecdff5", "#fadbd5"];
const Description = createContext("");
export type Kind = "Interactivo" | "Animado" | "Imagen";
export function Frame({
  title,
  alt,
  kind = "Interactivo",
  children,
}: {
  title: string;
  alt: string;
  kind?: Kind;
  children: ReactNode;
}) {
  return (
    <figure className="lessonVisual" data-kind={kind} aria-label={title}>
      <figcaption>
        <span className="eyebrow">
          {kind === "Imagen" ? "Ilustración" : "Visual " + kind.toLowerCase()}
        </span>
        <h2>{title}</h2>
      </figcaption>
      <Description.Provider value={alt}>{children}</Description.Provider>
    </figure>
  );
}
export function Board({
  height = 165,
  children,
}: {
  height?: number;
  children: ReactNode;
}) {
  const alt = useContext(Description),
    title = useId();
  return (
    <svg
      className="visualBoard"
      role="img"
      aria-labelledby={title}
      viewBox={`0 0 340 ${height}`}
    >
      <title id={title}>{alt}</title>
      {children}
    </svg>
  );
}
export function Label({
  x,
  y,
  children,
  small = false,
  center = false,
  color = ink,
}: {
  x: number;
  y: number;
  children: ReactNode;
  small?: boolean;
  center?: boolean;
  color?: string;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={center ? "middle" : "start"}
      fill={color}
      fontSize={small ? 11 : 14}
      fontWeight={small ? 550 : 650}
    >
      {children}
    </text>
  );
}
export function Tile({
  x,
  y,
  w = 96,
  h = 76,
  icon: Icon,
  label,
  fill = washes[0],
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  icon: LucideIcon;
  label: string;
  fill?: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="10"
        fill={fill}
        stroke="#879aac"
      />
      <Icon x={x + w / 2 - 13} y={y + 9} width={26} height={26} color={ink} />
      <Label x={x + w / 2} y={y + h - 12} small center>
        {label}
      </Label>
    </g>
  );
}
export function Path({ d, color = blue }: { d: string; color?: string }) {
  return (
    <path
      d={d}
      stroke={color}
      fill="none"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}
export function Choices({
  labels,
  value,
  onChange,
}: {
  labels: string[];
  value: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className="visualChoices">
      {labels.map((label, i) => (
        <button
          type="button"
          key={label}
          aria-pressed={value === i}
          onClick={() => onChange(i)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function SelectScene({
  labels,
  children,
}: {
  labels: string[];
  children: (i: number, select: (index: number) => void) => ReactNode;
}) {
  const [value, set] = useState(0);
  return (
    <>
      {children(value, set)}
      <Choices labels={labels} value={value} onChange={set} />
    </>
  );
}
export function Slider({
  label,
  value,
  min = 0,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="visualField">
      {label} · {value}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
export function Checklist({
  labels,
  children,
  initial = [],
}: {
  labels: string[];
  children: (picked: number[]) => ReactNode;
  initial?: number[];
}) {
  const [picked, set] = useState<number[]>(initial);
  return (
    <>
      {children(picked)}
      <div className="visualChoices">
        {labels.map((label, i) => (
          <button
            type="button"
            aria-pressed={picked.includes(i)}
            key={label}
            onClick={() =>
              set((p) => (p.includes(i) ? p.filter((v) => v !== i) : [...p, i]))
            }
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
export function Note({ children }: { children: ReactNode }) {
  return <p className="visualNote">{children}</p>;
}
export function Meter({
  x = 18,
  y,
  width = 304,
  fraction,
  color = teal,
}: {
  x?: number;
  y: number;
  width?: number;
  fraction: number;
  color?: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={width} height="9" rx="4" fill="#d6dfdf" />
      <rect
        x={x}
        y={y}
        width={Math.min(1, Math.max(0, fraction)) * width}
        height="9"
        rx="4"
        fill={color}
      />
    </g>
  );
}
// A single pass when the scene enters view. The full diagram is available in reduced motion.
export function Sequence({
  steps,
  children,
}: {
  steps: number;
  children: (step: number) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, set] = useState(steps - 1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    const finish = () => {
      clearInterval(timer);
      set(steps - 1);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        if (media.matches) return finish();
        let current = 0;
        set(current);
        timer = setInterval(() => {
          current++;
          set(current);
          if (current >= steps - 1) clearInterval(timer);
        }, 800);
      },
      { threshold: 0.25 },
    );
    const change = () => {
      if (media.matches) {
        observer.disconnect();
        finish();
      }
    };
    observer.observe(el);
    media.addEventListener("change", change);
    return () => {
      observer.disconnect();
      clearInterval(timer);
      media.removeEventListener("change", change);
    };
  }, [steps]);
  return (
    <div ref={ref} data-frame={step}>
      {children(step)}
    </div>
  );
}
export type Station = [string, string, LucideIcon];
export function Timeline({ items, step }: { items: Station[]; step: number }) {
  return (
    <Board height={items.length * 54 + 12}>
      <Path d={`M28 32V${(items.length - 1) * 54 + 32}`} color="#a6b6bb" />
      {items.map(([name, detail, Icon], i) => (
        <g key={name} className="visualStation">
          <circle
            cx="28"
            cy={32 + i * 54}
            r="17"
            fill={i <= step ? washes[i % 5] : "#f7f7f0"}
            stroke={i === step ? blue : "#a6b6bb"}
            strokeWidth={i === step ? 3 : 1}
          />
          <Icon x={18} y={22 + i * 54} width={20} height={20} color={ink} />
          <Label x={57} y={28 + i * 54}>
            {name}
          </Label>
          <Label x={57} y={46 + i * 54} small>
            {detail}
          </Label>
        </g>
      ))}
    </Board>
  );
}
export function Film({
  title,
  alt,
  items,
}: {
  title: string;
  alt: string;
  items: Station[];
}) {
  return (
    <Frame title={title} alt={alt} kind="Animado">
      <Sequence steps={items.length}>
        {(step) => <Timeline items={items} step={step} />}
      </Sequence>
    </Frame>
  );
}
export function Paper({
  x,
  y,
  w = 148,
  title,
  lines,
  fill = washes[0],
}: {
  x: number;
  y: number;
  w?: number;
  title: string;
  lines: string[];
  fill?: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={42 + lines.length * 20}
        rx="7"
        fill={fill}
        stroke="#a7b2b3"
      />
      <Label x={x + 8} y={y + 22}>
        {title}
      </Label>
      {lines.map((line, i) => (
        <Label key={i} x={x + 8} y={y + 45 + i * 20} small>
          {line}
        </Label>
      ))}
    </g>
  );
}
