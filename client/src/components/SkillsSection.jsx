import { useEffect, useRef } from 'react';
import {
  PenTool,
  Palette,
  Layers,
  Sparkles,
  Film,
  TrendingUp,
  Compass,
  ArrowRight
} from 'lucide-react';
import { gsap } from '../utils/gsapSetup';
import './SkillsSection.css';

const ICON_MAP = { PenTool, Palette, Layers, Sparkles, Film, TrendingUp, Compass };

/* ------------------------------------------------------------------ *
 * Reference-derived constants.
 * The timeline is authored in "reference seconds" (the timing of the
 * reference recording) and scrubbed by scroll while the section is pinned.
 * ------------------------------------------------------------------ */
const GRID_CARD_COUNT = 6; // final 3 x 2 composition
const RIBBON_CARD_COUNT = 9; // cards travelling on the ribbon
const SLICES = 6; // vertical slices per ribbon card (gives the bend)
const CARD_ASPECT = 1.43; // width / height of every card
const RIBBON_CARD_W = 0.2; // ribbon card width, in world units
const RIBBON_GAP = 0.012; // gap between ribbon cards, in world units
const PERSPECTIVE = 0.75; // camera distance, in world units

/*
 * The ribbon travels along a rising helix (fitted to the reference frames).
 * World units are fractions of the stage unit (viewport width on desktop);
 * origin is the stage centre, +y points down, +z points toward the viewer.
 * theta = 0 is the far side of a loop (cards move right), theta = PI is the
 * near side (cards move left, close to the camera); each loop climbs.
 */
const HELIX = {
  cx: -0.03,
  cz: -0.07,
  rx: 0.4,
  rz: 0.45,
  y0: 0.26,
  rise: 0.0875 // upward travel per radian
};

// Ribbon head angle (theta) at reference seconds, solved so that the
// reference's card positions land on the same helix points.
const RIBBON_KEYS = [
  [1.2, -2.365],
  [1.75, -1.351],
  [2.25, 0.245],
  [2.75, 1.79],
  [3.25, 3.386],
  [4.25, 6.303],
  [5.25, 7.303],
  [6.5, 9.027],
  [7.25, 10.825],
  [7.8, 12.777]
];

// Heading line offsets (left edge, in vw) at reference seconds.
const LINE_A_KEYS = [
  [0, -27],
  [1.75, 4],
  [2.25, 15.6],
  [2.75, 26.5],
  [4.25, 63],
  [5.25, 72.6],
  [6.5, 87.9],
  [7.8, 'exit']
];
const LINE_B_KEYS = [
  [0, 98],
  [1.75, 69],
  [2.25, 58],
  [2.75, 47.3],
  [4.25, 12.1],
  [5.25, 4.7],
  [6.5, -11.3],
  [7.8, 'exit']
];

// Final-grid fly-in: each card arrives from its own outer direction.
const GRID_FROM = [
  { x: -0.42, y: -0.62, rotation: -6, rotationX: 25, rotationY: -20 },
  { x: 0.05, y: -0.72, rotation: 3, rotationX: 30, rotationY: 0 },
  { x: 0.36, y: -0.6, rotation: 6, rotationX: 22, rotationY: 20 },
  { x: -0.4, y: 0.62, rotation: 6, rotationX: -25, rotationY: -18 },
  { x: 0.02, y: 0.72, rotation: -3, rotationX: -30, rotationY: 0 },
  { x: 0.4, y: 0.6, rotation: -6, rotationX: -22, rotationY: 20 }
];
const GRID_START = 6.9;
const GRID_STAGGER = 0.5;
const GRID_DURATION = 1.1;
const TIMELINE_HOLD = 0.8;
const SCROLL_LENGTH = 4.6; // pinned scroll distance, in viewport heights

/* ------------------------------ path math ------------------------------ */

