import { useEffect, useId, useMemo, useRef, type Ref } from "react";
import rough from "roughjs";

/* DevSnips React — HumanAvatar
 * Deterministic hand-drawn & RoughJS sketch human avatar generator.
 */

export interface HumanAvatarProps {
  renderStyle?: "clean" | "sketch";
  seed?: string;
  gender?: "male" | "female";
  hair?: string;
  hairColor?: string;
  glasses?: string;
  facialHair?: string;
  clothes?: string;
  clothesColor?: string;
  skin?: string;
  bgColor?: string;
  bgPattern?: string;
  expression?: string;
  headwear?: string;
  size?: number;
  className?: string;
  svgRef?: Ref<SVGSVGElement>;
}

// --- Deterministic PRNG ---

/**
 * Deterministic string-to-seed hash (cyrb128) + PRNG (mulberry32).
 * Ensures the same `seed` always produces the exact same avatar.
 */
function cyrb128(str) {
  let h1 = 1779033703,
    h2 = 3144134277,
    h3 = 1013904242,
    h4 = 2773480762;
  for (let i = 0, k; i < str.length; i++) {
    k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  return [(h1 ^ h2 ^ h3 ^ h4) >>> 0];
}

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createRng(seed) {
  const normalized =
    seed !== undefined && seed !== null && String(seed).length > 0
      ? String(seed)
      : String(Math.random());
  const [hash] = cyrb128(normalized);
  const rand = mulberry32(hash);

  return {
    next: rand,
    pick(arr) {
      return arr[Math.floor(rand() * arr.length)];
    },
  };
}

// --- Human Traits ---

const INK = "#1c1917";
const STROKE = 2.8;

const GENDERS = ["male", "female"];

const BG_COLORS = [
  { id: "sky", label: "Sky", value: "#65C9FF" },
  { id: "mint", label: "Mint", value: "#6EE7B7" },
  { id: "butter", label: "Butter", value: "#FDE047" },
  { id: "coral", label: "Coral", value: "#FDA4AF" },
  { id: "lavender", label: "Lavender", value: "#C4B5FD" },
  { id: "peach", label: "Peach", value: "#FDBA74" },
];

const SKIN_TONES = [
  { id: "fair", label: "Fair", base: "#FFDBB4", shadow: "#E8BC8E" },
  { id: "light", label: "Light", base: "#EDB98A", shadow: "#D49B6A" },
  { id: "medium", label: "Medium", base: "#D08B5B", shadow: "#B06E42" },
  { id: "tan", label: "Tan", base: "#AE5D29", shadow: "#8C451A" },
  { id: "deep", label: "Deep", base: "#614335", shadow: "#452D22" },
];

const HAIR_COLORS = [
  { id: "ink", label: "Ink Black", value: "#2C1B18" },
  { id: "espresso", label: "Espresso", value: "#4A312C" },
  { id: "chestnut", label: "Chestnut", value: "#724133" },
  { id: "ginger", label: "Ginger", value: "#C93305" },
  { id: "blonde", label: "Blonde", value: "#D6B370" },
  { id: "cobalt", label: "Cobalt", value: "#2563EB" },
  { id: "rose", label: "Rose", value: "#EC4899" },
];

const HAIR_STYLES = {
  male: [
    { id: "messy", label: "Messy" },
    { id: "spiky", label: "Spiky" },
    { id: "sidepart", label: "Side Part" },
    { id: "curly", label: "Curly" },
    { id: "buzz", label: "Buzz" },
  ],
  female: [
    { id: "wavy", label: "Wavy" },
    { id: "bob", label: "Bob" },
    { id: "buns", label: "Space Buns" },
    { id: "ponytail", label: "Ponytail" },
    { id: "curly", label: "Curly" },
  ],
};

const FACIAL_HAIR_STYLES = [
  { id: "none", label: "None" },
  { id: "stubble", label: "Stubble" },
  { id: "mustache", label: "Mustache" },
  { id: "beard", label: "Beard" },
];

const GLASSES_STYLES = [
  { id: "none", label: "None" },
  { id: "round", label: "Round" },
  { id: "square", label: "Square" },
  { id: "shades", label: "Shades" },
  { id: "monocle", label: "Monocle" },
  { id: "catEye", label: "Cat-Eye" },
];

const CLOTHES_STYLES = [
  { id: "hoodie", label: "Hoodie" },
  { id: "crew", label: "Crew Tee" },
  { id: "collar", label: "Collar" },
  { id: "sweater", label: "Sweater" },
];

const CLOTHES_COLORS = [
  { id: "slate", label: "Slate", value: "#3C4F5C" },
  { id: "cobalt", label: "Cobalt", value: "#25557C" },
  { id: "coral", label: "Coral", value: "#FF5C5C" },
  { id: "emerald", label: "Emerald", value: "#10B981" },
  { id: "amber", label: "Amber", value: "#F59E0B" },
  { id: "violet", label: "Violet", value: "#7C3AED" },
];

const EYE_STYLES = ["default", "happy", "wink", "wide", "cool"];
const MOUTH_STYLES = ["smile", "grin", "tongue", "smirk", "surprised"];

const EXPRESSIONS = [
  { id: "smile", label: "Smile", eyes: "default", mouth: "smile" },
  { id: "happy", label: "Happy", eyes: "happy", mouth: "grin" },
  { id: "wink", label: "Wink", eyes: "wink", mouth: "tongue" },
  { id: "cool", label: "Cool", eyes: "cool", mouth: "smirk" },
  { id: "surprised", label: "Surprised", eyes: "wide", mouth: "surprised" },
];

const HEADWEAR_STYLES = [
  { id: "none", label: "None" },
  { id: "beanie", label: "Beanie" },
  { id: "cap", label: "Cap" },
  { id: "headphones", label: "Headphones" },
  { id: "gamingHeadset", label: "Gaming Headset" },
  { id: "bandana", label: "Bandana" },
  { id: "crown", label: "Crown" },
];

const BG_PATTERNS = [
  { id: "solid", label: "Solid" },
  { id: "halftone", label: "Halftone" },
  { id: "sparkles", label: "Sparkles" },
  { id: "grid", label: "Grid" },
  { id: "sunburst", label: "Sunburst" },
];

// --- Shared SVG Layers ---

function BackdropPattern({ pattern, uid }) {
  if (!pattern || pattern === "solid") return null;
  const patId = `pat-${pattern}-${uid}`;

  if (pattern === "halftone") {
    return (
      <>
        <defs>
          <pattern id={patId} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="8" cy="8" r="2.4" fill={INK} fillOpacity="0.12" />
          </pattern>
        </defs>
        <rect width="240" height="240" fill={`url(#${patId})`} />
      </>
    );
  }

  if (pattern === "grid") {
    return (
      <>
        <defs>
          <pattern id={patId} width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke={INK}
              strokeWidth="1.2"
              strokeOpacity="0.12"
            />
          </pattern>
        </defs>
        <rect width="240" height="240" fill={`url(#${patId})`} />
      </>
    );
  }

  if (pattern === "sunburst") {
    return (
      <g opacity="0.12" fill={INK}>
        {Array.from({ length: 12 }).map((_, i) => (
          <polygon
            key={i}
            points="120,128 106,-20 134,-20"
            transform={`rotate(${i * 30} 120 128)`}
          />
        ))}
      </g>
    );
  }

  if (pattern === "sparkles") {
    return (
      <g fill={INK} opacity="0.22">
        <path d="M46,66 L49,73 L56,76 L49,79 L46,86 L43,79 L36,76 L43,73 Z" />
        <path d="M192,72 L194,77 L199,79 L194,81 L192,86 L190,81 L185,79 L190,77 Z" />
        <path d="M52,184 L54,189 L59,191 L54,193 L52,198 L50,193 L45,191 L50,189 Z" />
        <path d="M188,180 L191,187 L198,190 L191,193 L188,200 L185,193 L178,190 L185,187 Z" />
      </g>
    );
  }

  return null;
}

function Headwear({ style, isPet = false }) {
  if (!style || style === "none") return null;
  const yOff = isPet ? 8 : 0;

  if (style === "beanie") {
    return (
      <g transform={`translate(0, ${yOff})`}>
        <path
          d="M66,68 C68,26 172,26 174,68 Z"
          fill="#F97316"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <rect
          x="61"
          y="58"
          width="118"
          height="17"
          rx="8"
          fill="#FDBA74"
          stroke={INK}
          strokeWidth={STROKE}
        />
      </g>
    );
  }

  if (style === "cap") {
    return (
      <g transform={`translate(0, ${yOff})`}>
        <path
          d="M66,68 C68,30 172,30 174,68 Z"
          fill="#3B82F6"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <path
          d="M64,66 Q130,54 192,72 Q150,76 64,66 Z"
          fill="#1D4ED8"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (style === "headphones") {
    return (
      <g>
        <path
          d="M58,108 C58,40 182,40 182,108"
          fill="none"
          stroke={INK}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M58,108 C58,40 182,40 182,108"
          fill="none"
          stroke="#EF4444"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="48"
          y="96"
          width="16"
          height="34"
          rx="7"
          fill="#EF4444"
          stroke={INK}
          strokeWidth={STROKE}
        />
        <rect
          x="176"
          y="96"
          width="16"
          height="34"
          rx="7"
          fill="#EF4444"
          stroke={INK}
          strokeWidth={STROKE}
        />
      </g>
    );
  }

  if (style === "gamingHeadset") {
    return (
      <g>
        <path
          d="M56,108 C56,36 184,36 184,108"
          fill="none"
          stroke={INK}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M56,108 C56,36 184,36 184,108"
          fill="none"
          stroke="#8B5CF6"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <rect x="46" y="94" width="18" height="36" rx="7" fill="#8B5CF6" stroke={INK} strokeWidth={STROKE} />
        <rect x="176" y="94" width="18" height="36" rx="7" fill="#8B5CF6" stroke={INK} strokeWidth={STROKE} />
        {/* Mic boom */}
        <path d="M54,124 Q64,146 96,144" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <circle cx="98" cy="144" r="4" fill={INK} />
      </g>
    );
  }

  if (style === "bandana") {
    return (
      <g transform={`translate(0, ${yOff})`}>
        <path
          d="M64,74 Q120,60 176,74 L174,86 Q120,72 66,86 Z"
          fill="#EF4444"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <path d="M174,78 L192,70 L186,86 Z" fill="#EF4444" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      </g>
    );
  }

  if (style === "crown") {
    return (
      <path
        transform={`translate(0, ${yOff})`}
        d="M84,54 L78,24 L102,40 L120,18 L138,40 L162,24 L156,54 Z"
        fill="#FACC15"
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
    );
  }

  return null;
}

// --- RoughJS Sketch Renderer ---

function SketchAvatar({ traits, size = 120, className = "", svgRef }) {
  const internalRef = useRef(null);
  const groupRef = useRef(null);
  const uid = useId().replace(/:/g, "");
  const clipId = `sketch-clip-${uid}`;

  const setRefs = (el) => {
    internalRef.current = el;
    if (typeof svgRef === "function") svgRef(el);
    else if (svgRef) svgRef.current = el;
  };

  useEffect(() => {
    const svg = internalRef.current;
    const g = groupRef.current;
    if (!svg || !g) return;

    while (g.firstChild) g.removeChild(g.firstChild);

    const rc = rough.svg(svg);
    const seed = 42;
    const baseOpts = {
      stroke: INK,
      strokeWidth: 2.4,
      roughness: 1.7,
      bowing: 2.0,
      seed,
    };

    const add = (node) => g.appendChild(node);

    // 1. Sketchy circle background (hachure fill)
    add(
      rc.circle(120, 128, 204, {
        ...baseOpts,
        fill: traits.bgColor,
        fillStyle: "hachure",
        fillWeight: 1.6,
        hachureGap: 7,
        hachureAngle: -38,
        strokeWidth: 0,
      })
    );

    if (traits.type === "pet") {
      // Pet Body
      add(
        rc.path("M52,248 C56,198 80,180 120,180 C160,180 184,198 188,248 Z", {
          ...baseOpts,
          fill: traits.fur.base,
          fillStyle: "solid",
        })
      );
      // Collar + Collar Type
      add(
        rc.path("M84,174 Q120,192 156,174 L152,188 Q120,206 88,188 Z", {
          ...baseOpts,
          fill: traits.collarColor,
          fillStyle: "hachure",
          hachureGap: 4,
        })
      );
      if (traits.collarType === "standard" || traits.collarType === "bell") {
        add(rc.circle(120, 196, 14, { ...baseOpts, fill: "#FACC15", fillStyle: "solid" }));
      } else if (traits.collarType === "bowtie") {
        add(rc.polygon([[120, 192], [100, 183], [100, 201]], { ...baseOpts, fill: traits.collarColor, fillStyle: "solid" }));
        add(rc.polygon([[120, 192], [140, 183], [140, 201]], { ...baseOpts, fill: traits.collarColor, fillStyle: "solid" }));
      } else if (traits.collarType === "bandana") {
        add(rc.polygon([[86, 184], [154, 184], [120, 220]], { ...baseOpts, fill: traits.collarColor, fillStyle: "hachure", hachureGap: 4 }));
      }

      // Ears
      if (traits.species === "cat" || traits.species === "fox") {
        add(rc.polygon([[66, 94], [54, 38], [102, 68]], { ...baseOpts, fill: traits.fur.base, fillStyle: "solid" }));
        add(rc.polygon([[174, 94], [186, 38], [138, 68]], { ...baseOpts, fill: traits.fur.base, fillStyle: "solid" }));
      } else if (traits.species === "bunny") {
        add(rc.ellipse(86, 48, 28, 68, { ...baseOpts, fill: traits.fur.base, fillStyle: "solid" }));
        add(rc.ellipse(154, 48, 28, 68, { ...baseOpts, fill: traits.fur.base, fillStyle: "solid" }));
      } else if (traits.species === "panda") {
        add(rc.circle(72, 64, 36, { ...baseOpts, fill: INK, fillStyle: "hachure", hachureGap: 3 }));
        add(rc.circle(168, 64, 36, { ...baseOpts, fill: INK, fillStyle: "hachure", hachureGap: 3 }));
      } else {
        // dog
        add(rc.path("M68,78 C46,74 36,112 46,140 C54,152 68,144 68,124 Z", { ...baseOpts, fill: traits.fur.patch, fillStyle: "solid" }));
        add(rc.path("M172,78 C194,74 204,112 194,140 C186,152 172,144 172,124 Z", { ...baseOpts, fill: traits.fur.patch, fillStyle: "solid" }));
      }

      // Pet Head
      add(
        rc.path("M62,114 C62,74 86,58 120,58 C154,58 178,74 178,114 C178,152 154,174 120,174 C86,174 62,152 62,114 Z", {
          ...baseOpts,
          fill: traits.fur.base,
          fillStyle: "solid",
        })
      );
      if (traits.pattern === "spotted") {
        add(rc.circle(90, 96, 28, { ...baseOpts, fill: traits.fur.patch, fillStyle: "hachure", hachureGap: 4, strokeWidth: 0 }));
        add(rc.circle(148, 140, 22, { ...baseOpts, fill: traits.fur.patch, fillStyle: "hachure", hachureGap: 4, strokeWidth: 0 }));
      } else if (traits.pattern === "bicolor") {
        add(rc.path("M66,124 C86,118 106,130 120,130 C134,130 154,118 174,124 C172,154 150,172 120,172 C90,172 68,154 66,124 Z", { ...baseOpts, fill: traits.fur.patch, fillStyle: "solid", strokeWidth: 0 }));
      }

      // Pet Eyes
      if (traits.eyeStyle === "happy") {
        add(rc.path("M84,110 Q94,98 104,110", { ...baseOpts, fill: "none" }));
        add(rc.path("M136,110 Q146,98 156,110", { ...baseOpts, fill: "none" }));
      } else {
        add(rc.circle(94, 108, 15, { ...baseOpts, fill: INK, fillStyle: "solid" }));
        add(rc.circle(146, 108, 15, { ...baseOpts, fill: INK, fillStyle: "solid" }));
      }

      // Pet Nose & Mouth
      add(rc.ellipse(120, 126, 16, 11, { ...baseOpts, fill: traits.species === "cat" ? "#FB7185" : INK, fillStyle: "solid" }));
      add(rc.path("M108,138 Q114,145 120,137 Q126,145 132,138", { ...baseOpts, fill: "none" }));
    } else {
      // Human Neck & Clothes
      add(
        rc.rectangle(102, 158, 36, 30, {
          ...baseOpts,
          fill: traits.skin.shadow,
          fillStyle: "hachure",
          hachureGap: 4,
        })
      );
      add(
        rc.path("M36,248 C40,198 70,182 120,182 C170,182 200,198 204,248 Z", {
          ...baseOpts,
          fill: traits.clothesColor,
          fillStyle: "hachure",
          hachureGap: 5,
        })
      );

      // Human Head
      add(
        rc.path("M66,102 C66,60 88,50 120,50 C152,50 174,60 174,102 L170,142 C166,160 146,168 120,168 C94,168 74,160 70,142 Z", {
          ...baseOpts,
          fill: traits.skin.base,
          fillStyle: "solid",
        })
      );

      // Brows & Eyes
      add(rc.path("M84,86 Q96,80 108,85", { ...baseOpts, fill: "none" }));
      add(rc.path("M132,85 Q144,80 156,86", { ...baseOpts, fill: "none" }));
      if (traits.eyeStyle === "happy") {
        add(rc.path("M86,106 Q96,94 106,106", { ...baseOpts, fill: "none" }));
        add(rc.path("M134,106 Q144,94 154,106", { ...baseOpts, fill: "none" }));
      } else {
        add(rc.circle(96, 104, 15, { ...baseOpts, fill: "#FFFFFF", fillStyle: "solid" }));
        add(rc.circle(97, 104, 7, { ...baseOpts, fill: INK, fillStyle: "solid" }));
        add(rc.circle(144, 104, 15, { ...baseOpts, fill: "#FFFFFF", fillStyle: "solid" }));
        add(rc.circle(145, 104, 7, { ...baseOpts, fill: INK, fillStyle: "solid" }));
      }

      // Nose & Mouth
      add(rc.path("M119,106 C116,114 115,120 121,122", { ...baseOpts, fill: "none" }));
      add(rc.path("M103,137 Q120,149 137,137", { ...baseOpts, fill: "none" }));

      // Facial Hair
      if (traits.facialHair === "mustache") {
        add(rc.path("M102,133 Q112,126 120,131 Q128,126 138,133", { ...baseOpts, fill: "none", strokeWidth: 3.5 }));
      } else if (traits.facialHair === "beard") {
        add(rc.path("M70,124 C70,156 92,172 120,172 C148,172 170,156 170,124", { ...baseOpts, fill: traits.hairColor, fillStyle: "hachure", hachureGap: 4 }));
      }

      // Hair
      add(
        rc.path("M64,94 C60,60 84,42 120,42 C156,42 180,60 176,94 L160,76 L148,88 L132,72 L116,88 L102,72 L84,86 Z", {
          ...baseOpts,
          fill: traits.hairColor,
          fillStyle: "hachure",
          hachureGap: 4,
        })
      );
    }

    // Glasses (shared)
    if (traits.glasses === "round") {
      add(rc.circle(96, 104, 28, { ...baseOpts, fill: "none" }));
      add(rc.circle(144, 104, 28, { ...baseOpts, fill: "none" }));
      add(rc.line(110, 104, 130, 104, { ...baseOpts }));
    } else if (traits.glasses === "square") {
      add(rc.rectangle(80, 92, 30, 22, { ...baseOpts, fill: "none" }));
      add(rc.rectangle(130, 92, 30, 22, { ...baseOpts, fill: "none" }));
      add(rc.line(110, 102, 130, 102, { ...baseOpts }));
    } else if (traits.glasses === "shades") {
      add(rc.rectangle(78, 92, 34, 22, { ...baseOpts, fill: INK, fillStyle: "hachure", hachureGap: 3 }));
      add(rc.rectangle(128, 92, 34, 22, { ...baseOpts, fill: INK, fillStyle: "hachure", hachureGap: 3 }));
      add(rc.line(112, 98, 128, 98, { ...baseOpts }));
    } else if (traits.glasses === "monocle") {
      add(rc.circle(144, 104, 28, { ...baseOpts, fill: "none" }));
    } else if (traits.glasses === "catEye") {
      add(rc.polygon([[74, 94], [112, 98], [108, 116], [82, 114]], { ...baseOpts, fill: "none" }));
      add(rc.polygon([[166, 94], [128, 98], [132, 116], [158, 114]], { ...baseOpts, fill: "none" }));
      add(rc.line(112, 100, 128, 100, { ...baseOpts }));
    }

    // Headwear (shared)
    const yOff = traits.type === "pet" ? 8 : 0;
    if (traits.headwear === "beanie") {
      add(rc.path(`M66,${68 + yOff} C68,${26 + yOff} 172,${26 + yOff} 174,${68 + yOff} Z`, { ...baseOpts, fill: "#F97316", fillStyle: "hachure", hachureGap: 4 }));
      add(rc.rectangle(61, 58 + yOff, 118, 17, { ...baseOpts, fill: "#FDBA74", fillStyle: "solid" }));
    } else if (traits.headwear === "cap") {
      add(rc.path(`M66,${68 + yOff} C68,${30 + yOff} 172,${30 + yOff} 174,${68 + yOff} Z`, { ...baseOpts, fill: "#3B82F6", fillStyle: "hachure", hachureGap: 4 }));
      add(rc.line(64, 66 + yOff, 190, 72 + yOff, { ...baseOpts, strokeWidth: 4 }));
    } else if (traits.headwear === "headphones" || traits.headwear === "gamingHeadset") {
      const col = traits.headwear === "gamingHeadset" ? "#8B5CF6" : "#EF4444";
      add(rc.path("M58,108 C58,40 182,40 182,108", { ...baseOpts, fill: "none", strokeWidth: 4 }));
      add(rc.rectangle(48, 96, 16, 34, { ...baseOpts, fill: col, fillStyle: "hachure", hachureGap: 3 }));
      add(rc.rectangle(176, 96, 16, 34, { ...baseOpts, fill: col, fillStyle: "hachure", hachureGap: 3 }));
      if (traits.headwear === "gamingHeadset") {
        add(rc.path("M54,124 Q64,146 96,144", { ...baseOpts, fill: "none" }));
      }
    } else if (traits.headwear === "bandana") {
      add(rc.path(`M64,${74 + yOff} Q120,${60 + yOff} 176,${74 + yOff} L174,${86 + yOff} Q120,${72 + yOff} 66,${86 + yOff} Z`, { ...baseOpts, fill: "#EF4444", fillStyle: "hachure", hachureGap: 4 }));
    } else if (traits.headwear === "crown") {
      add(rc.polygon([[84, 54 + yOff], [78, 24 + yOff], [102, 40 + yOff], [120, 18 + yOff], [138, 40 + yOff], [162, 24 + yOff], [156, 54 + yOff]], { ...baseOpts, fill: "#FACC15", fillStyle: "hachure", hachureGap: 4 }));
    }

    // Outer sketchy ring
    add(
      rc.circle(120, 128, 204, {
        ...baseOpts,
        fill: "none",
        strokeWidth: 3.2,
      })
    );
  }, [traits]);

  return (
    <svg
      ref={setRefs}
      width={size}
      height={size}
      viewBox="0 0 240 240"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Avatarss rough sketch avatar"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="120" cy="128" r="103" />
        </clipPath>
      </defs>
      <g ref={groupRef} clipPath={`url(#${clipId})`} />
    </svg>
  );
}

// --- Clean Human Renderer ---

function Clothes({ style, color, skinShadow }) {
  return (
    <g>
      {/* Neck */}
      <path
        d="M102,158 L102,188 L138,188 L138,158 Z"
        fill={skinShadow}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {/* Chin shadow */}
      <path
        d="M102,160 Q120,174 138,160 L138,168 Q120,180 102,168 Z"
        fill={INK}
        opacity="0.14"
      />

      {/* Shoulders base */}
      <path
        d="M36,248 C40,198 70,182 120,182 C170,182 200,198 204,248 Z"
        fill={color}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {style === "crew" && (
        <path
          d="M96,183 Q120,204 144,183"
          fill="none"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
      )}

      {style === "hoodie" && (
        <g>
          <path
            d="M84,185 Q120,210 156,185"
            fill="none"
            stroke={INK}
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
          <path
            d="M106,196 L104,226"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M106,196 L104,226"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M134,196 L136,226"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M134,196 L136,226"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      )}

      {style === "collar" && (
        <g>
          <polygon
            points="98,183 120,202 108,214 86,192"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
          <polygon
            points="142,183 120,202 132,214 154,192"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
        </g>
      )}

      {style === "sweater" && (
        <g>
          <path
            d="M92,184 Q120,208 148,184"
            fill="none"
            stroke={INK}
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
          <path
            d="M88,192 Q120,216 152,192"
            fill="none"
            stroke={INK}
            strokeWidth="2"
            strokeDasharray="4 4"
            strokeLinecap="round"
            opacity="0.45"
          />
        </g>
      )}
    </g>
  );
}

function HairBack({ style, color }) {
  if (style === "wavy") {
    return (
      <path
        d="M58,104 C50,50 82,36 120,36 C158,36 190,50 182,104 C192,130 184,160 170,174 C162,158 164,132 162,116 L78,116 C76,132 78,158 70,174 C56,160 48,130 58,104 Z"
        fill={color}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
    );
  }
  if (style === "bob") {
    return (
      <path
        d="M58,102 C56,50 84,38 120,38 C156,38 184,50 182,102 L186,150 C182,158 170,160 164,154 L162,116 L78,116 L76,154 C70,160 58,158 54,150 Z"
        fill={color}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
    );
  }
  if (style === "buns") {
    return (
      <g fill={color} stroke={INK} strokeWidth={STROKE}>
        <circle cx="64" cy="56" r="20" />
        <circle cx="176" cy="56" r="20" />
      </g>
    );
  }
  if (style === "ponytail") {
    return (
      <path
        d="M166,76 C194,74 204,108 192,146 C184,158 170,152 172,136 C176,118 172,100 162,92 Z"
        fill={color}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
    );
  }
  if (style === "curly") {
    return (
      <g fill={color} stroke={INK} strokeWidth={STROKE}>
        <circle cx="66" cy="88" r="20" />
        <circle cx="174" cy="88" r="20" />
        <circle cx="76" cy="60" r="22" />
        <circle cx="164" cy="60" r="22" />
        <circle cx="120" cy="48" r="24" />
      </g>
    );
  }
  if (style === "monocle") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none">
        <circle cx="144" cy="104" r="15" fill="#FFFFFF" fillOpacity="0.22" />
        <path d="M159,108 Q166,134 158,162" strokeDasharray="3 3" strokeWidth="2" />
      </g>
    );
  }
  if (style === "catEye") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none" strokeLinejoin="round">
        <path d="M74,94 L112,98 L108,116 C96,118 82,114 74,94 Z" fill="#FFFFFF" fillOpacity="0.18" />
        <path d="M166,94 L128,98 L132,116 C144,118 158,114 166,94 Z" fill="#FFFFFF" fillOpacity="0.18" />
        <line x1="112" y1="100" x2="128" y2="100" />
      </g>
    );
  }
  return null;
}

function Face({ skin, gender }) {
  const headPath =
    gender === "female"
      ? "M68,104 C67,62 90,50 120,50 C150,50 173,62 172,104 C171,144 148,168 120,168 C92,168 69,144 68,104 Z"
      : "M66,102 C66,60 88,50 120,50 C152,50 174,60 174,102 L170,142 C166,160 146,168 120,168 C94,168 74,160 70,142 Z";

  return (
    <g>
      {/* Ears */}
      <g fill={skin.base} stroke={INK} strokeWidth={STROKE} strokeLinecap="round">
        <path d="M67,104 C54,102 52,124 66,125" />
        <path d="M61,111 Q65,114 61,117" fill="none" strokeWidth="2.2" />
        <path d="M173,104 C186,102 188,124 174,125" />
        <path d="M179,111 Q175,114 179,117" fill="none" strokeWidth="2.2" />
      </g>

      {/* Head */}
      <path
        d={headPath}
        fill={skin.base}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Subtle cheek blush */}
      <ellipse cx="84" cy="126" rx="8" ry="4.5" fill="#FB7185" opacity="0.28" />
      <ellipse cx="156" cy="126" rx="8" ry="4.5" fill="#FB7185" opacity="0.28" />
    </g>
  );
}

