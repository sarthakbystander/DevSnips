import { useEffect, useId, useMemo, useRef, type Ref } from "react";
import rough from "roughjs";

/* DevSnips React — PetAvatar
 * Deterministic hand-drawn & RoughJS sketch pet avatar generator (cat, dog, fox, bunny, panda).
 */

export interface PetAvatarProps {
  renderStyle?: "clean" | "sketch";
  seed?: string;
  species?: "cat" | "dog" | "fox" | "bunny" | "panda";
  fur?: string;
  pattern?: string;
  collarColor?: string;
  collarType?: string;
  glasses?: string;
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

// --- Shared Traits ---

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

// --- Pet Traits ---

const PET_SPECIES = ["cat", "dog", "fox", "bunny", "panda"];

const FUR_COLORS = [
  { id: "ginger", label: "Ginger", base: "#F59E0B", patch: "#FDE68A" },
  { id: "cream", label: "Cream", base: "#FDE68A", patch: "#FFFBEB" },
  { id: "chocolate", label: "Chocolate", base: "#92400E", patch: "#D97706" },
  { id: "charcoal", label: "Charcoal", base: "#374151", patch: "#E5E7EB" },
  { id: "silver", label: "Silver", base: "#9CA3AF", patch: "#F3F4F6" },
];

const COLLAR_TYPES = [
  { id: "standard", label: "Tag Collar" },
  { id: "bowtie", label: "Bowtie" },
  { id: "bandana", label: "Bandana" },
  { id: "bell", label: "Bell" },
];

const PET_PATTERNS = [
  { id: "solid", label: "Solid" },
  { id: "bicolor", label: "Bicolor" },
  { id: "spotted", label: "Spotted" },
];

const COLLAR_COLORS = [
  { id: "red", label: "Red", value: "#EF4444" },
  { id: "blue", label: "Blue", value: "#3B82F6" },
  { id: "teal", label: "Teal", value: "#14B8A6" },
  { id: "purple", label: "Purple", value: "#8B5CF6" },
  { id: "gold", label: "Gold", value: "#F59E0B" },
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
      } else if (traits.eyeStyle === "wink") {
        add(rc.circle(94, 108, 15, { ...baseOpts, fill: INK, fillStyle: "solid" }));
        add(rc.path("M136,109 Q146,99 156,109", { ...baseOpts, fill: "none" }));
      } else if (traits.eyeStyle === "cool") {
        add(rc.line(82, 104, 106, 104, { ...baseOpts, strokeWidth: 3 }));
        add(rc.path("M85,104 A9,9 0 0 0 103,104 Z", { ...baseOpts, fill: INK, fillStyle: "solid" }));
        add(rc.line(134, 104, 158, 104, { ...baseOpts, strokeWidth: 3 }));
        add(rc.path("M137,104 A9,9 0 0 0 155,104 Z", { ...baseOpts, fill: INK, fillStyle: "solid" }));
      } else if (traits.eyeStyle === "wide") {
        add(rc.circle(94, 108, 20, { ...baseOpts, fill: "#FFFFFF", fillStyle: "solid" }));
        add(rc.circle(94, 108, 8, { ...baseOpts, fill: INK, fillStyle: "solid" }));
        add(rc.circle(146, 108, 20, { ...baseOpts, fill: "#FFFFFF", fillStyle: "solid" }));
        add(rc.circle(146, 108, 8, { ...baseOpts, fill: INK, fillStyle: "solid" }));
      } else {
        add(rc.circle(94, 108, 15, { ...baseOpts, fill: INK, fillStyle: "solid" }));
        add(rc.circle(146, 108, 15, { ...baseOpts, fill: INK, fillStyle: "solid" }));
      }

