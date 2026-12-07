import { useId } from "react";

import { MASCOT_POSES, type MascotPose } from "@/lib/mascot-poses";
import { cn } from "@/lib/utils";

export { MASCOT_POSES, type MascotPose };

/** Below this size (in px) the mascot stays still: a small decoration must not draw attention. */
export const MASCOT_ANIMATION_MIN_SIZE = 40;

// Brand colours of the mascot (the pink comes from the app icon, the ink from the logo outline).
const INK = "#331660";
const NOSTRIL = "#B83D68";
const SNOUT = "#FF7FA6";
const CHEEK = "#FF5C8A";
const ORANGE = "#FDA43E";
const GREEN = "#34D399";
const VIOLET = "#A78BFA";
const SKY = "#38BDF8";

type MascotProps = {
  pose?: MascotPose;
  /** Width and height in pixels. */
  size?: number;
  /** Animate even below the minimum size (e.g. the small mascot of a dialog title). */
  animated?: boolean;
  /** Accessible name when the mascot says something; without it the drawing is decorative. */
  label?: string;
  className?: string;
};

const line = { fill: "none", stroke: INK, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function OpenEye({ x }: { x: number }) {
  return (
    <g data-part="eye">
      <circle cx={x} cy={80} r={5.5} fill={INK} />
      <circle cx={x + 1.8} cy={77.8} r={1.9} fill="#fff" />
    </g>
  );
}

function HappyEyes() {
  return (
    <g data-part="eyes" {...line}>
      <path d="M72 83 Q80 72 88 83" />
      <path d="M112 83 Q120 72 128 83" />
    </g>
  );
}

function SleepEyes() {
  return (
    <g data-part="eyes" {...line}>
      <path d="M72 78 Q80 87 88 78" />
      <path d="M112 78 Q120 87 128 78" />
    </g>
  );
}

/** Dark sunglasses over the eyes (the "cool" pose). */
function Sunglasses() {
  return (
    <g data-part="eyes">
      <g {...line} strokeWidth={3}>
        <path d="M64 77 L57 72" />
        <path d="M136 77 L143 72" />
        <path d="M96 77 Q100 73 104 77" />
      </g>
      <rect x={64} y={70} width={32} height={22} rx={8} fill={INK} />
      <rect x={104} y={70} width={32} height={22} rx={8} fill={INK} />
      <path d="M70 76 L78 76 M110 76 L118 76" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={0.55} />
    </g>
  );
}

function Eyes({ pose }: { pose: MascotPose }) {
  if (pose === "cool") return <Sunglasses />;
  if (pose === "happy" || pose === "celebrating" || pose === "rich") return <HappyEyes />;
  if (pose === "sleeping") return <SleepEyes />;
  return (
    <g data-part="eyes">
      <OpenEye x={80} />
      <OpenEye x={120} />
    </g>
  );
}

function Brows({ pose }: { pose: MascotPose }) {
  if (pose === "worried") {
    return (
      <g data-part="brows" {...line} strokeWidth={3.5}>
        <path d="M70 70 L88 62" />
        <path d="M112 62 L130 70" />
      </g>
    );
  }
  if (pose === "thinking") {
    return (
      <g data-part="brows" {...line} strokeWidth={3.5}>
        <path d="M112 66 Q121 58 131 65" />
      </g>
    );
  }
  return null;
}

/** An open mouth with its tongue clipped to the mouth, so the tongue never sticks out of the outline. */
function OpenMouth({ d, tongue }: { d: string; tongue: { cx: number; cy: number; rx: number; ry: number } }) {
  const clipId = `${useId()}-mouth`;

  return (
    <g data-part="mouth">
      <clipPath id={clipId}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={NOSTRIL} />
      <ellipse {...tongue} fill="#FF8FA3" clipPath={`url(#${clipId})`} />
      <path d={d} fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    </g>
  );
}

function Mouth({ pose }: { pose: MascotPose }) {
  switch (pose) {
    case "happy":
    case "rich":
      return <OpenMouth d="M87 116 Q100 136 113 116 Z" tongue={{ cx: 100, cy: 124, rx: 7.5, ry: 5 }} />;
    case "celebrating":
      return <OpenMouth d="M83 114 Q100 146 117 114 Z" tongue={{ cx: 100, cy: 126, rx: 11, ry: 8 }} />;
    case "thinking":
      return <path data-part="mouth" d="M90 121 Q98 116 106 121" {...line} strokeWidth={3.5} />;
    case "worried":
      return <path data-part="mouth" d="M88 125 Q94 118 100 124 Q106 130 112 123" {...line} strokeWidth={3.5} />;
    case "sleeping":
      return <path data-part="mouth" d="M93 120 Q100 125 107 120" {...line} strokeWidth={3.5} />;
    case "cool":
      return <path data-part="mouth" d="M88 120 Q100 130 113 118" {...line} strokeWidth={3.5} />;
  }
}

function Arms({ pose, fill }: { pose: MascotPose; fill: string }) {
  const arm = { stroke: fill, strokeWidth: 16, strokeLinecap: "round" as const, fill: "none" };
  const hanging = (
    <>
      <path d="M58 142 L51 166" {...arm} />
      <path d="M142 142 L149 166" {...arm} />
    </>
  );

  switch (pose) {
    case "happy":
    case "cool":
      return (
        <g data-part="arms">
          <path d="M58 142 L51 166" {...arm} />
          <path d="M142 138 L160 104" {...arm} />
          <circle cx={162} cy={97} r={11} fill={fill} />
        </g>
      );
    case "rich":
      return (
        <g data-part="arms">
          <path d="M58 142 L51 166" {...arm} />
          <path d="M142 138 L160 104" {...arm} />
          <rect x={142} y={62} width={40} height={24} rx={4} fill={GREEN} stroke={INK} strokeWidth={2.5} transform="rotate(-14 162 74)" />
          <circle cx={162} cy={74} r={6} fill="none" stroke={INK} strokeWidth={2.5} />
          <circle cx={162} cy={97} r={11} fill={fill} />
        </g>
      );
    case "celebrating":
      return (
        <g data-part="arms">
          <path d="M58 138 L40 104" {...arm} />
          <circle cx={38} cy={97} r={11} fill={fill} />
          <path d="M142 138 L160 104" {...arm} />
          <circle cx={162} cy={97} r={11} fill={fill} />
        </g>
      );
    case "thinking":
      return (
        <g data-part="arms">
          <path d="M58 142 L51 166" {...arm} />
          <path d="M142 144 L128 124" {...arm} />
          <circle cx={124} cy={121} r={10} fill={fill} stroke="#FF6F9C" strokeWidth={2} />
        </g>
      );
    default:
      return <g data-part="arms">{hanging}</g>;
  }
}

function Extras({ pose }: { pose: MascotPose }) {
  switch (pose) {
    case "celebrating":
      return (
        <g data-part="extras" aria-hidden="true">
          <rect x={36} y={38} width={9} height={9} rx={2} fill={ORANGE} transform="rotate(20 40 42)" />
          <rect x={156} y={26} width={9} height={9} rx={2} fill={GREEN} transform="rotate(-25 160 30)" />
          <circle cx={24} cy={78} r={4.5} fill={VIOLET} />
          <circle cx={178} cy={70} r={4.5} fill={ORANGE} />
          <rect x={96} y={12} width={8} height={8} rx={2} fill={SKY} transform="rotate(35 100 16)" />
          <circle cx={62} cy={14} r={3.5} fill={GREEN} />
          <circle cx={140} cy={12} r={3.5} fill={VIOLET} />
        </g>
      );
    case "thinking":
      return (
        <g data-part="extras" aria-hidden="true">
          <circle cx={158} cy={44} r={17} fill={ORANGE} />
          <text x={158} y={52} textAnchor="middle" fontSize={24} fontWeight={800} fill="#fff">
            ?
          </text>
        </g>
      );
    case "worried":
      return (
        <path
          data-part="extras"
          aria-hidden="true"
          d="M147 50 Q155 63 147 70 Q139 63 147 50 Z"
          fill={SKY}
          stroke="#0EA5E9"
          strokeWidth={1.5}
        />
      );
    case "rich":
      return (
        <g data-part="extras" aria-hidden="true">
          {[
            { cx: 30, cy: 72, r: 13 },
            { cx: 50, cy: 34, r: 10 },
            { cx: 22, cy: 116, r: 9 },
          ].map((coin) => (
            <g key={`${coin.cx}-${coin.cy}`}>
              <circle {...coin} fill={ORANGE} stroke={INK} strokeWidth={2} />
              <circle cx={coin.cx} cy={coin.cy} r={coin.r - 4} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.5} />
            </g>
          ))}
        </g>
      );
    case "cool":
      return (
        <g data-part="extras" aria-hidden="true">
          <path d="M58 64 Q56 22 100 22 Q144 22 142 64 Q100 54 58 64 Z" fill={VIOLET} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M126 56 Q160 52 176 66 Q150 72 126 64 Z" fill={VIOLET} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={100} cy={22} r={4} fill={INK} />
        </g>
      );
    case "sleeping":
      return (
        <g data-part="extras" aria-hidden="true" fill={VIOLET} fontWeight={800}>
          <text x={146} y={52} fontSize={22}>
            z
          </text>
          <text x={162} y={34} fontSize={15}>
            z
          </text>
        </g>
      );
    default:
      return null;
  }
}