function Eyebrows({ gender }) {
  return (
    <g
      stroke={INK}
      strokeWidth={gender === "male" ? 3.8 : 2.8}
      strokeLinecap="round"
      fill="none"
    >
      <path d="M84,86 Q96,80 108,85" />
      <path d="M132,85 Q144,80 156,86" />
    </g>
  );
}

function Eyes({ style, gender }) {
  const lashes = gender === "female" && style !== "happy";

  if (style === "happy") {
    return (
      <g stroke={INK} strokeWidth={STROKE} strokeLinecap="round" fill="none">
        <path d="M86,106 Q96,94 106,106" />
        <path d="M134,106 Q144,94 154,106" />
      </g>
    );
  }
  if (style === "wink") {
    return (
      <g>
        <ellipse cx="96" cy="104" rx="8.5" ry="9.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
        <circle cx="97" cy="104" r="4.2" fill={INK} />
        <circle cx="99" cy="102" r="1.5" fill="#FFFFFF" />
        <path
          d="M134,105 Q144,96 154,105"
          fill="none"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
        {lashes && (
          <path d="M87,98 L82,93" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        )}
      </g>
    );
  }
  if (style === "wide") {
    return (
      <g>
        <circle cx="96" cy="103" r="10.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
        <circle cx="97" cy="103" r="4.5" fill={INK} />
        <circle cx="99" cy="101" r="1.6" fill="#FFFFFF" />
        <circle cx="144" cy="103" r="10.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
        <circle cx="145" cy="103" r="4.5" fill={INK} />
        <circle cx="147" cy="101" r="1.6" fill="#FFFFFF" />
      </g>
    );
  }
  if (style === "cool") {
    return (
      <g>
        <ellipse cx="96" cy="104" rx="8.5" ry="7.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
        <circle cx="97" cy="105" r="3.8" fill={INK} />
        <line x1="85" y1="99" x2="107" y2="99" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        <ellipse cx="144" cy="104" rx="8.5" ry="7.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
        <circle cx="145" cy="105" r="3.8" fill={INK} />
        <line x1="133" y1="99" x2="155" y2="99" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
      </g>
    );
  }
  // default
  return (
    <g>
      <ellipse cx="96" cy="104" rx="8.5" ry="9.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
      <circle cx="97" cy="104" r="4.2" fill={INK} />
      <circle cx="99" cy="102" r="1.5" fill="#FFFFFF" />
      <ellipse cx="144" cy="104" rx="8.5" ry="9.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
      <circle cx="145" cy="104" r="4.2" fill={INK} />
      <circle cx="147" cy="102" r="1.5" fill="#FFFFFF" />
      {lashes && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round">
          <line x1="87" y1="98" x2="82" y2="93" />
          <line x1="153" y1="98" x2="158" y2="93" />
        </g>
      )}
    </g>
  );
}