      // Pet Nose & Mouth
      add(rc.ellipse(120, 126, 16, 11, { ...baseOpts, fill: traits.species === "cat" ? "#FB7185" : INK, fillStyle: "solid" }));
      if (traits.mouthStyle === "surprised") {
        add(rc.ellipse(120, 141, 11, 13, { ...baseOpts, fill: INK, fillStyle: "solid" }));
      } else if (traits.mouthStyle === "smirk") {
        add(rc.path("M111,139 Q123,143 133,134", { ...baseOpts, fill: "none" }));
      } else {
        add(rc.path("M108,138 Q114,145 120,137 Q126,145 132,138", { ...baseOpts, fill: "none" }));
      }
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

// --- Clean Pet Renderer ---

function PetBody({ fur, collarColor, collarType = "standard" }) {
  return (
    <g>
      {/* Shoulders / Chest */}
      <path
        d="M52,248 C56,198 80,180 120,180 C160,180 184,198 188,248 Z"
        fill={fur.base}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {/* Chest patch */}
      <path
        d="M92,184 Q120,224 148,184 Q120,192 92,184 Z"
        fill={fur.patch}
      />
      {/* Collar */}
      <path
        d="M84,174 Q120,192 156,174 L152,188 Q120,206 88,188 Z"
        fill={collarColor}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {collarType === "standard" && (
        <circle cx="120" cy="196" r="7" fill="#FDE047" stroke={INK} strokeWidth="2.4" />
      )}
      {collarType === "bell" && (
        <g>
          <circle cx="120" cy="197" r="8" fill="#FACC15" stroke={INK} strokeWidth="2.4" />
          <circle cx="120" cy="200" r="2" fill={INK} />
        </g>
      )}
      {collarType === "bowtie" && (
        <g fill={collarColor} stroke={INK} strokeWidth="2.4" strokeLinejoin="round">
          <polygon points="120,192 100,183 100,201" />
          <polygon points="120,192 140,183 140,201" />
          <circle cx="120" cy="192" r="4" fill="#FFFFFF" />
        </g>
      )}
      {collarType === "bandana" && (
        <polygon
          points="86,184 154,184 120,220"
          fill={collarColor}
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
      )}
    </g>
  );
}

function PetEars({ species, fur }) {
  if (species === "cat" || species === "fox") {
    return (
      <g>
        <path
          d="M66,94 L54,38 L102,68 Z"
          fill={fur.base}
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <path d="M68,84 L60,50 L90,70 Z" fill={species === "fox" ? "#1C1917" : "#FDA4AF"} />
        <path
          d="M174,94 L186,38 L138,68 Z"
          fill={fur.base}
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <path d="M172,84 L180,50 L150,70 Z" fill={species === "fox" ? "#1C1917" : "#FDA4AF"} />
      </g>
    );
  }
  if (species === "bunny") {
    return (
      <g>
        <ellipse cx="86" cy="48" rx="14" ry="34" transform="rotate(-10 86 48)" fill={fur.base} stroke={INK} strokeWidth={STROKE} />
        <ellipse cx="86" cy="50" rx="7" ry="22" transform="rotate(-10 86 50)" fill="#FDA4AF" />
        <ellipse cx="154" cy="48" rx="14" ry="34" transform="rotate(10 154 48)" fill={fur.base} stroke={INK} strokeWidth={STROKE} />
        <ellipse cx="154" cy="50" rx="7" ry="22" transform="rotate(10 154 50)" fill="#FDA4AF" />
      </g>
    );
  }
  if (species === "panda") {
    return (
      <g fill="#1C1917" stroke={INK} strokeWidth={STROKE}>
        <circle cx="72" cy="64" r="18" />
        <circle cx="168" cy="64" r="18" />
      </g>
    );
  }
  // dog
  return (
    <g>
      <path
        d="M68,78 C46,74 36,112 46,140 C54,152 68,144 68,124 Z"
        fill={fur.patch}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      <path
        d="M172,78 C194,74 204,112 194,140 C186,152 172,144 172,124 Z"
        fill={fur.patch}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
    </g>
  );
}

function PetHead({ species, fur, pattern }) {
  return (
    <g>
      {/* Head */}
      <path
        d="M62,114 C62,74 86,58 120,58 C154,58 178,74 178,114 C178,152 154,174 120,174 C86,174 62,152 62,114 Z"
        fill={fur.base}
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Fur Patterns */}
      {pattern === "bicolor" && (
        <path
          d="M66,124 C86,118 106,130 120,130 C134,130 154,118 174,124 C172,154 150,172 120,172 C90,172 68,154 66,124 Z"
          fill={fur.patch}
        />
      )}
      {pattern === "spotted" && (
        <g fill={fur.patch}>
          <circle cx="90" cy="96" r="16" opacity="0.85" />
          <circle cx="148" cy="140" r="12" opacity="0.85" />
        </g>
      )}

      {/* Panda eye patches */}
      {species === "panda" && (
        <g fill="#1C1917">
          <ellipse cx="94" cy="108" rx="16" ry="13" transform="rotate(-14 94 108)" />
          <ellipse cx="146" cy="108" rx="16" ry="13" transform="rotate(14 146 108)" />
        </g>
      )}

      {/* Dog / Fox muzzle */}
      {(species === "dog" || species === "fox") && (
        <ellipse
          cx="120"
          cy="138"
          rx="28"
          ry="20"
          fill={fur.patch}
          stroke={INK}
          strokeWidth="2.4"
        />
      )}
    </g>
  );
}