/**
 * Yupi, the pink pig of the app, in five poses. Pure SVG made of separate parts
 * (`data-part`) so `globals.css` animates them (`.mascot-animated`, only from 40 px up, or when `animated`). Decorative unless it has a label.
 */
export function Mascot({ pose = "happy", size = 120, animated, label, className }: MascotProps) {
  const id = useId();
  const headFill = `${id}-head`;
  const bodyFill = `${id}-body`;
  const sleeping = pose === "sleeping";

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-pose={pose}
      className={cn("shrink-0", (animated ?? size >= MASCOT_ANIMATION_MIN_SIZE) && "mascot-animated", className)}
    >
      <defs>
        <linearGradient id={headFill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFBDD0" />
          <stop offset="1" stopColor="#FF8FB0" />
        </linearGradient>
        <linearGradient id={bodyFill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFA3BF" />
          <stop offset="1" stopColor="#FF7FA6" />
        </linearGradient>
      </defs>

      <g transform={sleeping ? "translate(0 6)" : undefined}>
        <ellipse data-part="shadow" cx={100} cy={192} rx={44} ry={6} fill={INK} opacity={0.12} />
        <g data-part="feet" fill={SNOUT}>
          <ellipse cx={76} cy={184} rx={15} ry={8} />
          <ellipse cx={124} cy={184} rx={15} ry={8} />
        </g>
        <ellipse data-part="body" cx={100} cy={150} rx={48} ry={38} fill={`url(#${bodyFill})`} />
        {/* The hand on the chin goes in front of the face; every other arm stays behind it. */}
        {pose !== "thinking" && <Arms pose={pose} fill="#FF93B3" />}

        <g data-part="ears">
          <path d="M60 64 C50 38 58 20 84 38 C75 44 69 53 67 68 Z" fill={`url(#${headFill})`} />
          <path d="M140 64 C150 38 142 20 116 38 C125 44 131 53 133 68 Z" fill={`url(#${headFill})`} />
          <path d="M64 56 C60 42 63 34 74 40 C69 44 66 49 65 58 Z" fill="#FF7FA6" opacity={0.7} />
          <path d="M136 56 C140 42 137 34 126 40 C131 44 134 49 135 58 Z" fill="#FF7FA6" opacity={0.7} />
        </g>
        <circle data-part="head" cx={100} cy={88} r={51} fill={`url(#${headFill})`} />
        <circle data-part="cheek" cx={64} cy={103} r={9} fill={CHEEK} opacity={0.4} />
        <circle data-part="cheek" cx={136} cy={103} r={9} fill={CHEEK} opacity={0.4} />
        <Brows pose={pose} />
        <Eyes pose={pose} />
        <g data-part="snout">
          <ellipse cx={100} cy={101} rx={21} ry={15} fill={SNOUT} />
          <ellipse cx={92} cy={101} rx={3} ry={4.5} fill={NOSTRIL} />
          <ellipse cx={108} cy={101} rx={3} ry={4.5} fill={NOSTRIL} />
        </g>
        <Mouth pose={pose} />
        {pose === "thinking" && <Arms pose={pose} fill="#FF93B3" />}
        <Extras pose={pose} />
      </g>
    </svg>
  );
}