function Nose() {
  return (
    <path
      d="M119,106 C116,114 115,120 121,122 C125,122 126,120 125,118"
      fill="none"
      stroke={INK}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  );
}

function Mouth({ style }) {
  if (style === "grin") {
    return (
      <path
        d="M100,136 Q120,154 140,136 Z"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
    );
  }
  if (style === "tongue") {
    return (
      <g>
        <path
          d="M102,136 Q120,154 138,136 Z"
          fill="#7F1D1D"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M112,144 Q120,140 128,144 Q120,151 112,144 Z" fill="#FB7185" />
      </g>
    );
  }
  if (style === "smirk") {
    return (
      <path
        d="M106,140 Q123,144 137,134"
        fill="none"
        stroke={INK}
        strokeWidth="3"
        strokeLinecap="round"
      />
    );
  }
  if (style === "surprised") {
    return (
      <ellipse
        cx="120"
        cy="142"
        rx="7.5"
        ry="9.5"
        fill="#7F1D1D"
        stroke={INK}
        strokeWidth="2.8"
      />
    );
  }
  // smile
  return (
    <path
      d="M103,137 Q120,149 137,137"
      fill="none"
      stroke={INK}
      strokeWidth="3"
      strokeLinecap="round"
    />
  );
}

function FacialHair({ style, color }) {
  if (style === "stubble") {
    return (
      <g fill={INK} opacity="0.28">
        <circle cx="96" cy="148" r="1.4" />
        <circle cx="104" cy="153" r="1.4" />
        <circle cx="114" cy="156" r="1.4" />
        <circle cx="126" cy="156" r="1.4" />
        <circle cx="136" cy="153" r="1.4" />
        <circle cx="144" cy="148" r="1.4" />
      </g>
    );
  }
  if (style === "mustache") {
    return (
      <path
        d="M102,133 Q112,126 120,131 Q128,126 138,133 Q128,136 120,134 Q112,136 102,133 Z"
        fill={color}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    );
  }
  if (style === "beard") {
    return (
      <path
        d="M70,124 C70,156 92,172 120,172 C148,172 170,156 170,124 C162,132 150,134 140,132 C132,128 108,128 100,132 C90,134 78,132 70,124 Z"
        fill={color}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
    );
  }
  if (style === "monocle") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none">
        <circle cx="144" cy="104" r="15" fill="#FFFFFF" fillOpacity="0.22" />
        <path d="M159,108 Q166,134 158,162" strokeDasharray="3 3" strokeWidth="2" />
      </g>
    );
  }
  if (style === "catEye") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none" strokeLinejoin="round">
        <path d="M74,94 L112,98 L108,116 C96,118 82,114 74,94 Z" fill="#FFFFFF" fillOpacity="0.18" />
        <path d="M166,94 L128,98 L132,116 C144,118 158,114 166,94 Z" fill="#FFFFFF" fillOpacity="0.18" />
        <line x1="112" y1="100" x2="128" y2="100" />
      </g>
    );
  }
  return null;
}