function PetEyes({ style }) {
  if (style === "happy") {
    return (
      <g stroke={INK} strokeWidth={STROKE} strokeLinecap="round" fill="none">
        <path d="M84,110 Q94,98 104,110" />
        <path d="M136,110 Q146,98 156,110" />
      </g>
    );
  }
  if (style === "wink") {
    return (
      <g>
        <circle cx="94" cy="108" r="8" fill={INK} />
        <circle cx="96.5" cy="105.5" r="2.6" fill="#FFFFFF" />
        <path
          d="M136,109 Q146,99 156,109"
          fill="none"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (style === "cool") {
    return (
      <g>
        <path d="M84,104 L104,104" stroke={INK} strokeWidth={STROKE} strokeLinecap="round" />
        <path d="M86,104 A8,8 0 0 0 102,104 Z" fill={INK} />
        <path d="M136,104 L156,104" stroke={INK} strokeWidth={STROKE} strokeLinecap="round" />
        <path d="M138,104 A8,8 0 0 0 154,104 Z" fill={INK} />
      </g>
    );
  }
  if (style === "wide") {
    return (
      <g>
        <circle cx="94" cy="107" r="10.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
        <circle cx="94" cy="107" r="4.2" fill={INK} />
        <circle cx="146" cy="107" r="10.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
        <circle cx="146" cy="107" r="4.2" fill={INK} />
      </g>
    );
  }
  // default
  return (
    <g>
      <circle cx="94" cy="108" r="8.5" fill={INK} />
      <circle cx="96.5" cy="105.5" r="2.8" fill="#FFFFFF" />
      <circle cx="146" cy="108" r="8.5" fill={INK} />
      <circle cx="148.5" cy="105.5" r="2.8" fill="#FFFFFF" />
    </g>
  );
}

function PetFaceDetails({ species, mouthStyle }) {
  if (species === "cat") {
    return (
      <g>
        {/* Pink triangle nose */}
        <polygon
          points="120,130 113,122 127,122"
          fill="#FB7185"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Cat mouth */}
        {mouthStyle === "surprised" ? (
          <ellipse cx="120" cy="141" rx="5.5" ry="7" fill={INK} />
        ) : mouthStyle === "smirk" ? (
          <path d="M111,138 Q123,142 132,133" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        ) : (
          <path
            d="M108,136 Q114,143 120,135 Q126,143 132,136"
            fill="none"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {/* Whiskers */}
        <g stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.75">
          <line x1="52" y1="122" x2="78" y2="126" />
          <line x1="50" y1="134" x2="78" y2="134" />
          <line x1="188" y1="122" x2="162" y2="126" />
          <line x1="190" y1="134" x2="162" y2="134" />
        </g>
      </g>
    );
  }

  // Dog nose + happy tongue/mouth
  return (
    <g>
      <ellipse cx="120" cy="127" rx="10" ry="7" fill={INK} />
      <ellipse cx="117" cy="125" rx="3" ry="1.8" fill="#FFFFFF" opacity="0.5" />
      {mouthStyle === "surprised" ? (
        <ellipse cx="120" cy="143" rx="6" ry="7.5" fill={INK} />
      ) : mouthStyle === "smirk" ? (
        <path d="M111,141 Q123,145 132,136" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
      ) : (
        <path
          d="M108,140 Q114,146 120,138 Q126,146 132,140"
          fill="none"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {(mouthStyle === "tongue" || mouthStyle === "grin") && (
        <path
          d="M114,143 L114,154 C114,159 126,159 126,154 L126,143 Z"
          fill="#FB7185"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
}

function PetGlasses({ style }) {
  if (style === "round") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none">
        <circle cx="94" cy="108" r="15" fill="#FFFFFF" fillOpacity="0.18" />
        <circle cx="146" cy="108" r="15" fill="#FFFFFF" fillOpacity="0.18" />
        <path d="M109,107 Q120,104 131,107" />
      </g>
    );
  }
  if (style === "square") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none" strokeLinejoin="round">
        <rect x="78" y="96" width="32" height="24" rx="4" fill="#FFFFFF" fillOpacity="0.18" />
        <rect x="130" y="96" width="32" height="24" rx="4" fill="#FFFFFF" fillOpacity="0.18" />
        <line x1="110" y1="106" x2="130" y2="106" />
      </g>
    );
  }
  if (style === "shades") {
    return (
      <g stroke={INK} strokeWidth="2.8" strokeLinejoin="round">
        <path d="M75,97 L111,97 L108,119 C96,122 79,119 75,97 Z" fill={INK} />
        <path d="M129,97 L165,97 C161,119 144,122 132,119 Z" fill={INK} />
        <line x1="111" y1="100" x2="129" y2="100" />
      </g>
    );
  }
  if (style === "monocle") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none">
        <circle cx="146" cy="108" r="15" fill="#FFFFFF" fillOpacity="0.22" />
        <path d="M161,112 Q168,138 160,166" strokeDasharray="3 3" strokeWidth="2" />
      </g>
    );
  }
  if (style === "catEye") {
    return (
      <g stroke={INK} strokeWidth="2.8" fill="none" strokeLinejoin="round">
        <path d="M72,98 L110,102 L106,120 C94,122 80,118 72,98 Z" fill="#FFFFFF" fillOpacity="0.18" />
        <path d="M168,98 L130,102 L134,120 C146,122 160,118 168,98 Z" fill="#FFFFFF" fillOpacity="0.18" />
        <line x1="110" y1="104" x2="130" y2="104" />
      </g>
    );
  }
  return null;
}

function PetAvatarSvg({ traits, size = 120, className = "", svgRef }) {
  const uid = useId().replace(/:/g, "");
  const circleClipId = `pet-clip-${uid}`;
  const sketchId = `pet-sketch-${uid}`;

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 240 240"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Avatarss ${traits.species} avatar`}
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

      <circle cx="120" cy="128" r="102" fill={traits.bgColor} />

      <g clipPath={`url(#${circleClipId})`} filter={`url(#${sketchId})`}>
        <BackdropPattern pattern={traits.bgPattern} uid={uid} />
        <PetBody fur={traits.fur} collarColor={traits.collarColor} collarType={traits.collarType} />
        <PetEars species={traits.species} fur={traits.fur} />
        <PetHead
          species={traits.species}
          fur={traits.fur}
          pattern={traits.pattern}
        />
        <PetEyes style={traits.eyeStyle} />
        <PetFaceDetails
          species={traits.species}
          mouthStyle={traits.mouthStyle}
        />
        <PetGlasses style={traits.glasses} />
        <Headwear style={traits.headwear} isPet />
      </g>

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

export function generatePetTraits(seed?: string, overrides: Partial<PetAvatarProps> & { eyes?: string; mouth?: string } = {}) {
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

  const species = overrides.species || rng.pick(PET_SPECIES);
  const furObj =
    FUR_COLORS.find((f) => f.id === overrides.fur) || rng.pick(FUR_COLORS);
  const collarObj =
    COLLAR_COLORS.find((c) => c.id === overrides.collarColor) ||
    rng.pick(COLLAR_COLORS);

  return {
    type: "pet",
    species,
    bgColor,
    bgPattern,
    fur: furObj,
    pattern: overrides.pattern || rng.pick(PET_PATTERNS).id,
    collarColor: overrides.collarColor?.startsWith("#")
      ? overrides.collarColor
      : collarObj.value,
    collarType: overrides.collarType || rng.pick(COLLAR_TYPES).id,
    glasses: overrides.glasses || rng.pick(GLASSES_STYLES).id,
    headwear,
    eyeStyle,
    mouthStyle,
  };
}

export function PetAvatar({
  renderStyle = "clean",
  seed,
  species,
  fur,
  pattern,
  collarColor,
  collarType,
  glasses,
  bgColor,
  bgPattern,
  expression,
  headwear,
  size = 120,
  className = "",
  svgRef,
}: PetAvatarProps) {
  const traits = useMemo(
    () =>
      generatePetTraits(seed, {
        species,
        fur,
        pattern,
        collarColor,
        collarType,
        glasses,
        bgColor,
        bgPattern,
        expression,
        headwear,
      }),
    [
      seed,
      species,
      fur,
      pattern,
      collarColor,
      collarType,
      glasses,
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
    <PetAvatarSvg
      traits={traits}
      size={size}
      className={className}
      svgRef={svgRef}
    />
  );
}

export default PetAvatar;
