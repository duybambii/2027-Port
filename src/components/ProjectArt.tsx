/*
  One drawing per project, made from simple shapes.
  They stand in for product screens until you export the real ones.
  Everything here is invented: no real names, numbers or data.
*/
import type { Project } from "@/content/projects";

const ink = "#161412";

function Quota() {
  const rows = [
    { count: 6, of: 8, bar: 120 },
    { count: 8, of: 8, bar: 160 },
    { count: 3, of: 7, bar: 68 },
  ];
  return rows.map((r, i) => (
    <g key={i} transform={`translate(${i * 14} ${18 + i * 78})`}>
      <rect width="370" height="66" rx="12" fill="#fff" />
      <circle cx="34" cy="33" r="16" fill={["#ffc629", "#8fd3f7", "#f7a6cf"][i]} />
      <rect x="62" y="20" width={[92, 74, 104][i]} height="9" rx="4.5" fill={ink} />
      <rect x="62" y="39" width="160" height="8" rx="4" fill="#ecebe9" />
      <rect x="62" y="39" width={r.bar} height="8" rx="4" fill="#ff6a3d" />
      <circle cx="256" cy="33" r="15" fill="none" stroke={ink} strokeWidth="2" />
      <path d="M250 33h12" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <text x="299" y="39" textAnchor="middle" fontSize="18" fontWeight="600" fill={ink}>{`${r.count}/${r.of}`}</text>
      <circle cx="342" cy="33" r="15" fill={r.count === r.of ? "#d9d7d4" : ink} />
      <path d="M336 33h12M342 27v12" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ));
}

function Airspace() {
  const flights = [
    { d: "M20 190C110 60 220 30 372 74", x: 372, y: 74, r: 16, floor: 214, c: "#ffc629" },
    { d: "M60 236C130 130 250 120 306 26", x: 306, y: 26, r: -58, floor: 196, c: "#fff" },
    { d: "M388 206C300 150 210 150 120 96", x: 120, y: 96, r: 211, floor: 206, c: "#ff8f6d" },
  ];
  return (
    <>
      <g fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5">
        {[190, 140, 90, 42].map((r) => (
          <ellipse key={r} cx="205" cy="208" rx={r} ry={r * 0.26} />
        ))}
        <path d="M15 208h380M205 158v100" />
      </g>
      {flights.map((f) => (
        <g key={f.x}>
          <path d={`M${f.x} ${f.y}V${f.floor}`} stroke={f.c} strokeWidth="1.5" strokeDasharray="3 6" />
          <ellipse cx={f.x} cy={f.floor} rx="9" ry="3" fill={f.c} />
          <path d={f.d} fill="none" stroke={f.c} strokeWidth="4" strokeLinecap="round" />
          <path
            transform={`translate(${f.x} ${f.y}) rotate(${f.r})`}
            d="M20 0 4 4-4 18h-6l4-15-10 1-5 6h-4l3-10-3-10h4l5 6 10 1-4-15h6L4-4Z"
            fill="#fff"
          />
        </g>
      ))}
    </>
  );
}

function Intake() {
  return (
    <>
      <g transform="rotate(-7 90 140)">
        <rect x="14" y="24" width="158" height="212" rx="4" fill="#fff" />
        <g fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round">
          <path d="M34 56c10-12 14 10 24-2s12 10 22-2 14 8 24 0" />
          <path d="M34 92c8-8 16 8 26-2s18 8 30-2 16 6 34-2 10 4 18 0" />
          <path d="M34 124c14-10 16 8 28-2s16 8 28 0" />
          <path d="M34 158c8-8 16 8 26-2s18 8 30-2 16 6 34-2" />
          <path d="M34 192c14-10 16 8 28-2" />
        </g>
      </g>
      <g transform="translate(196 14)">
        <rect width="198" height="236" rx="18" fill={ink} />
        <rect x="10" y="10" width="178" height="216" rx="9" fill="#fff" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(26 ${30 + i * 48})`}>
            <rect width={[54, 78, 42][i]} height="7" rx="3.5" fill={ink} />
            <rect y="14" width="146" height="24" rx="6" fill="#e3f3fc" />
            <rect x="10" y="23" width={[70, 48, 92][i]} height="6" rx="3" fill="#2b87b8" />
          </g>
        ))}
        <rect x="26" y="180" width="146" height="32" rx="8" fill="#2443e8" />
        <path d="m91 196 6 6 11-12" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
}

function Route() {
  return (
    <>
      <path d="M10 60h380M10 150h380M10 232h380M70 10v240M196 10v240M318 10v240" stroke="#fff" strokeOpacity=".75" strokeWidth="14" />
      <path
        d="M70 236V150H196V60H318"
        fill="none"
        stroke={ink}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1 15"
      />
      <circle cx="70" cy="236" r="13" fill="#fff" stroke={ink} strokeWidth="6" />
      <path d="M318 66c-24-28-33-39-33-53a33 33 0 0 1 66 0c0 14-9 25-33 53Z" transform="translate(0 22)" fill="#2443e8" />
      <circle cx="318" cy="35" r="12" fill="#fff" />
      <g transform="translate(226 128)">
        <rect width="166" height="84" rx="14" fill="#fff" />
        {["#ff6a3d", "#8fd3f7", "#f7a6cf"].map((c, i) => (
          <circle key={c} cx={30 + i * 22} cy="28" r="14" fill={c} stroke="#fff" strokeWidth="3" />
        ))}
        <rect x="16" y="54" width="104" height="8" rx="4" fill={ink} />
        <rect x="16" y="68" width="64" height="6" rx="3" fill="#cfccc8" />
      </g>
    </>
  );
}

function Yarn() {
  return (
    <>
      <path d="M170 214c60 44 92-34 132-10s-8 58-22 32 42-66 112-34" fill="none" stroke="#d3213d" strokeWidth="6" strokeLinecap="round" />
      <circle cx="136" cy="128" r="104" fill="#d3213d" />
      <g fill="none" stroke="#ff7d8c" strokeWidth="4" strokeLinecap="round">
        {[-62, -28, 6, 40, 74].map((r, i) => (
          <g key={r} transform={`rotate(${r} 136 128)`}>
            <ellipse cx="136" cy="128" rx="101" ry={26 + i * 9} />
            <ellipse cx="136" cy="128" rx="101" ry={12 + i * 9} />
          </g>
        ))}
      </g>
      {[
        [292, 60, "#ffc629"],
        [340, 96, "#8fd3f7"],
        [286, 128, "#fff"],
      ].map(([x, y, c]) => (
        <g key={String(x)} transform={`translate(${x} ${y})`} fill="none" stroke={String(c)} strokeWidth="8" strokeLinecap="round">
          <path d="M-14-12 14 12M14-12-14 12" />
        </g>
      ))}
    </>
  );
}

const drawings = { quota: Quota, airspace: Airspace, intake: Intake, route: Route, yarn: Yarn };

export default function ProjectArt({ art, className }: { art: Project["art"]; className?: string }) {
  const Drawing = drawings[art];
  return (
    <svg viewBox="0 0 410 262" aria-hidden className={className}>
      <Drawing />
    </svg>
  );
}