function HairFront({ style, color }) {
  if (style === "buzz") {
    return (
      <path
        d="M68,86 C70,56 92,46 120,46 C148,46 170,56 172,86 C156,70 84,70 68,86 Z"
        fill={color}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
    );
  }
  if (style === "spiky") {
    return (
      <path
        d="M64,92 L60,66 L80,72 L90,38 L110,60 L126,32 L140,58 L162,42 L160,72 L180,68 L172,94 C156,76 84,76 64,92 Z"
        fill={color}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
    );
  }
  if (style === "sidepart") {
    return (
      <path
        d="M65,94 C64,52 92,42 122,42 C152,42 174,56 172,92 C156,72 136,64 110,74 C92,80 78,82 65,94 Z"
        fill={color}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
    );
  }
  if (style === "messy") {
    return (
      <path
        d="M64,94 C60,60 84,42 120,42 C156,42 180,60 176,94 L160,76 L148,88 L132,72 L116,88 L102,72 L84,86 Z"
        fill={color}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
    );
  }
  if (style === "curly") {
    return (
      <g fill={color} stroke={INK} strokeWidth={STROKE}>
        <circle cx="88" cy="64" r="15" />
        <circle cx="120" cy="58" r="17" />
        <circle cx="152" cy="64" r="15" />
      </g>
    );
  }
  // wavy, bob, buns, ponytail
  return (
    <path
      d="M66,92 C68,54 92,44 120,44 C148,44 172,54 174,92 C156,74 134,70 120,74 C106,70 84,74 66,92 Z"
      fill={color}
      stroke={INK}
      strokeWidth={STROKE}
      strokeLinejoin="round"
    />
  );
}

