import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUp, Circle, Compass, Droplets, Feather, Flame, GripHorizontal, RotateCcw, Vibrate, Volume2, VolumeX, Waves } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
const TANK_W = 304;
const TANK_H = 264;
const TANK_CX = TANK_W / 2;
const TANK_CY = TANK_H / 2;
const WATER_TOP_BASE = 24;
const PLINTH_Y = 232;
const PEG_X = [100, 204];
const PEG_HEIGHT = 104;
const PEG_TIP_Y = PLINTH_Y - PEG_HEIGHT;
const RING_RADIUS = 13.5;
const RING_THICKNESS = 4.6;
const RING_STACK_H = 9.2;
// Distance from tank center to water surface plane (fills ~90% of tank)
const WATER_SURFACE_OFFSET = TANK_CY - WATER_TOP_BASE;
const MODE_CONFIG = {
	calm: {
		label: "Calm",
		pegHalfW: 4.5,
		catchWindow: 12,
		jetPower: 390,
		swirlFactor: .45,
		drag: .962,
		pegLift: .22,
		gravity: 235
	},
	classic: {
		label: "Classic",
		pegHalfW: 5,
		catchWindow: 9.2,
		jetPower: 430,
		swirlFactor: .85,
		drag: .968,
		pegLift: .55,
		gravity: 255
	},
	menace: {
		label: "Menace",
		pegHalfW: 5.5,
		catchWindow: 6.6,
		jetPower: 470,
		swirlFactor: 1.35,
		drag: .973,
		pegLift: .9,
		gravity: 280
	}
};
const PALETTES = {
	mono: {
		label: "Mono",
		swatch: "linear-gradient(135deg, #18181b 0%, #71717a 55%, #e4e4e7 100%)",
		rings: [
			{
				fill: "#18181b",
				shade: "#09090b",
				rim: "#52525b"
			},
			{
				fill: "#52525b",
				shade: "#27272a",
				rim: "#a1a1aa"
			},
			{
				fill: "#a1a1aa",
				shade: "#52525b",
				rim: "#e4e4e7"
			},
			{
				fill: "#e4e4e7",
				shade: "#a1a1aa",
				rim: "#ffffff"
			}
		]
	},
	candy: {
		label: "Candy",
		swatch: "linear-gradient(135deg, #f43f5e 0%, #f59e0b 35%, #10b981 68%, #3b82f6 100%)",
		rings: [
			{
				fill: "#f43f5e",
				shade: "#be123c",
				rim: "#fda4af"
			},
			{
				fill: "#f59e0b",
				shade: "#b45309",
				rim: "#fde68a"
			},
			{
				fill: "#10b981",
				shade: "#047857",
				rim: "#a7f3d0"
			},
			{
				fill: "#3b82f6",
				shade: "#1d4ed8",
				rim: "#bfdbfe"
			},
			{
				fill: "#8b5cf6",
				shade: "#5b21b6",
				rim: "#ddd6fe"
			}
		]
	},
	aqua: {
		label: "Aqua",
		swatch: "linear-gradient(135deg, #0284c7 0%, #06b6d4 50%, #e0f2fe 100%)",
		rings: [
			{
				fill: "#0369a1",
				shade: "#0c4a6e",
				rim: "#7dd3fc"
			},
			{
				fill: "#0891b2",
				shade: "#155e75",
				rim: "#67e8f9"
			},
			{
				fill: "#0ea5e9",
				shade: "#0369a1",
				rim: "#bae6fd"
			},
			{
				fill: "#e0f2fe",
				shade: "#7dd3fc",
				rim: "#ffffff"
			}
		]
	}
};
function createAudio() {
	let ctx = null;
	let noiseBuf = null;
	let lastClink = 0;
	const ensure = () => {
		if (typeof window === "undefined") return null;
		if (!ctx) {
			const AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) return null;
			ctx = new AC();
		}
		if (ctx.state === "suspended") {
			ctx.resume().catch(() => {});
		}
		if (!noiseBuf) {
			const len = Math.floor(ctx.sampleRate * .25);
			noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
			const data = noiseBuf.getChannelData(0);
			let b0 = 0;
			for (let i = 0; i < len; i++) {
				const white = Math.random() * 2 - 1;
				b0 = .96 * b0 + white * .08;
				data[i] = b0 * 2.2;
			}
		}
		return ctx;
	};
	return {
		pump(side) {
			const ac = ensure();
			if (!ac || !noiseBuf) return;
			const now = ac.currentTime;
			const src = ac.createBufferSource();
			src.buffer = noiseBuf;
			const filter = ac.createBiquadFilter();
			filter.type = "bandpass";
			const baseFreq = side === 0 ? 340 : 390;
			filter.frequency.setValueAtTime(baseFreq * .7, now);
			filter.frequency.exponentialRampToValueAtTime(baseFreq * 1.9, now + .09);
			filter.frequency.exponentialRampToValueAtTime(baseFreq * .9, now + .19);
			filter.Q.value = 1.6;
			const g = ac.createGain();
			g.gain.setValueAtTime(1e-4, now);
			g.gain.linearRampToValueAtTime(.085, now + .025);
			g.gain.exponentialRampToValueAtTime(1e-4, now + .2);
			src.connect(filter);
			filter.connect(g);
			g.connect(ac.destination);
			src.start(now);
			src.stop(now + .21);
			const osc = ac.createOscillator();
			const og = ac.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(155 + side * 22, now);
			osc.frequency.exponentialRampToValueAtTime(420 + side * 35, now + .075);
			og.gain.setValueAtTime(1e-4, now);
			og.gain.linearRampToValueAtTime(.032, now + .012);
			og.gain.exponentialRampToValueAtTime(1e-4, now + .085);
			osc.connect(og);
			og.connect(ac.destination);
			osc.start(now);
			osc.stop(now + .09);
		},
		clink(intensity) {
			const ac = ensure();
			if (!ac) return;
			const ms = performance.now();
			if (ms - lastClink < 55) return;
			lastClink = ms;
			const now = ac.currentTime;
			const osc = ac.createOscillator();
			const g = ac.createGain();
			osc.type = "triangle";
			const f = 920 + Math.random() * 260;
			osc.frequency.setValueAtTime(f, now);
			osc.frequency.exponentialRampToValueAtTime(f * .72, now + .035);
			const vol = Math.min(.024, .005 + intensity * .017);
			g.gain.setValueAtTime(1e-4, now);
			g.gain.linearRampToValueAtTime(vol, now + .003);
			g.gain.exponentialRampToValueAtTime(1e-4, now + .04);
			osc.connect(g);
			g.connect(ac.destination);
			osc.start(now);
			osc.stop(now + .045);
		},
		hook(count, total) {
			const ac = ensure();
			if (!ac) return;
			const now = ac.currentTime;
			const ratio = count / Math.max(1, total);
			const base = 440 + ratio * 260;
			const osc = ac.createOscillator();
			const g = ac.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(base, now);
			osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + .09);
			g.gain.setValueAtTime(1e-4, now);
			g.gain.linearRampToValueAtTime(.052, now + .01);
			g.gain.exponentialRampToValueAtTime(1e-4, now + .16);
			osc.connect(g);
			g.connect(ac.destination);
			osc.start(now);
			osc.stop(now + .18);
		},
		unhook() {
			const ac = ensure();
			if (!ac) return;
			const now = ac.currentTime;
			const osc = ac.createOscillator();
			const g = ac.createGain();
			osc.type = "triangle";
			osc.frequency.setValueAtTime(420, now);
			osc.frequency.exponentialRampToValueAtTime(170, now + .14);
			g.gain.setValueAtTime(1e-4, now);
			g.gain.linearRampToValueAtTime(.048, now + .01);
			g.gain.exponentialRampToValueAtTime(1e-4, now + .16);
			osc.connect(g);
			g.connect(ac.destination);
			osc.start(now);
			osc.stop(now + .18);
		},
		shake() {
			const ac = ensure();
			if (!ac || !noiseBuf) return;
			const now = ac.currentTime;
			const src = ac.createBufferSource();
			src.buffer = noiseBuf;
			const filter = ac.createBiquadFilter();
			filter.type = "lowpass";
			filter.frequency.setValueAtTime(600, now);
			const g = ac.createGain();
			g.gain.setValueAtTime(1e-4, now);
			g.gain.linearRampToValueAtTime(.075, now + .02);
			g.gain.exponentialRampToValueAtTime(1e-4, now + .16);
			src.connect(filter);
			filter.connect(g);
			g.connect(ac.destination);
			src.start(now);
			src.stop(now + .17);
		},
		snap() {
			const ac = ensure();
			if (!ac) return;
			const now = ac.currentTime;
			const osc = ac.createOscillator();
			const g = ac.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(680, now);
			osc.frequency.exponentialRampToValueAtTime(520, now + .028);
			g.gain.setValueAtTime(1e-4, now);
			g.gain.linearRampToValueAtTime(.022, now + .004);
			g.gain.exponentialRampToValueAtTime(1e-4, now + .032);
			osc.connect(g);
			g.connect(ac.destination);
			osc.start(now);
			osc.stop(now + .035);
		},
		win() {
			const ac = ensure();
			if (!ac) return;
			const now = ac.currentTime;
			const notes = [
				523.25,
				659.25,
				783.99,
				1046.5
			];
			notes.forEach((f, i) => {
				const osc = ac.createOscillator();
				const g = ac.createGain();
				osc.type = "sine";
				const t = now + i * .07;
				osc.frequency.setValueAtTime(f, t);
				g.gain.setValueAtTime(1e-4, t);
				g.gain.linearRampToValueAtTime(.055, t + .014);
				g.gain.exponentialRampToValueAtTime(1e-4, t + .42);
				osc.connect(g);
				g.connect(ac.destination);
				osc.start(t);
				osc.stop(t + .44);
			});
		}
	};
}
function createInitialRings(count, paletteLen) {
	const rings = [];
	for (let i = 0; i < count; i++) {
		const side = i % 2 === 0 ? -1 : 1;
		const spread = (i % 4 - 1.5) * 26;
		const x = Math.max(26, Math.min(TANK_W - 26, TANK_W / 2 + side * 66 + spread + (Math.random() - .5) * 14));
		const y = PLINTH_Y - 12 - Math.floor(i / 2) * 13 - Math.random() * 6;
		rings.push({
			id: i,
			x,
			y,
			vx: (Math.random() - .5) * 22,
			vy: 0,
			tilt: (Math.random() - .5) * .7,
			vTilt: (Math.random() - .5) * .4,
			yaw: (Math.random() - .5) * .6,
			vYaw: 0,
			colorIdx: i % paletteLen,
			hookedPeg: null,
			stackIndex: 0,
			pegEscapeCooldown: 0
		});
	}
	return rings;
}
function normalizeDeg(deg) {
	const wrapped = (deg % 360 + 360) % 360;
	return wrapped > 180 ? wrapped - 360 : wrapped;
}
function drawRingHalf(ctx, ring, color, half, isDark) {
	const rx = RING_RADIUS;
	const flatness = Math.max(.24, Math.abs(Math.sin(ring.tilt)));
	const ry = Math.min(rx * .62, Math.max(3.6, rx * (.28 + flatness * .34)));
	ctx.save();
	ctx.translate(ring.x, ring.y);
	ctx.rotate(ring.yaw);
	const startAngle = half === "back" ? Math.PI : 0;
	const endAngle = half === "back" ? Math.PI * 2 : Math.PI;
	if (half === "back") {
		ctx.beginPath();
		ctx.ellipse(0, 2.2, rx, ry, 0, 0, Math.PI * 2);
		ctx.strokeStyle = isDark ? "rgba(0,0,0,0.34)" : "rgba(15,23,42,0.12)";
		ctx.lineWidth = RING_THICKNESS + 1;
		ctx.stroke();
	}
	ctx.beginPath();
	ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
	ctx.strokeStyle = half === "back" ? color.shade : color.fill;
	ctx.lineWidth = RING_THICKNESS;
	ctx.lineCap = "round";
	ctx.stroke();
	ctx.beginPath();
	ctx.ellipse(0, -.7, rx - .4, Math.max(2, ry - .5), 0, startAngle, endAngle);
	ctx.strokeStyle = half === "back" ? "rgba(255,255,255,0.14)" : color.rim;
	ctx.globalAlpha = half === "back" ? .35 : .65;
	ctx.lineWidth = 1.35;
	ctx.stroke();
	ctx.restore();
}
export function WaterRingToss({ defaultMode = "classic", defaultPalette = "candy", defaultRings = 8, compact = false, showSettings = false, className, onWin, onScoreChange }) {
	const [mode, setMode] = useState(defaultMode);
	const [palette, setPalette] = useState(defaultPalette);
	const [ringCount, setRingCount] = useState(defaultRings);
	const [soundOn, setSoundOn] = useState(true);
	const [hookedCount, setHookedCount] = useState(0);
	const [pumps, setPumps] = useState(0);
	const [won, setWon] = useState(false);
	const [lostOneFlash, setLostOneFlash] = useState(false);
	const [leftPressed, setLeftPressed] = useState(false);
	const [rightPressed, setRightPressed] = useState(false);
	const [rotation, setRotation] = useState(0);
	const [isRotating, setIsRotating] = useState(false);
	const [nudgeTilt, setNudgeTilt] = useState(0);
	const [isDark, setIsDark] = useState(false);
	const shellRef = useRef(null);
	const canvasRef = useRef(null);
	const audioRef = useRef(null);
	const ringsRef = useRef([]);
	const bubblesRef = useRef([]);
	const modeRef = useRef(mode);
	const paletteRef = useRef(palette);
	const ringCountRef = useRef(ringCount);
	const soundOnRef = useRef(soundOn);
	const isDarkRef = useRef(isDark);
	const rotationRef = useRef(0);
	const nudgeTiltRef = useRef(0);
	const lastAngleRef = useRef(0);
	const dragStartRef = useRef(null);
	const pumpsRef = useRef(0);
	const wonRef = useRef(false);
	const hookedRef = useRef(0);
	const waveRef = useRef({
		a: .6,
		phase: 0,
		swirl: 0,
		jetGlow: [0, 0]
	});
	const holdTimerRef = useRef([null, null]);
	const lostFlashTimerRef = useRef(null);
	const tiltResetTimerRef = useRef(null);
	const onWinRef = useRef(onWin);
	const onScoreChangeRef = useRef(onScoreChange);
	onWinRef.current = onWin;
	onScoreChangeRef.current = onScoreChange;
	useEffect(() => {
		modeRef.current = mode;
	}, [mode]);
	useEffect(() => {
		paletteRef.current = palette;
	}, [palette]);
	useEffect(() => {
		ringCountRef.current = ringCount;
	}, [ringCount]);
	useEffect(() => {
		soundOnRef.current = soundOn;
	}, [soundOn]);
	useEffect(() => {
		rotationRef.current = rotation;
	}, [rotation]);
	useEffect(() => {
		nudgeTiltRef.current = nudgeTilt;
	}, [nudgeTilt]);
	useEffect(() => {
		if (typeof document === "undefined") return;
		const check = () => {
			const dark = document.documentElement.classList.contains("dark");
			setIsDark(dark);
			isDarkRef.current = dark;
		};
		check();
		const obs = new MutationObserver(check);
		obs.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"]
		});
		return () => obs.disconnect();
	}, []);
	const getAudio = () => {
		if (!audioRef.current) audioRef.current = createAudio();
		return audioRef.current;
	};
	const nudgeShellTilt = useCallback((deg) => {
		setNudgeTilt(deg);
		nudgeTiltRef.current = deg;
		if (tiltResetTimerRef.current) window.clearTimeout(tiltResetTimerRef.current);
		tiltResetTimerRef.current = window.setTimeout(() => {
			setNudgeTilt(0);
			nudgeTiltRef.current = 0;
		}, 140);
	}, []);
	const triggerLostFlash = useCallback(() => {
		setLostOneFlash(true);
		if (lostFlashTimerRef.current) window.clearTimeout(lostFlashTimerRef.current);
		lostFlashTimerRef.current = window.setTimeout(() => setLostOneFlash(false), 520);
	}, []);
	const resetGame = useCallback((nextCount) => {
		const targetCount = nextCount ?? ringCountRef.current;
		const pal = PALETTES[paletteRef.current];
		ringsRef.current = createInitialRings(targetCount, pal.rings.length);
		bubblesRef.current = [];
		pumpsRef.current = 0;
		hookedRef.current = 0;
		wonRef.current = false;
		waveRef.current = {
			a: 1.4,
			phase: 0,
			swirl: 0,
			jetGlow: [0, 0]
		};
		setPumps(0);
		setHookedCount(0);
		setWon(false);
		setLostOneFlash(false);
		onScoreChangeRef.current?.(0, targetCount);
	}, []);
	useEffect(() => {
		resetGame(ringCount);
	}, [ringCount, resetGame]);
	useEffect(() => {
		const len = PALETTES[palette].rings.length;
		ringsRef.current.forEach((r, i) => {
			r.colorIdx = i % len;
		});
	}, [palette]);
	const resetRotation = useCallback(() => {
		setRotation(0);
		rotationRef.current = 0;
		waveRef.current.a = Math.min(8, waveRef.current.a + 1.8);
		if (soundOnRef.current) getAudio().snap();
	}, []);
	// Grabbable 360° handle drag handlers
	const onHandlePointerDown = useCallback((e) => {
		e.preventDefault();
		e.stopPropagation();
		const el = shellRef.current;
		if (!el) return;
		const rect = el.getBoundingClientRect();
		const cx = rect.left + rect.width / 2;
		const cy = rect.top + rect.height / 2;
		const pointerAngle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
		dragStartRef.current = {
			pointerAngle,
			startRot: rotationRef.current,
			cx,
			cy
		};
		setIsRotating(true);
		e.currentTarget.setPointerCapture(e.pointerId);
	}, []);
	const onHandlePointerMove = useCallback((e) => {
		const drag = dragStartRef.current;
		if (!drag) return;
		const currentAngle = Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) * (180 / Math.PI);
		let delta = currentAngle - drag.pointerAngle;
		if (delta > 180) delta -= 360;
		if (delta < -180) delta += 360;
		let next = drag.startRot + delta;
		const norm = normalizeDeg(next);
		if (e.shiftKey) {
			const snapped = Math.round(next / 45) * 45;
			if (Math.abs(snapped - next) < 12) next = snapped;
		} else if (Math.abs(norm) < 3) {
			next = Math.round(next / 360) * 360;
		}
		const stepDelta = next - rotationRef.current;
		if (Math.abs(stepDelta) > .2) {
			waveRef.current.a = Math.min(8.5, waveRef.current.a + Math.abs(stepDelta) * .08);
			waveRef.current.swirl += Math.max(-90, Math.min(90, stepDelta * 3));
		}
		if (Math.abs(normalizeDeg(rotationRef.current)) >= 3 && Math.abs(normalizeDeg(next)) < 3) {
			if (soundOnRef.current) getAudio().snap();
		}
		rotationRef.current = next;
		setRotation(next);
	}, []);
	const onHandlePointerUp = useCallback(() => {
		dragStartRef.current = null;
		setIsRotating(false);
	}, []);
	const firePump = useCallback((side) => {
		const cfg = MODE_CONFIG[modeRef.current];
		const nozzleX = side === 0 ? 44 : TANK_W - 44;
		const nozzleY = PLINTH_Y - 2;
		const dirX = side === 0 ? .24 : -.24;
		const dirY = -.97;
		pumpsRef.current += 1;
		setPumps(pumpsRef.current);
		if (soundOnRef.current) {
			getAudio().pump(side);
		}
		nudgeShellTilt(side === 0 ? 1.5 : -1.5);
		const w = waveRef.current;
		w.a = Math.min(7.5, w.a + 2.4);
		w.swirl += (side === 0 ? 1 : -1) * 46 * cfg.swirlFactor;
		w.jetGlow[side] = 1;
		for (let i = 0; i < 11; i++) {
			const spread = (Math.random() - .5) * .72;
			const speed = 135 + Math.random() * 145;
			bubblesRef.current.push({
				x: nozzleX + (Math.random() - .5) * 14,
				y: nozzleY - Math.random() * 8,
				vx: (dirX + spread * .65) * speed * .65,
				vy: (dirY + (Math.random() - .5) * .16) * speed,
				r: 1.5 + Math.random() * 3.1,
				life: 0,
				maxLife: .55 + Math.random() * .65
			});
		}
		const rings = ringsRef.current;
		for (const r of rings) {
			const dx = r.x - nozzleX;
			const dy = r.y - nozzleY;
			const dist = Math.hypot(dx, dy);
			if (r.hookedPeg !== null) {
				// Hooked rings NEVER teleport off the rod!
				// A strong jet on the same side only nudges the TOP ring *upward along the peg shaft*.
				// It only unhooks if it physically slides past the tip (PEG_TIP_Y).
				const onSamePeg = rings.filter((o) => o.hookedPeg === r.hookedPeg);
				const topStack = Math.max(...onSamePeg.map((o) => o.stackIndex));
				if (r.stackIndex === topStack && r.hookedPeg === side) {
					const proximity = Math.max(.2, 1 - dist / 200);
					r.vy -= cfg.jetPower * cfg.pegLift * proximity * .24;
				}
				continue;
			}
			const coneOffset = Math.abs(dx - dirX * Math.abs(dy) * .65);
			const coneWidth = 58 + Math.max(0, -dy) * .36;
			const lateralFactor = Math.max(0, 1 - coneOffset / coneWidth);
			const distFactor = Math.max(.14, 1 - dist / 260);
			const power = cfg.jetPower * (.28 + lateralFactor * .92) * distFactor;
			r.vx += (dirX * .72 + dx / Math.max(24, dist) * .35 + (Math.random() - .5) * .42) * power * .48;
			r.vy -= power * .74;
			r.vTilt += (Math.random() - .5) * 4.2 * (.3 + lateralFactor);
			r.vYaw += ((side === 0 ? 1 : -1) * .9 + (Math.random() - .5) * 2.2) * (.3 + lateralFactor);
		}
	}, [nudgeShellTilt]);
	const fireShake = useCallback(() => {
		const cfg = MODE_CONFIG[modeRef.current];
		if (soundOnRef.current) getAudio().shake();
		nudgeShellTilt(Math.random() > .5 ? 5.2 : -5.2);
		waveRef.current.a = Math.min(9.5, waveRef.current.a + 4.8);
		waveRef.current.swirl += (Math.random() - .5) * 140;
		const rings = ringsRef.current;
		const dir = Math.random() > .5 ? 1 : -1;
		for (const r of rings) {
			if (r.hookedPeg !== null) {
				// Shaking pushes the top ring upward along the rod physically — never teleports it off!
				const onSamePeg = rings.filter((o) => o.hookedPeg === r.hookedPeg);
				const topStack = Math.max(...onSamePeg.map((o) => o.stackIndex));
				if (r.stackIndex === topStack) {
					r.vy -= 95 + cfg.pegLift * 110;
				}
				continue;
			}
			r.vx += dir * (80 + Math.random() * 75);
			r.vy -= 110 + Math.random() * 90;
			r.vTilt += (Math.random() - .5) * 6;
			r.vYaw += (Math.random() - .5) * 5;
		}
	}, [nudgeShellTilt]);
	const startPress = useCallback((side) => {
		if (side === 0) setLeftPressed(true);
		else setRightPressed(true);
		firePump(side);
		if (holdTimerRef.current[side]) window.clearInterval(holdTimerRef.current[side]);
		holdTimerRef.current[side] = window.setInterval(() => {
			firePump(side);
		}, 175);
	}, [firePump]);
	const endPress = useCallback((side) => {
		if (side === 0) setLeftPressed(false);
		else setRightPressed(false);
		if (holdTimerRef.current[side]) {
			window.clearInterval(holdTimerRef.current[side]);
			holdTimerRef.current[side] = null;
		}
	}, []);
	useEffect(() => {
		const onKeyDown = (e) => {
			if (e.repeat) return;
			const tag = e.target?.tagName;
			if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
			if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") {
				e.preventDefault();
				startPress(0);
			} else if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") {
				e.preventDefault();
				startPress(1);
			} else if (e.key === " ") {
				e.preventDefault();
				fireShake();
			} else if (e.key === "r" || e.key === "R") {
				resetGame();
			} else if (e.key === "0") {
				resetRotation();
			}
		};
		const onKeyUp = (e) => {
			if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") {
				endPress(0);
			} else if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") {
				endPress(1);
			}
		};
		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("keyup", onKeyUp);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("keyup", onKeyUp);
			if (holdTimerRef.current[0]) window.clearInterval(holdTimerRef.current[0]);
			if (holdTimerRef.current[1]) window.clearInterval(holdTimerRef.current[1]);
			if (lostFlashTimerRef.current) window.clearTimeout(lostFlashTimerRef.current);
			if (tiltResetTimerRef.current) window.clearTimeout(tiltResetTimerRef.current);
		};
	}, [
		startPress,
		endPress,
		fireShake,
		resetGame,
		resetRotation
	]);
	// Main physics + canvas render loop with true 360° gravity & rod-constrained sliding
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = TANK_W * dpr;
		canvas.height = TANK_H * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		let rafId = 0;
		let lastTime = performance.now();
		const step = (now) => {
			const dt = Math.min(.032, Math.max(.004, (now - lastTime) / 1e3));
			lastTime = now;
			const cfg = MODE_CONFIG[modeRef.current];
			const pal = PALETTES[paletteRef.current];
			const dark = isDarkRef.current;
			const w = waveRef.current;
			const rings = ringsRef.current;
			const bubbles = bubblesRef.current;
			// Effective rotation angle (degrees -> radians)
			const angleDeg = rotationRef.current + nudgeTiltRef.current;
			const rad = angleDeg * Math.PI / 180;
			// Screen-down (0, +1) transformed into tank-local coordinates
			const gDirX = Math.sin(rad);
			const gDirY = Math.cos(rad);
			const gx = cfg.gravity * gDirX;
			const gy = cfg.gravity * gDirY;
			// Gentle water slosh proportional to angular velocity
			const angVel = (angleDeg - lastAngleRef.current) / Math.max(.008, dt);
			lastAngleRef.current = angleDeg;
			if (Math.abs(angVel) > 2) {
				w.swirl += Math.max(-16, Math.min(16, angVel * .032));
			}
			w.phase += dt * 4.2;
			w.a = Math.max(.45, w.a * Math.pow(.42, dt));
			w.swirl *= Math.pow(.28, dt);
			w.jetGlow[0] = Math.max(0, w.jetGlow[0] - dt * 4.2);
			w.jetGlow[1] = Math.max(0, w.jetGlow[1] - dt * 4.2);
			// Update bubbles — always float toward world-UP (-gDirX, -gDirY)
			for (let i = bubbles.length - 1; i >= 0; i--) {
				const b = bubbles[i];
				b.life += dt;
				b.vx -= gDirX * 150 * dt;
				b.vy -= gDirY * 150 * dt;
				const wig = Math.sin(b.life * 14 + i) * 20 * dt;
				b.vx += gDirY * wig;
				b.vy -= gDirX * wig;
				b.vx *= .96;
				b.vy *= .96;
				b.x += b.vx * dt;
				b.y += b.vy * dt;
				if (b.x < 6) {
					b.x = 6;
					b.vx = Math.abs(b.vx) * .4;
				} else if (b.x > TANK_W - 6) {
					b.x = TANK_W - 6;
					b.vx = -Math.abs(b.vx) * .4;
				}
				if (b.y < 6) {
					b.y = 6;
					b.vy = Math.abs(b.vy) * .4;
				} else if (b.y > PLINTH_Y - 4) {
					b.y = PLINTH_Y - 4;
					b.vy = -Math.abs(b.vy) * .4;
				}
				const depthFromSurface = (b.x - TANK_CX) * gDirX + (b.y - TANK_CY) * gDirY + WATER_SURFACE_OFFSET;
				if (depthFromSurface <= 2 || b.life >= b.maxLife) {
					bubbles.splice(i, 1);
				}
			}
			// Compute strict physical ordering along each peg (bottom-most = stackIndex 0)
			for (const pegIdx of [0, 1]) {
				const stacked = rings.filter((r) => r.hookedPeg === pegIdx).sort((a, b) => b.y - a.y);
				stacked.forEach((r, idx) => {
					r.stackIndex = idx;
				});
			}
			let slippedOff = false;
			for (const r of rings) {
				if (r.pegEscapeCooldown > 0) r.pegEscapeCooldown = Math.max(0, r.pegEscapeCooldown - dt);
				if (r.hookedPeg !== null) {
					const targetX = PEG_X[r.hookedPeg];
					const baseStackY = PLINTH_Y - 5 - r.stackIndex * RING_STACK_H;
					// Strictly locked horizontally onto the rod — subtle tilt wobble only
					r.x += (targetX - r.x) * Math.min(1, dt * 22);
					r.vx = 0;
					// Slide smoothly along the peg shaft under the component of gravity along the rod (gy)
					// Sideways drag friction from pressing against the rod when tilted horizontally
					const sidePressure = Math.abs(gDirX);
					const rodDrag = Math.pow(.955 - sidePressure * .045, dt * 60);
					r.vy += gy * 1.1 * dt;
					r.vy *= rodDrag;
					r.y += r.vy * dt;
					// Keep lower rings blocked by plinth / ring underneath
					if (r.y >= baseStackY) {
						r.y = baseStackY;
						if (Math.abs(r.vy) > 45 && soundOnRef.current) {
							getAudio().clink(Math.min(1, Math.abs(r.vy) / 220));
						}
						r.vy = 0;
					}
					// When tilted upside-down (gy < 0), ring slides all the way up and ONLY exits at the very top tip!
					if (r.y < PEG_TIP_Y - 2) {
						r.hookedPeg = null;
						r.pegEscapeCooldown = .5;
						r.vx = gx * .22 + (Math.random() - .5) * 24;
						r.vy = Math.min(-35, r.vy);
						r.vYaw = (Math.random() - .5) * 3.2;
						r.vTilt = (Math.random() - .5) * 2.8;
						slippedOff = true;
					}
					// Slight realistic tilt leaning toward the side gravity is pulling
					const leanAngle = Math.max(-.22, Math.min(.22, gDirX * .18));
					r.tilt += (.08 - r.tilt) * Math.min(1, dt * 12);
					r.yaw += (leanAngle - r.yaw) * Math.min(1, dt * 12);
					continue;
				}
				const prevY = r.y;
				// Full 2D rotated gravity — sideways tilt makes free rings slide cleanly down to the side wall!
				r.vx += gx * dt;
				r.vy += gy * dt;
				// Tangential water swirl centered on tank
				const rx = r.x - TANK_CX;
				const ry = r.y - TANK_CY;
				const rLen = Math.max(24, Math.hypot(rx, ry));
				r.vx += -ry / rLen * w.swirl * .72 * dt;
				r.vy += rx / rLen * w.swirl * .42 * dt;
				// Subtle sideways water flutter perpendicular to gravity
				const flutter = Math.sin(r.tilt) * 18 * dt;
				r.vx += gDirY * flutter;
				r.vy -= gDirX * flutter;
				// Water drag (frame-rate independent)
				const dragStep = Math.pow(cfg.drag, dt * 60);
				r.vx *= dragStep;
				r.vy *= dragStep;
				r.vTilt *= Math.pow(.92, dt * 60);
				r.vYaw *= Math.pow(.91, dt * 60);
				const speed = Math.hypot(r.vx, r.vy);
				if (speed > 340) {
					r.vx = r.vx / speed * 340;
					r.vy = r.vy / speed * 340;
				}
				r.x += r.vx * dt;
				r.y += r.vy * dt;
				r.tilt += r.vTilt * dt;
				r.yaw += r.vYaw * dt;
				// Gently settle perpendicular to world gravity when falling calmly
				r.vTilt += -Math.sin(r.tilt) * 1.4 * dt;
				r.vYaw += -Math.sin(r.yaw) * 1.6 * dt;
				// Tank wall collisions with realistic wall-sliding friction
				const minX = RING_RADIUS + 5;
				const maxX = TANK_W - RING_RADIUS - 5;
				const minY = 12;
				const maxY = PLINTH_Y - 5;
				if (r.x < minX) {
					r.x = minX;
					if (Math.abs(r.vx) > 55 && soundOnRef.current) getAudio().clink(Math.abs(r.vx) / 280);
					r.vx = Math.abs(r.vx) * .28;
					// Slide along side wall smoothly under gy
					r.vy *= .94;
					r.yaw *= .92;
				} else if (r.x > maxX) {
					r.x = maxX;
					if (Math.abs(r.vx) > 55 && soundOnRef.current) getAudio().clink(Math.abs(r.vx) / 280);
					r.vx = -Math.abs(r.vx) * .28;
					r.vy *= .94;
					r.yaw *= .92;
				}
				if (r.y < minY) {
					r.y = minY;
					if (Math.abs(r.vy) > 60 && soundOnRef.current) getAudio().clink(Math.abs(r.vy) / 260);
					r.vy = Math.abs(r.vy) * .22;
					r.vx *= .9;
				} else if (r.y > maxY) {
					r.y = maxY;
					if (Math.abs(r.vy) > 65 && soundOnRef.current) getAudio().clink(Math.abs(r.vy) / 260);
					r.vy = -Math.abs(r.vy) * .16;
					r.vx *= .88;
					r.yaw *= .86;
					r.tilt *= .86;
				}
				// Peg tip capture & solid shaft deflection
				for (const pegIdx of [0, 1]) {
					const px = PEG_X[pegIdx];
					const dx = r.x - px;
					const absDx = Math.abs(dx);
					if (r.pegEscapeCooldown <= 0 && r.vy > -8 && prevY <= PEG_TIP_Y + 4 && r.y >= PEG_TIP_Y - 2) {
						const flatEnough = Math.abs(Math.cos(r.yaw)) > .68;
						if (absDx <= cfg.catchWindow && flatEnough) {
							r.hookedPeg = pegIdx;
							const alreadyOn = rings.filter((o) => o.hookedPeg === pegIdx && o.id !== r.id).length;
							r.stackIndex = alreadyOn;
							r.x = px + dx * .2;
							r.vx = 0;
							r.vy = Math.max(35, r.vy * .45);
							break;
						} else if (absDx <= RING_RADIUS + cfg.pegHalfW + 3) {
							const pushDir = dx === 0 ? Math.random() > .5 ? 1 : -1 : Math.sign(dx);
							r.vx = pushDir * (48 + Math.random() * 44);
							r.vy = -Math.max(36, Math.abs(r.vy) * .32);
							r.vYaw += pushDir * 3.1;
							r.vTilt += pushDir * 2.4;
							if (soundOnRef.current) getAudio().clink(.65);
						}
					}
					if (r.y > PEG_TIP_Y + 4 && absDx < cfg.pegHalfW + RING_RADIUS * .52) {
						const pushDir = dx === 0 ? Math.random() > .5 ? 1 : -1 : Math.sign(dx);
						r.x = px + pushDir * (cfg.pegHalfW + RING_RADIUS * .52);
						r.vx = pushDir * Math.max(18, Math.abs(r.vx) * .35);
					}
				}
			}
			// Prevent stacked hooked rings from passing through each other when sliding upward/downward
			for (const pegIdx of [0, 1]) {
				const stacked = rings.filter((r) => r.hookedPeg === pegIdx).sort((a, b) => b.y - a.y);
				for (let i = 1; i < stacked.length; i++) {
					const lower = stacked[i - 1];
					const upper = stacked[i];
					if (upper.y > lower.y - RING_STACK_H) {
						upper.y = lower.y - RING_STACK_H;
						if (upper.vy > lower.vy) upper.vy = lower.vy;
					}
				}
			}
			if (slippedOff) {
				if (soundOnRef.current) getAudio().unhook();
				triggerLostFlash();
			}
			// Free-ring to free-ring separation
			for (let i = 0; i < rings.length; i++) {
				const a = rings[i];
				if (a.hookedPeg !== null) continue;
				for (let j = i + 1; j < rings.length; j++) {
					const b = rings[j];
					if (b.hookedPeg !== null) continue;
					const dx = b.x - a.x;
					const dy = b.y - a.y;
					const dist = Math.hypot(dx, dy);
					const minDist = 17.5;
					if (dist > .01 && dist < minDist) {
						const nx = dx / dist;
						const ny = dy / dist;
						const overlap = (minDist - dist) * .5;
						a.x -= nx * overlap;
						a.y -= ny * overlap;
						b.x += nx * overlap;
						b.y += ny * overlap;
						const push = 16;
						a.vx -= nx * push * dt * 12;
						a.vy -= ny * push * dt * 12;
						b.vx += nx * push * dt * 12;
						b.vy += ny * push * dt * 12;
					}
				}
			}
			// Update score & win state
			const nowHooked = rings.reduce((acc, r) => acc + (r.hookedPeg !== null ? 1 : 0), 0);
			if (nowHooked !== hookedRef.current) {
				const increased = nowHooked > hookedRef.current;
				hookedRef.current = nowHooked;
				setHookedCount(nowHooked);
				onScoreChangeRef.current?.(nowHooked, ringCountRef.current);
				if (increased && soundOnRef.current) {
					if (nowHooked === ringCountRef.current) getAudio().win();
					else getAudio().hook(nowHooked, ringCountRef.current);
				}
				if (nowHooked === ringCountRef.current && !wonRef.current) {
					wonRef.current = true;
					setWon(true);
					onWinRef.current?.(pumpsRef.current);
				} else if (nowHooked < ringCountRef.current && wonRef.current) {
					wonRef.current = false;
					setWon(false);
				}
			}
			// --- RENDER ---
			ctx.clearRect(0, 0, TANK_W, TANK_H);
			// 1. Air-backed glass tank background
			const bgGrad = ctx.createLinearGradient(0, 0, 0, TANK_H);
			if (dark) {
				bgGrad.addColorStop(0, "#0f1319");
				bgGrad.addColorStop(1, "#090d12");
			} else {
				bgGrad.addColorStop(0, "#f8fafc");
				bgGrad.addColorStop(1, "#edf2f7");
			}
			ctx.fillStyle = bgGrad;
			ctx.fillRect(0, 0, TANK_W, TANK_H);
			// 2. World-level rotating water volume
			ctx.save();
			ctx.translate(TANK_CX, TANK_CY);
			ctx.rotate(-rad);
			ctx.beginPath();
			const span = 260;
			ctx.moveTo(-span, span);
			ctx.lineTo(-span, -WATER_SURFACE_OFFSET);
			for (let sx = -span; sx <= span; sx += 10) {
				const yOff = Math.sin(sx * .035 + w.phase) * w.a + Math.cos(sx * .02 - w.phase * .7) * (w.a * .4);
				ctx.lineTo(sx, -WATER_SURFACE_OFFSET + yOff);
			}
			ctx.lineTo(span, span);
			ctx.closePath();
			const waterGrad = ctx.createLinearGradient(0, -WATER_SURFACE_OFFSET, 0, span * .7);
			if (paletteRef.current === "aqua") {
				waterGrad.addColorStop(0, dark ? "rgba(14,165,233,0.15)" : "rgba(14,165,233,0.12)");
				waterGrad.addColorStop(1, dark ? "rgba(2,132,199,0.24)" : "rgba(2,132,199,0.20)");
			} else {
				waterGrad.addColorStop(0, dark ? "rgba(148,163,184,0.08)" : "rgba(148,163,184,0.11)");
				waterGrad.addColorStop(1, dark ? "rgba(71,85,105,0.15)" : "rgba(148,163,184,0.20)");
			}
			ctx.fillStyle = waterGrad;
			ctx.fill();
			// Crisp world-horizontal meniscus line
			ctx.beginPath();
			for (let sx = -span; sx <= span; sx += 10) {
				const yOff = Math.sin(sx * .035 + w.phase) * w.a + Math.cos(sx * .02 - w.phase * .7) * (w.a * .4);
				if (sx === -span) ctx.moveTo(sx, -WATER_SURFACE_OFFSET + yOff);
				else ctx.lineTo(sx, -WATER_SURFACE_OFFSET + yOff);
			}
			ctx.strokeStyle = dark ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.92)";
			ctx.lineWidth = 1.6;
			ctx.stroke();
			ctx.restore();
			// 3. Soft jet glow cones
			for (const side of [0, 1]) {
				const glow = w.jetGlow[side];
				if (glow <= .01) continue;
				const nx = side === 0 ? 44 : TANK_W - 44;
				const dirX = side === 0 ? .24 : -.24;
				const jGrad = ctx.createLinearGradient(nx, PLINTH_Y, nx + dirX * 150, PLINTH_Y - 170);
				jGrad.addColorStop(0, dark ? `rgba(255,255,255,${glow * .22})` : `rgba(255,255,255,${glow * .78})`);
				jGrad.addColorStop(1, "rgba(255,255,255,0)");
				ctx.save();
				ctx.beginPath();
				ctx.moveTo(nx - 7, PLINTH_Y);
				ctx.lineTo(nx + dirX * 150 - 34, PLINTH_Y - 175);
				ctx.lineTo(nx + dirX * 150 + 34, PLINTH_Y - 175);
				ctx.lineTo(nx + 7, PLINTH_Y);
				ctx.closePath();
				ctx.fillStyle = jGrad;
				ctx.fill();
				ctx.restore();
			}
			// 4. Minimal sculpted bottom plinth & nozzle ports
			ctx.fillStyle = dark ? "#1f242c" : "#d8dee7";
			ctx.fillRect(0, PLINTH_Y, TANK_W, TANK_H - PLINTH_Y);
			ctx.fillStyle = dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.8)";
			ctx.fillRect(0, PLINTH_Y, TANK_W, 1.5);
			for (const side of [0, 1]) {
				const nx = side === 0 ? 44 : TANK_W - 44;
				ctx.fillStyle = dark ? "#0b0e13" : "#94a3b8";
				ctx.beginPath();
				ctx.roundRect(nx - 10, PLINTH_Y - 1, 20, 4.5, 2);
				ctx.fill();
			}
			// 5. Back halves of rings
			for (const r of rings) {
				drawRingHalf(ctx, r, pal.rings[r.colorIdx % pal.rings.length], "back", dark);
			}
			// 6. Precision metallic pegs
			for (const px of PEG_X) {
				const hw = cfg.pegHalfW;
				const pegGrad = ctx.createLinearGradient(px - hw, 0, px + hw, 0);
				if (dark) {
					pegGrad.addColorStop(0, "#3f3f46");
					pegGrad.addColorStop(.38, "#e4e4e7");
					pegGrad.addColorStop(1, "#52525b");
				} else {
					pegGrad.addColorStop(0, "#64748b");
					pegGrad.addColorStop(.35, "#f8fafc");
					pegGrad.addColorStop(1, "#475569");
				}
				ctx.fillStyle = pegGrad;
				ctx.beginPath();
				ctx.roundRect(px - hw, PEG_TIP_Y, hw * 2, PEG_HEIGHT + 4, [
					hw,
					hw,
					0,
					0
				]);
				ctx.fill();
				// Base collar
				ctx.fillStyle = dark ? "#27272a" : "#94a3b8";
				ctx.beginPath();
				ctx.roundRect(px - hw - 5, PLINTH_Y - 4, (hw + 5) * 2, 6, 3);
				ctx.fill();
			}
			// 7. Front halves of rings
			for (const r of rings) {
				drawRingHalf(ctx, r, pal.rings[r.colorIdx % pal.rings.length], "front", dark);
			}
			// 8. Bubbles
			for (const b of bubbles) {
				const alpha = (1 - b.life / b.maxLife) * (dark ? .48 : .78);
				ctx.beginPath();
				ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
				ctx.fillStyle = `rgba(255,255,255,${alpha * .35})`;
				ctx.fill();
				ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
				ctx.lineWidth = 1;
				ctx.stroke();
			}
			// 9. Crisp diagonal glass sheen
			const glassGrad = ctx.createLinearGradient(0, 0, TANK_W * .65, TANK_H * .75);
			glassGrad.addColorStop(0, dark ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.48)");
			glassGrad.addColorStop(.32, "rgba(255,255,255,0)");
			glassGrad.addColorStop(1, "rgba(255,255,255,0)");
			ctx.fillStyle = glassGrad;
			ctx.fillRect(0, 0, TANK_W, TANK_H);
			rafId = requestAnimationFrame(step);
		};
		rafId = requestAnimationFrame(step);
		return () => cancelAnimationFrame(rafId);
	}, [triggerLostFlash]);
	const displayDeg = Math.round(normalizeDeg(rotation));
	const isTilted = Math.abs(displayDeg) >= 2;
	return <div className={cn("flex flex-col items-center gap-4 select-none", className)}>
      {/* Rotating handheld console wrapper */}
      <motion.div ref={shellRef} animate={{ rotate: rotation + nudgeTilt }} transition={isRotating ? { duration: 0 } : {
		type: "spring",
		stiffness: 320,
		damping: 26,
		mass: .9
	}} className="relative flex flex-col items-center will-change-transform">
        {/* Integrated top grabbable 360° handle */}
        <div className="relative z-10 -mb-2 flex items-center justify-center">
          <button type="button" onPointerDown={onHandlePointerDown} onPointerMove={onHandlePointerMove} onPointerUp={onHandlePointerUp} onPointerCancel={onHandlePointerUp} onDoubleClick={resetRotation} title="Drag to rotate 360° (Double-click to level)" aria-label="Rotate console 360 degrees" className={cn("group flex h-8 items-center gap-1.5 rounded-t-2xl rounded-b-md border border-b-0 px-5 shadow-[0_-4px_12px_-6px_rgba(0,0,0,0.12)] transition-colors touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70", isRotating ? "cursor-grabbing border-zinc-400 bg-zinc-200 text-zinc-900 dark:border-white/25 dark:bg-zinc-700 dark:text-white" : "cursor-grab border-zinc-200/90 bg-zinc-100 text-zinc-400 hover:bg-zinc-200/80 hover:text-zinc-700 dark:border-white/10 dark:bg-zinc-800/95 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200")}>
            <GripHorizontal className="h-3.5 w-3.5" />
            {(isRotating || isTilted) && <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold tabular-nums text-zinc-700 dark:text-zinc-200">
                <Compass className="h-2.5 w-2.5 opacity-70" />
                {displayDeg}°
              </span>}
          </button>
        </div>

        {/* Sculpted minimal handheld console body */}
        <div className={cn("relative flex flex-col rounded-[32px] border border-zinc-200/90 bg-gradient-to-b from-white via-zinc-50 to-zinc-100 p-3.5 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.24),0_6px_0_0_rgba(212,212,216,0.55),inset_0_1.5px_0_rgba(255,255,255,1)] dark:border-white/12 dark:from-zinc-800 dark:via-zinc-900 dark:to-zinc-950 dark:shadow-[0_30px_68px_-20px_rgba(0,0,0,0.85),0_6px_0_0_rgba(9,9,11,0.9),inset_0_1px_0_rgba(255,255,255,0.12)]", compact ? "w-[292px]" : "w-[340px]")}>
          {/* Subtle corner micro-screw accents */}
          <span className="pointer-events-none absolute top-3 left-3 h-1.5 w-1.5 rounded-full bg-zinc-300/70 shadow-inner dark:bg-zinc-700/80" />
          <span className="pointer-events-none absolute top-3 right-3 h-1.5 w-1.5 rounded-full bg-zinc-300/70 shadow-inner dark:bg-zinc-700/80" />

          {/* Top status readout bar with icons */}
          <div className="mb-2.5 flex items-center justify-between px-2">
            <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
              <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold transition-colors", won ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : lostOneFlash ? "bg-rose-500/15 text-rose-600 dark:text-rose-400" : "bg-zinc-200/80 text-zinc-800 dark:bg-white/10 dark:text-zinc-100")}>
                <Circle className="h-2.5 w-2.5 stroke-[2.6]" />
                {hookedCount}/{ringCount}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                <Droplets className="h-3 w-3 opacity-75" />
                {pumps}
              </span>
            </div>

            <div className="flex items-center gap-0.5">
              <button type="button" onClick={fireShake} title="Shake (Space)" aria-label="Shake" className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-200/75 hover:text-zinc-900 active:scale-95 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70">
                <Vibrate className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => setSoundOn((s) => !s)} title={soundOn ? "Mute" : "Sound"} aria-label={soundOn ? "Mute" : "Sound"} className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-200/75 hover:text-zinc-900 active:scale-95 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70">
                {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>
              <button type="button" onClick={() => resetGame()} title="Reset (R)" aria-label="Reset" className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-200/75 hover:text-zinc-900 active:scale-95 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Recessed double-bezel glass water tank */}
          <div className="relative rounded-[22px] bg-zinc-200/60 p-1 shadow-[inset_0_2px_6px_rgba(15,23,42,0.12)] dark:bg-black/40 dark:shadow-[inset_0_2px_8px_rgba(0,0,0,0.7)]">
            <div className="relative overflow-hidden rounded-[18px] border border-zinc-300/70 dark:border-white/10">
              <canvas ref={canvasRef} className="block h-auto w-full touch-none" style={{ aspectRatio: `${TANK_W} / ${TANK_H}` }} />
              {won && <motion.div initial={{
		opacity: 0,
		scale: .92
	}} animate={{
		opacity: 1,
		scale: 1
	}} className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/90 px-3 py-1 font-mono text-[11px] font-semibold tracking-wide text-white shadow-sm backdrop-blur-sm">
                    <Droplets className="h-3 w-3" />
                    {pumps}
                  </span>
                </motion.div>}
            </div>
          </div>

          {/* Recessed dual tactile pump buttons with icons */}
          <div className="mt-3.5 grid grid-cols-2 gap-3 px-0.5 pb-1">
            <button type="button" onPointerDown={(e) => {
		e.currentTarget.setPointerCapture(e.pointerId);
		startPress(0);
	}} onPointerUp={() => endPress(0)} onPointerCancel={() => endPress(0)} onPointerLeave={() => {
		if (leftPressed) endPress(0);
	}} aria-label="Left pump" className={cn("group relative flex h-12 items-center justify-center rounded-2xl border transition-all duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70", leftPressed ? "translate-y-[2.5px] border-zinc-400/60 bg-zinc-200 shadow-[inset_0_2px_6px_rgba(0,0,0,0.18)] dark:border-white/15 dark:bg-zinc-800 dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.7)]" : "border-zinc-200 bg-gradient-to-b from-white to-zinc-50 shadow-[0_4px_0_0_rgba(212,212,216,0.95),0_8px_16px_-6px_rgba(0,0,0,0.14)] hover:to-zinc-100 dark:border-white/10 dark:from-zinc-700/80 dark:to-zinc-800 dark:shadow-[0_4px_0_0_rgba(9,9,11,0.95),0_8px_18px_-6px_rgba(0,0,0,0.65)] dark:hover:from-zinc-700")}>
              <span className="flex items-center gap-2 text-zinc-500 transition-colors group-hover:text-zinc-800 dark:text-zinc-400 dark:group-hover:text-zinc-100">
                <span className={cn("h-2 w-2 rounded-full transition-colors", leftPressed ? "bg-sky-500 shadow-[0_0_6px_rgba(14,165,233,0.7)]" : "bg-zinc-300 dark:bg-zinc-600")} />
                <Waves className="h-3.5 w-3.5" />
                <ArrowUp className="h-3 w-3 opacity-70" />
              </span>
            </button>

            <button type="button" onPointerDown={(e) => {
		e.currentTarget.setPointerCapture(e.pointerId);
		startPress(1);
	}} onPointerUp={() => endPress(1)} onPointerCancel={() => endPress(1)} onPointerLeave={() => {
		if (rightPressed) endPress(1);
	}} aria-label="Right pump" className={cn("group relative flex h-12 items-center justify-center rounded-2xl border transition-all duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70", rightPressed ? "translate-y-[2.5px] border-zinc-400/60 bg-zinc-200 shadow-[inset_0_2px_6px_rgba(0,0,0,0.18)] dark:border-white/15 dark:bg-zinc-800 dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.7)]" : "border-zinc-200 bg-gradient-to-b from-white to-zinc-50 shadow-[0_4px_0_0_rgba(212,212,216,0.95),0_8px_16px_-6px_rgba(0,0,0,0.14)] hover:to-zinc-100 dark:border-white/10 dark:from-zinc-700/80 dark:to-zinc-800 dark:shadow-[0_4px_0_0_rgba(9,9,11,0.95),0_8px_18px_-6px_rgba(0,0,0,0.65)] dark:hover:from-zinc-700")}>
              <span className="flex items-center gap-2 text-zinc-500 transition-colors group-hover:text-zinc-800 dark:text-zinc-400 dark:group-hover:text-zinc-100">
                <ArrowUp className="h-3 w-3 opacity-70" />
                <Waves className="h-3.5 w-3.5" />
                <span className={cn("h-2 w-2 rounded-full transition-colors", rightPressed ? "bg-sky-500 shadow-[0_0_6px_rgba(14,165,233,0.7)]" : "bg-zinc-300 dark:bg-zinc-600")} />
              </span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Optional compact controls panel with icons */}
      {showSettings && <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <div className="flex items-center rounded-full border border-zinc-200 bg-white/85 p-0.5 text-[11px] backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/85">
            {[
		{
			id: "calm",
			icon: Feather
		},
		{
			id: "classic",
			icon: Droplets
		},
		{
			id: "menace",
			icon: Flame
		}
	].map(({ id: m, icon: Icon }) => <button key={m} type="button" onClick={() => setMode(m)} className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70", mode === m ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white")}>
                <Icon className="h-3 w-3" />
                {MODE_CONFIG[m].label}
              </button>)}
          </div>

          <div className="flex items-center rounded-full border border-zinc-200 bg-white/85 p-0.5 font-mono text-[11px] backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/85">
            {[
		6,
		8,
		10
	].map((c) => <button key={c} type="button" onClick={() => setRingCount(c)} className={cn("rounded-full px-2.5 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70", ringCount === c ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white")}>
                {c}
              </button>)}
          </div>

          <div className="flex items-center gap-1 rounded-full border border-zinc-200 bg-white/85 p-1 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/85">
            {[
		"mono",
		"candy",
		"aqua"
	].map((p) => <button key={p} type="button" onClick={() => setPalette(p)} title={PALETTES[p].label} aria-label={PALETTES[p].label} className={cn("h-5 w-5 rounded-full transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70", palette === p ? "scale-110 ring-2 ring-zinc-900 ring-offset-1 dark:ring-white dark:ring-offset-zinc-900" : "opacity-70 hover:opacity-100")} style={{ background: PALETTES[p].swatch }} />)}
          </div>

          {isTilted && <button type="button" onClick={resetRotation} title="Level (0)" className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white/85 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-white/10 dark:bg-zinc-900/85 dark:text-zinc-200 dark:hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70">
              <Compass className="h-3 w-3" />
              0°
            </button>}
        </div>}
    </div>;
}
export default WaterRingToss;