function buildPath() {
  const samples = [];
  const from = -16;
  const to = 18;
  const step = 0.01;
  let s = 0;
  let prev = null;

  for (let theta = from; theta <= to; theta += step) {
    const point = {
      u: theta,
      x: HELIX.cx + HELIX.rx * Math.sin(theta),
      y: HELIX.y0 - HELIX.rise * theta,
      z: HELIX.cz - HELIX.rz * Math.cos(theta)
    };
    if (prev) s += Math.hypot(point.x - prev.x, point.y - prev.y, point.z - prev.z);
    point.s = s;
    samples.push(point);
    prev = point;
  }

  const lowerBound = (key, value) => {
    let lo = 0;
    let hi = samples.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (samples[mid][key] < value) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  const sAtU = (u) => {
    const i = Math.min(Math.max(lowerBound('u', u), 1), samples.length - 1);
    const a = samples[i - 1];
    const b = samples[i];
    const f = (u - a.u) / (b.u - a.u || 1);
    return a.s + (b.s - a.s) * Math.min(Math.max(f, 0), 1);
  };

  const pointAtS = (value, out) => {
    const i = Math.min(Math.max(lowerBound('s', value), 1), samples.length - 1);
    const a = samples[i - 1];
    const b = samples[i];
    const f = (value - a.s) / (b.s - a.s || 1);
    out.x = a.x + (b.x - a.x) * f;
    out.y = a.y + (b.y - a.y) * f;
    out.z = a.z + (b.z - a.z) * f;
    return out;
  };

  return { sAtU, pointAtS, length: s };
}

const PATH = buildPath();
const CARD_STEP = RIBBON_CARD_W + RIBBON_GAP;
const SLICE_W = RIBBON_CARD_W / SLICES;

function stageUnit() {
  return Math.max(window.innerWidth, window.innerHeight * 0.7);
}

/* ------------------------------ components ----------------------------- */

// `index` is only passed for the final grid cards, which carry the extra detail.
function SkillFace({ skill, index }) {
  const Icon = ICON_MAP[skill.icon] || Sparkles;
  const detailed = index !== undefined;
  const highlights = detailed ? (skill.highlights || []).slice(0, 2) : [];
  return (
    <div className={`sm-face${skill.imageUrl ? '' : ' sm-face--plain'}`}>
      {skill.imageUrl && <img src={skill.imageUrl} alt="" draggable="false" />}
      <span className="sm-face-shade" aria-hidden="true" />
      <span className="sm-face-category">
        {detailed && (
          <span className="sm-face-index" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
        {skill.category}
      </span>
      <Icon className="sm-face-icon" strokeWidth={1.6} aria-hidden="true" />
      <span className="sm-face-title">
        {skill.title}
        {highlights.length > 0 && (
          <span className="sm-face-tags">
            {highlights.map((item) => (
              <span key={item} className="sm-face-tag">
                {item}
              </span>
            ))}
          </span>
        )}
      </span>
    </div>
  );
}

export default function SkillsSection({ skills = [], loading }) {
  const sectionRef = useRef(null);
  const lineARef = useRef(null);
  const lineBRef = useRef(null);
  const captionRef = useRef(null);
  const sceneRef = useRef(null);
  const gridRef = useRef(null);

  const gridSkills = skills.slice(0, GRID_CARD_COUNT);
  const ribbonSkills = gridSkills.length
    ? Array.from({ length: RIBBON_CARD_COUNT }, (_, k) => gridSkills[k % gridSkills.length])
    : [];

  useEffect(() => {
    const section = sectionRef.current;
    const scene = sceneRef.current;
    if (loading || !gridSkills.length || !section || !scene) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      section.classList.add('is-animated');

      const slices = Array.from(scene.querySelectorAll('.sm-slice'));
      const gridCards = Array.from(gridRef.current.querySelectorAll('.sm-card'));
      const ribbon = { head: PATH.sAtU(RIBBON_KEYS[0][1]) };
      const pos = { x: 0, y: 0, z: 0 };
      const ahead = { x: 0, y: 0, z: 0 };
      const behind = { x: 0, y: 0, z: 0 };
      const flipState = [];
      let unit = stageUnit();

      const layout = () => {
        unit = stageUnit();
        scene.style.perspective = `${PERSPECTIVE * unit}px`;
        scene.style.setProperty('--rb-card-w', `${RIBBON_CARD_W * unit}px`);
        scene.style.setProperty('--rb-card-h', `${(RIBBON_CARD_W / CARD_ASPECT) * unit}px`);
        scene.style.setProperty('--rb-slice-w', `${SLICE_W * unit}px`);
      };

      const renderRibbon = () => {
        const cam = PERSPECTIVE * unit;
        const eps = SLICE_W * 0.5;
        for (let n = 0; n < slices.length; n += 1) {
          const el = slices[n];
          const card = Math.floor(n / SLICES);
          const slice = n % SLICES;
          // Arc-length of this slice's centre; card 0 is the ribbon head.
          const s = ribbon.head - card * CARD_STEP - RIBBON_CARD_W + (slice + 0.5) * SLICE_W;

          if (s < eps || s > PATH.length - eps) {
            el.style.visibility = 'hidden';
            continue;
          }
          el.style.visibility = 'visible';

          PATH.pointAtS(s, pos);
          PATH.pointAtS(s + eps, ahead);
          PATH.pointAtS(s - eps, behind);

          const px = pos.x * unit;
          const py = pos.y * unit;
          const pz = pos.z * unit;

          // Tangent (card x-axis) follows the ribbon direction.
          let tx = ahead.x - behind.x;
          let ty = ahead.y - behind.y;
          let tz = ahead.z - behind.z;
          let len = Math.hypot(tx, ty, tz) || 1;
          tx /= len;
          ty /= len;
          tz /= len;

          // Card y-axis: the helix axis (screen down), made perpendicular to the tangent.
          let dx = -tx * ty;
          let dy = 1 - ty * ty;
          let dz = -tz * ty;
          len = Math.hypot(dx, dy, dz) || 1;
          dx /= len;
          dy /= len;
          dz /= len;

          // Card normal.
          let nx = ty * dz - tz * dy;
          let ny = tz * dx - tx * dz;
          let nz = tx * dy - ty * dx;

          // Keep the face toward the camera and upright: on the near side of a
          // loop the card turns about its vertical axis (it is edge-on there),
          // so content always reads normally, as in the reference.
          const flipped = nx * -px + ny * -py + nz * (cam - pz) < 0;
          if (flipped) {
            tx = -tx;
            ty = -ty;
            tz = -tz;
            nx = -nx;
            ny = -ny;
            nz = -nz;
          }
          if (flipState[n] !== flipped) {
            flipState[n] = flipped;
            el.classList.toggle('is-flipped', flipped);
          }

          el.style.transform = `matrix3d(${tx},${ty},${tz},0,${dx},${dy},${dz},0,${nx},${ny},${nz},0,${px},${py},${pz},1)`;
        }
      };

      layout();
      renderRibbon();

      const vw = (v) => (v * window.innerWidth) / 100;

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${window.innerHeight * SCROLL_LENGTH}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: () => {
            layout();
            renderRibbon();
          }
        }
      });

      // Heading lines travel in opposite directions and cross mid-screen.
      const addLine = (el, keys) => {
        tl.set(el, { x: () => vw(keys[0][1]) }, 0);
        for (let i = 1; i < keys.length; i += 1) {
          const [t, value] = keys[i];
          const prevT = keys[i - 1][0];
          const target =
            value === 'exit'
              ? () =>
                  keys === LINE_A_KEYS
                    ? window.innerWidth + vw(4)
                    : -el.offsetWidth - vw(4)
              : () => vw(value);
          tl.to(el, { x: target, duration: t - prevT }, prevT);
        }
      };
      addLine(lineARef.current, LINE_A_KEYS);
      addLine(lineBRef.current, LINE_B_KEYS);

      // Ribbon: the head angle follows the reference timing.
      const helix = { theta: RIBBON_KEYS[0][1] };
      const syncRibbon = () => {
        ribbon.head = PATH.sAtU(helix.theta);
        renderRibbon();
      };
      for (let i = 1; i < RIBBON_KEYS.length; i += 1) {
        const [t, theta] = RIBBON_KEYS[i];
        const prevT = RIBBON_KEYS[i - 1][0];
        tl.to(helix, { theta, duration: t - prevT, onUpdate: syncRibbon }, prevT);
      }

      // Tall portrait screens can still frame the tail: clear the ribbon once it has passed.
      const ribbonEnd = RIBBON_KEYS[RIBBON_KEYS.length - 1][0];
      tl.to(scene, { autoAlpha: 0, duration: 0.25 }, ribbonEnd - 0.25);

      tl.to(captionRef.current, { autoAlpha: 0, duration: 0.5 }, 6.9);

      // Final grid assembly.
      gridCards.forEach((card, i) => {
        const from = GRID_FROM[i % GRID_FROM.length];
        tl.fromTo(
          card,
          {
            x: () => from.x * window.innerWidth,
            y: () => from.y * window.innerHeight,
            rotation: from.rotation,
            rotationX: from.rotationX,
            rotationY: from.rotationY
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            rotationX: 0,
            rotationY: 0,
            duration: GRID_DURATION,
            ease: 'power2.out'
          },
          GRID_START + i * GRID_STAGGER
        );
      });

      tl.to({}, { duration: TIMELINE_HOLD });

      return () => {
        section.classList.remove('is-animated');
      };
    });

    return () => mm.revert();
  }, [loading, gridSkills.length, skills]);

  return (
    <section id="skills" ref={sectionRef} className="skills-motion" aria-label="Skills">
      <div className="sm-stage">
        <h2 className="sm-heading" aria-label="Skills in motion">
          <span ref={lineARef} className="sm-line sm-line--a" aria-hidden="true">
            SKILLS IN
          </span>
          <span ref={lineBRef} className="sm-line sm-line--b" aria-hidden="true">
            MOTION
          </span>
        </h2>

        <p ref={captionRef} className="sm-caption">
          Exploring ideas through
          <br />
          daily creative practice.
        </p>

        {loading ? (
          <p className="sm-status">Loading skills…</p>
        ) : gridSkills.length === 0 ? (
          <p className="sm-status">No skills added yet. Add skills in Admin Panel.</p>
        ) : (
          <>
            <div ref={sceneRef} className="sm-ribbon-scene" aria-hidden="true">
              {ribbonSkills.map((skill, card) =>
                Array.from({ length: SLICES }, (_, slice) => (
                  <div
                    key={`${card}-${slice}`}
                    className={`sm-slice${slice === 0 ? ' is-first' : ''}${
                      slice === SLICES - 1 ? ' is-last' : ''
                    }`}
                    style={{ '--i': slice, '--j': SLICES - 1 - slice }}
                  >
                    <div className="sm-slice-inner">
                      <SkillFace skill={skill} />
                    </div>
                  </div>
                ))
              )}
            </div>

            <ul ref={gridRef} className="sm-grid">
              {gridSkills.map((skill, index) => (
                <li key={skill._id || skill.title} className="sm-card skill-card">
                  <SkillFace skill={skill} index={index} />
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="sm-note">
          Crafts, tools and disciplines practised daily as part of my creative process.
        </p>
        <a className="sm-link" href="#projects">
          <span>View projects</span>
          <ArrowRight size={12} strokeWidth={1.8} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