function Glasses({ style }) {
  if (style === "round") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none">
        <circle cx="96" cy="104" r="15" fill="#FFFFFF" fillOpacity="0.18" />
        <circle cx="144" cy="104" r="15" fill="#FFFFFF" fillOpacity="0.18" />
        <path d="M111,103 Q120,100 129,103" />
        <line x1="67" y1="102" x2="81" y2="104" />
        <line x1="159" y1="104" x2="173" y2="102" />
      </g>
    );
  }
  if (style === "square") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none" strokeLinejoin="round">
        <rect x="80" y="92" width="32" height="24" rx="4" fill="#FFFFFF" fillOpacity="0.18" />
        <rect x="128" y="92" width="32" height="24" rx="4" fill="#FFFFFF" fillOpacity="0.18" />
        <line x1="112" y1="102" x2="128" y2="102" />
        <line x1="67" y1="100" x2="80" y2="100" />
        <line x1="160" y1="100" x2="173" y2="100" />
      </g>
    );
  }
  if (style === "shades") {
    return (
      <g stroke={INK} strokeWidth="2.8" strokeLinejoin="round">
        <path d="M77,93 L113,93 L110,115 C98,118 81,115 77,93 Z" fill={INK} />
        <path d="M127,93 L163,93 C159,115 142,118 130,115 Z" fill={INK} />
        <line x1="113" y1="96" x2="127" y2="96" />
        <line x1="84" y1="98" x2="93" y2="108" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        <line x1="134" y1="98" x2="143" y2="108" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      </g>
    );
  }
  if (style === "monocle") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none">
        <circle cx="144" cy="104" r="15" fill="#FFFFFF" fillOpacity="0.22" />
        <path d="M159,108 Q166,134 158,162" strokeDasharray="3 3" strokeWidth="2" />
      </g>
    );
  }
  if (style === "catEye") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none" strokeLinejoin="round">
        <path d="M74,94 L112,98 L108,116 C96,118 82,114 74,94 Z" fill="#FFFFFF" fillOpacity="0.18" />
        <path d="M166,94 L128,98 L132,116 C144,118 158,114 166,94 Z" fill="#FFFFFF" fillOpacity="0.18" />
        <line x1="112" y1="100" x2="128" y2="100" />
      </g>
    );
  }
  return null;
}

function HandDrawnAvatar({ traits, size = 120, className = "", svgRef }) {
  const uid = useId().replace(/:/g, "");
  const circleClipId = `circle-clip-${uid}`;
  const sketchId = `sketch-${uid}`;

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 240 240"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Avatarss hand-drawn avatar"
    >
      <defs>
        <clipPath id={circleClipId}>
          <circle cx="120" cy="128" r="102" />
        </clipPath>
        <filter id={sketchId} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.03"
            numOctaves="2"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.8"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>

      {/* Circle backdrop */}
      <circle cx="120" cy="128" r="102" fill={traits.bgColor} />

      {/* Character clipped to circle */}
      <g clipPath={`url(#${circleClipId})`} filter={`url(#${sketchId})`}>
        <BackdropPattern pattern={traits.bgPattern} uid={uid} />
        <Clothes
          style={traits.clothesStyle}
          color={traits.clothesColor}
          skinShadow={traits.skin.shadow}
        />
        <HairBack style={traits.hairStyle} color={traits.hairColor} />
        <Face skin={traits.skin} gender={traits.gender} />
        <Eyebrows gender={traits.gender} />
        <Eyes style={traits.eyeStyle} gender={traits.gender} />
        <Nose />
        <Mouth style={traits.mouthStyle} />
        <FacialHair style={traits.facialHair} color={traits.hairColor} />
        <HairFront style={traits.hairStyle} color={traits.hairColor} />
        <Glasses style={traits.glasses} />
        <Headwear style={traits.headwear} />
      </g>

      {/* Hand-drawn circle border */}
      <circle
        cx="120"
        cy="128"
        r="102"
        fill="none"
        stroke={INK}
        strokeWidth="3.5"
        filter={`url(#${sketchId})`}
      />
    </svg>
  );
}

// --- Public API ---

export function generateHumanTraits(seed?: string, overrides: Partial<HumanAvatarProps> & { eyes?: string; mouth?: string } = {}) {
  const rng = createRng(seed);
  const bgObj =
    BG_COLORS.find((b) => b.id === overrides.bgColor) || rng.pick(BG_COLORS);
  const bgColor = overrides.bgColor?.startsWith("#")
    ? overrides.bgColor
    : bgObj.value;

  const bgPattern = overrides.bgPattern || rng.pick(BG_PATTERNS).id;
  const headwear = overrides.headwear || rng.pick(HEADWEAR_STYLES).id;
  const expObj = EXPRESSIONS.find((e) => e.id === overrides.expression);
  const eyeStyle = overrides.eyes || expObj?.eyes || rng.pick(EYE_STYLES);
  const mouthStyle = overrides.mouth || expObj?.mouth || rng.pick(MOUTH_STYLES);

  const gender = overrides.gender || rng.pick(GENDERS);
  const hairPool = HAIR_STYLES[gender] || HAIR_STYLES.male;

  const skinObj =
    SKIN_TONES.find((s) => s.id === overrides.skin) || rng.pick(SKIN_TONES);
  const hairColorObj =
    HAIR_COLORS.find((h) => h.id === overrides.hairColor) ||
    rng.pick(HAIR_COLORS);
  const clothesColorObj =
    CLOTHES_COLORS.find((c) => c.id === overrides.clothesColor) ||
    rng.pick(CLOTHES_COLORS);

  return {
    type: "human",
    gender,
    bgColor,
    bgPattern,
    skin: skinObj,
    hairStyle: overrides.hair || rng.pick(hairPool).id,
    hairColor: overrides.hairColor?.startsWith("#")
      ? overrides.hairColor
      : hairColorObj.value,
    glasses: overrides.glasses || rng.pick(GLASSES_STYLES).id,
    headwear,
    facialHair:
      overrides.facialHair ||
      (gender === "male" ? rng.pick(FACIAL_HAIR_STYLES).id : "none"),
    clothesStyle: overrides.clothes || rng.pick(CLOTHES_STYLES).id,
    clothesColor: overrides.clothesColor?.startsWith("#")
      ? overrides.clothesColor
      : clothesColorObj.value,
    eyeStyle,
    mouthStyle,
  };
}

export function HumanAvatar({
  renderStyle = "clean",
  seed,
  gender,
  hair,
  hairColor,
  glasses,
  facialHair,
  clothes,
  clothesColor,
  skin,
  bgColor,
  bgPattern,
  expression,
  headwear,
  size = 120,
  className = "",
  svgRef,
}: HumanAvatarProps) {
  const traits = useMemo(
    () =>
      generateHumanTraits(seed, {
        gender,
        hair,
        hairColor,
        glasses,
        facialHair,
        clothes,
        clothesColor,
        skin,
        bgColor,
        bgPattern,
        expression,
        headwear,
      }),
    [
      seed,
      gender,
      hair,
      hairColor,
      glasses,
      facialHair,
      clothes,
      clothesColor,
      skin,
      bgColor,
      bgPattern,
      expression,
      headwear,
    ]
  );

  if (renderStyle === "sketch") {
    return (
      <SketchAvatar
        traits={traits}
        size={size}
        className={className}
        svgRef={svgRef}
      />
    );
  }

  return (
    <HandDrawnAvatar
      traits={traits}
      size={size}
      className={className}
      svgRef={svgRef}
    />
  );
}

export default HumanAvatar;
