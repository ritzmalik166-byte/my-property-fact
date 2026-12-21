// 'use client';

// import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
// import Split from './MpfSplit';
// import { DEVELOPER_HEXES } from '../data/mpfData';
// import { gsap, ScrollTrigger, prefersReducedMotion, useGSAP } from '../animations/mpfGsap';
// import '../styles/top-developers-godtier.css';

// const HEX_PATH =
//   'M48.5 3.6 Q53 1 57.5 3.6 L100 28.2 Q104.5 30.8 104.5 36 V86 Q104.5 91.2 100 93.8 L57.5 118.4 Q53 121 48.5 118.4 L6 93.8 Q1.5 91.2 1.5 86 V36 Q1.5 30.8 6 28.2 Z';

// function buildCurvePath(fromX, fromY, toX, toY) {
//   const dx = toX - fromX;
//   const dy = toY - fromY;
//   // Ensure horizontal middle-row paths have non-zero height so SVG filters never clip them
//   const arch = Math.abs(dy) < 4 ? (fromX < toX ? -0.6 : 0.6) : 0;
//   const cx1 = fromX + dx * 0.48;
//   const cy1 = fromY + arch;
//   const cx2 = toX - dx * 0.32;
//   const cy2 = toY - arch;
//   return `M ${fromX.toFixed(1)} ${fromY.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${toX.toFixed(1)} ${toY.toFixed(1)}`;
// }

// function getWingOrder(col, row, side) {
//   // Distance index radiating outward from the central MPF crest
//   const distCol = side === 'left' ? 2 - col : col;
//   const distRow = Math.abs(row - 1);
//   return distCol * 2 + distRow;
// }

// function HexTile({
//   item,
//   side,
//   id,
//   activeId,
//   hoveredPos,
//   waveKey,
//   onEnter,
//   onLeave,
//   registerRef,
// }) {
//   const tileRef = useRef(null);
//   const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50 });

//   const isActive = activeId === id;
//   const isDimmed = Boolean(activeId && activeId !== id);
//   const ringOrder = getWingOrder(item.col, item.row, side);

//   useEffect(() => {
//     registerRef(id, tileRef.current);
//     return () => registerRef(id, null);
//   }, [id, registerRef]);

//   const handleMove = (e) => {
//     const el = tileRef.current;
//     if (!el) return;
//     const rect = el.getBoundingClientRect();
//     const nx = (e.clientX - rect.left) / rect.width;
//     const ny = (e.clientY - rect.top) / rect.height;
//     setTilt({
//       rx: (0.5 - ny) * 18,
//       ry: (nx - 0.5) * 20,
//       px: nx * 100,
//       py: ny * 100,
//     });
//   };

//   const handleLeave = () => {
//     setTilt({ rx: 0, ry: 0, px: 50, py: 50 });
//     onLeave();
//   };

//   // Gentle magnetic recoil when hovering a nearby hexagon
//   let recoilX = 0;
//   let recoilY = 0;
//   if (hoveredPos && !isActive && tileRef.current) {
//     const rect = tileRef.current.getBoundingClientRect();
//     const cx = rect.left + rect.width / 2;
//     const cy = rect.top + rect.height / 2;
//     const dx = cx - hoveredPos.x;
//     const dy = cy - hoveredPos.y;
//     const dist = Math.hypot(dx, dy);
//     if (dist > 1 && dist < 240) {
//       const strength = (1 - dist / 240) * 10;
//       recoilX = (dx / dist) * strength;
//       recoilY = (dy / dist) * strength;
//     }
//   }

//   return (
//     <div
//       ref={tileRef}
//       key={id}
//       className={[
//         'mpf-gt-hex',
//         isActive ? 'is-active' : '',
//         isDimmed ? 'is-dimmed' : '',
//       ]
//         .filter(Boolean)
//         .join(' ')}
//       data-side={side}
//       data-order={ringOrder}
//       data-wave={waveKey}
//       tabIndex={0}
//       title={item.name}
//       onMouseEnter={(e) => {
//         const rect = e.currentTarget.getBoundingClientRect();
//         onEnter(id, item.name, rect.left + rect.width / 2, rect.top + rect.height / 2);
//       }}
//       onMouseMove={handleMove}
//       onMouseLeave={handleLeave}
//       onFocus={(e) => {
//         const rect = e.currentTarget.getBoundingClientRect();
//         onEnter(id, item.name, rect.left + rect.width / 2, rect.top + rect.height / 2);
//       }}
//       onBlur={handleLeave}
//       style={{
//         '--mpf-gt-float-dur': `${5 + (ringOrder % 4) * 0.55}s`,
//         '--mpf-gt-float-delay': `${-0.45 * (ringOrder + (side === 'right' ? 1.5 : 0))}s`,
//         '--mpf-gt-recoil-x': `${recoilX.toFixed(1)}px`,
//         '--mpf-gt-recoil-y': `${recoilY.toFixed(1)}px`,
//         '--mpf-gt-rx': `${tilt.rx.toFixed(1)}deg`,
//         '--mpf-gt-ry': `${tilt.ry.toFixed(1)}deg`,
//         '--mpf-gt-px': `${tilt.px.toFixed(1)}%`,
//         '--mpf-gt-py': `${tilt.py.toFixed(1)}%`,
//       }}
//     >
//       <div className="mpf-gt-hex__float">
//         <div className="mpf-gt-hex__card">
//           <svg className="mpf-gt-hex__svg" viewBox="0 0 106 122" aria-hidden="true">
//             <defs>
//               <linearGradient id={`gt-gold-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
//                 <stop offset="0%" stopColor="#f8d878" />
//                 <stop offset="50%" stopColor="#d99f18" />
//                 <stop offset="100%" stopColor="#12382c" />
//               </linearGradient>
//             </defs>
//             <path className="mpf-gt-hex__fill" d={HEX_PATH} fill="#ffffff" />
//             <path
//               className="mpf-gt-hex__border"
//               d={HEX_PATH}
//               fill="none"
//               stroke={`url(#gt-gold-${id})`}
//               strokeWidth={isActive ? '3.2' : '1.4'}
//             />
//           </svg>

//           <span className="mpf-gt-hex__glare" aria-hidden="true" />
//           <img src={item.image} alt={item.name} className="mpf-gt-hex__img" draggable={false} />
//         </div>
//       </div>
//     </div>
//   );
// }

// function HexWing({
//   items,
//   side,
//   activeId,
//   hoveredPos,
//   waveKey,
//   onEnter,
//   onLeave,
//   registerRef,
// }) {
//   const rows = useMemo(
//     () =>
//       [0, 1, 2].map((r) =>
//         items.filter((x) => x.row === r).sort((a, b) => a.col - b.col)
//       ),
//     [items]
//   );

//   return (
//     <div
//       className={`mpf-gt-wing mpf-gt-wing--${side}`}
//       aria-label={side === 'left' ? 'Featured developer partners' : 'Additional developer partners'}
//     >
//       {rows.map((rowItems, rIdx) => (
//         <div
//           key={`${side}-row-${rIdx}`}
//           className={`mpf-gt-row ${rIdx === 1 ? `mpf-gt-row--stagger-${side}` : ''}`}
//         >
//           {rowItems.map((item) => {
//             const id = `${side}-${item.row}-${item.col}`;
//             return (
//               <HexTile
//                 key={id}
//                 id={id}
//                 item={item}
//                 side={side}
//                 activeId={activeId}
//                 hoveredPos={hoveredPos}
//                 waveKey={waveKey}
//                 onEnter={onEnter}
//                 onLeave={onLeave}
//                 registerRef={registerRef}
//               />
//             );
//           })}
//         </div>
//       ))}
//     </div>
//   );
// }

// export default function TopDevelopersSection() {
//   const sectionRef = useRef(null);
//   const stageRef = useRef(null);
//   const centerRef = useRef(null);
//   const tileRefs = useRef(new Map());

//   const [activeId, setActiveId] = useState(null);
//   const [activeName, setActiveName] = useState('');
//   const [hoveredPos, setHoveredPos] = useState(null);
//   const [lines, setLines] = useState([]);
//   const [waveKey, setWaveKey] = useState(0);

//   // Smooth spring-driven 3D magnetic tilt for the central MPF crest
//   const pointerX = useMotionValue(0);
//   const pointerY = useMotionValue(0);
//   const springX = useSpring(pointerX, { stiffness: 120, damping: 18, mass: 0.5 });
//   const springY = useSpring(pointerY, { stiffness: 120, damping: 18, mass: 0.5 });
//   const crestRotateY = useTransform(springX, [-1, 1], [-16, 16]);
//   const crestRotateX = useTransform(springY, [-1, 1], [14, -14]);
//   const crestShiftX = useTransform(springX, [-1, 1], [-8, 8]);
//   const crestShiftY = useTransform(springY, [-1, 1], [-6, 6]);

//   const registerRef = useCallback((id, node) => {
//     if (node) tileRefs.current.set(id, node);
//     else tileRefs.current.delete(id);
//   }, []);

//   // Measure live SVG curved energy conduits connecting every hex to the central crest
//   const measureLines = useCallback(() => {
//     const stage = stageRef.current;
//     const center = centerRef.current;
//     if (!stage || !center) return;

//     const sRect = stage.getBoundingClientRect();
//     const cRect = center.getBoundingClientRect();
//     const cx = cRect.left - sRect.left + cRect.width / 2;
//     const cy = cRect.top - sRect.top + cRect.height / 2;

//     const next = [];
//     tileRefs.current.forEach((node, id) => {
//       if (!node) return;
//       const r = node.getBoundingClientRect();
//       const fx = r.left - sRect.left + r.width / 2;
//       const fy = r.top - sRect.top + r.height / 2;
//       const order = Number(node.getAttribute('data-order') || 0);
//       next.push({
//         id,
//         d: buildCurvePath(fx, fy, cx, cy),
//         side: node.getAttribute('data-side'),
//         order,
//       });
//     });

//     setLines(next);
//   }, []);

//   useEffect(() => {
//     measureLines();
//     const raf = requestAnimationFrame(measureLines);
//     const t = setTimeout(measureLines, 350);
//     window.addEventListener('resize', measureLines);
//     return () => {
//       cancelAnimationFrame(raf);
//       clearTimeout(t);
//       window.removeEventListener('resize', measureLines);
//     };
//   }, [measureLines]);

//   const triggerShockwave = useCallback(() => {
//     if (prefersReducedMotion()) return;
//     setWaveKey((k) => k + 1);
//     const stage = stageRef.current;
//     if (!stage) return;

//     const ring = stage.querySelector('.mpf-gt-shockwave');
//     const tiles = Array.from(stage.querySelectorAll('.mpf-gt-hex'));

//     if (ring) {
//       gsap.fromTo(
//         ring,
//         { scale: 0.35, opacity: 0.85 },
//         { scale: 3.6, opacity: 0, duration: 1.15, ease: 'power3.out' }
//       );
//     }

//     tiles.forEach((tile) => {
//       const order = Number(tile.getAttribute('data-order') || 0);
//       const card = tile.querySelector('.mpf-gt-hex__card');
//       if (!card) return;
//       gsap.fromTo(
//         card,
//         { scale: 1 },
//         {
//           scale: 1.09,
//           duration: 0.24,
//           delay: order * 0.055,
//           yoyo: true,
//           repeat: 1,
//           ease: 'power2.out',
//           overwrite: 'auto',
//         }
//       );
//     });
//   }, []);

//   // Scroll-triggered cinematic entrance via GSAP + ScrollTrigger
//   useGSAP(
//     () => {
//       const el = sectionRef.current;
//       if (!el || prefersReducedMotion()) return;

//       const tl = gsap.timeline({
//         scrollTrigger: {
//           trigger: el,
//           start: 'top 90%',
//           once: true,
//           onEnter: () => {
//             setTimeout(measureLines, 350);
//           },
//         },
//       });

//       // Header lift (always settles back to clean inline styles)
//       tl.fromTo(
//         el.querySelectorAll('.mpf-eyebrow, .mpf-section-title'),
//         { y: 24, opacity: 0 },
//         {
//           y: 0,
//           opacity: 1,
//           duration: 0.6,
//           stagger: 0.08,
//           ease: 'power3.out',
//           clearProps: 'transform,opacity',
//           immediateRender: false,
//         }
//       );

//       // Center crest dramatic 3D bloom
//       const centerWrap = el.querySelector('.mpf-gt-center-wrap');
//       if (centerWrap) {
//         tl.fromTo(
//           centerWrap,
//           { scale: 0.55, rotationY: -45, opacity: 0 },
//           {
//             scale: 1,
//             rotationY: 0,
//             opacity: 1,
//             duration: 0.8,
//             ease: 'back.out(1.6)',
//             clearProps: 'transform,opacity',
//             immediateRender: false,
//           },
//           '-=0.25'
//         );
//       }

//       // Shockwave expands from center
//       const shockwave = el.querySelector('.mpf-gt-shockwave');
//       if (shockwave) {
//         tl.fromTo(
//           shockwave,
//           { scale: 0.25, opacity: 0.9 },
//           { scale: 3.4, opacity: 0, duration: 1.15, ease: 'power3.out' },
//           '-=0.6'
//         );
//       }

//       // Hex wings ripple outward in 3D from center
//       // Animate .mpf-gt-hex__card (not .mpf-gt-hex) so CSS opacity/recoil transitions never fight GSAP
//       const tiles = gsap.utils.toArray(el.querySelectorAll('.mpf-gt-hex'));
//       tiles.sort(
//         (a, b) => Number(a.getAttribute('data-order')) - Number(b.getAttribute('data-order'))
//       );
//       const cards = tiles
//         .map((tile) => tile.querySelector('.mpf-gt-hex__card'))
//         .filter(Boolean);

//       if (cards.length) {
//         tl.fromTo(
//           cards,
//           {
//             opacity: 0,
//             scale: 0.52,
//             y: 24,
//             rotateY: (i) => (tiles[i]?.getAttribute('data-side') === 'left' ? -38 : 38),
//           },
//           {
//             opacity: 1,
//             scale: 1,
//             y: 0,
//             rotateY: 0,
//             duration: 0.68,
//             stagger: { amount: 0.5, from: 'start' },
//             ease: 'back.out(1.45)',
//             clearProps: 'transform,opacity',
//             immediateRender: false,
//             onComplete: () => {
//               measureLines();
//               ScrollTrigger.refresh();
//             },
//           },
//           '-=0.85'
//         );
//       }
//     },
//     { scope: sectionRef }
//   );

//   // Periodic subtle living pulse across the constellation every 5.5s
//   useEffect(() => {
//     if (prefersReducedMotion()) return undefined;
//     const interval = setInterval(() => {
//       if (!activeId) triggerShockwave();
//     }, 5500);
//     return () => clearInterval(interval);
//   }, [activeId, triggerShockwave]);

//   const handleStageMove = (e) => {
//     const stage = stageRef.current;
//     if (!stage) return;
//     const rect = stage.getBoundingClientRect();
//     const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
//     const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
//     pointerX.set(nx);
//     pointerY.set(ny);
//     stage.style.setProperty('--mpf-gt-mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
//     stage.style.setProperty('--mpf-gt-my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
//   };

//   const handleStageLeave = () => {
//     pointerX.set(0);
//     pointerY.set(0);
//     setActiveId(null);
//     setActiveName('');
//     setHoveredPos(null);
//   };

//   const handleEnter = useCallback((id, name, cx, cy) => {
//     setActiveId(id);
//     setActiveName(name);
//     setHoveredPos({ x: cx, y: cy });
//   }, []);

//   const handleLeave = useCallback(() => {
//     setActiveId(null);
//     setActiveName('');
//     setHoveredPos(null);
//   }, []);

//   return (
//     <section ref={sectionRef} className="mpf-gt-developers" id="top-developers">
//       <div className="mpf-gt-ambient-grid" aria-hidden="true" />

//       <div className="mpf-container">
//         <div className="mpf-section-header mpf-section-header--center">
//           <div>
//             <p className="mpf-eyebrow">OUR TOP DEVELOPERS</p>
//             <Split
//               as="h2"
//               text="Trusted By Leading Developers"
//               by="words"
//               className="mpf-section-title"
//             />
//           </div>
//         </div>

//         <div
//           ref={stageRef}
//           className="mpf-gt-stage"
//           onMouseMove={handleStageMove}
//           onMouseLeave={handleStageLeave}
//         >
//           {/* Interactive cursor ambient glow */}
//           <div className="mpf-gt-cursor-glow" aria-hidden="true" />

//           {/* Animated SVG energy network behind the hexagons */}
//           <svg className="mpf-gt-network" aria-hidden="true">
//             <defs>
//               <linearGradient id="mpf-gt-beam-active" x1="0%" y1="0%" x2="100%" y2="0%">
//                 <stop offset="0%" stopColor="#12382c" stopOpacity="0.2" />
//                 <stop offset="50%" stopColor="#e8a90f" stopOpacity="1" />
//                 <stop offset="100%" stopColor="#f8d878" stopOpacity="1" />
//               </linearGradient>
//               <filter id="mpf-gt-glow" x="-30%" y="-30%" width="160%" height="160%">
//                 <feGaussianBlur stdDeviation="2.5" result="blur" />
//                 <feMerge>
//                   <feMergeNode in="blur" />
//                   <feMergeNode in="SourceGraphic" />
//                 </feMerge>
//               </filter>
//             </defs>

//             {lines.map((line) => {
//               const isActive = activeId === line.id;
//               const isDim = Boolean(activeId && !isActive);
//               return (
//                 <g key={line.id}>
//                   <path
//                     d={line.d}
//                     className={`mpf-gt-line-base ${isActive ? 'is-active' : ''} ${isDim ? 'is-dim' : ''}`}
//                     fill="none"
//                   />
//                   <path
//                     d={line.d}
//                     className={`mpf-gt-line-pulse ${isActive ? 'is-active' : ''} ${isDim ? 'is-dim' : ''}`}
//                     fill="none"
//                     filter={isActive ? 'url(#mpf-gt-glow)' : undefined}
//                     style={{
//                       animationDelay: `${-0.45 * line.order}s`,
//                       animationDuration: isActive ? '1.1s' : `${3.2 + (line.order % 3) * 0.7}s`,
//                     }}
//                   />
//                 </g>
//               );
//             })}
//           </svg>

//           <HexWing
//             items={DEVELOPER_HEXES.left}
//             side="left"
//             activeId={activeId}
//             hoveredPos={hoveredPos}
//             waveKey={waveKey}
//             onEnter={handleEnter}
//             onLeave={handleLeave}
//             registerRef={registerRef}
//           />

//           {/* Central magnetic 3D crest with orbital rings + shockwave */}
//           <div className="mpf-gt-center-wrap">
//             <span className="mpf-gt-orbit mpf-gt-orbit--outer" aria-hidden="true" />
//             <span className="mpf-gt-orbit mpf-gt-orbit--inner" aria-hidden="true" />
//             <span className="mpf-gt-shockwave" aria-hidden="true" />
//             <span className="mpf-gt-center-glow" aria-hidden="true" />

//             <motion.button
//               ref={centerRef}
//               type="button"
//               className="mpf-gt-center"
//               onClick={triggerShockwave}
//               aria-label="My Property Fact — Click to pulse developer network"
//               title="Click to send a pulse wave"
//               style={{
//                 rotateX: crestRotateX,
//                 rotateY: crestRotateY,
//                 x: crestShiftX,
//                 y: crestShiftY,
//                 transformPerspective: 900,
//               }}
//               whileTap={{ scale: 0.94 }}
//             >
//               <img
//                 src={DEVELOPER_HEXES.center.hexBg}
//                 alt=""
//                 aria-hidden="true"
//                 className="mpf-gt-center-bg"
//                 draggable={false}
//               />
//               <span className="mpf-gt-center-shine" aria-hidden="true" />
//               <div className="mpf-gt-center-crest">
//                 <img
//                   src={DEVELOPER_HEXES.center.logo}
//                   alt={DEVELOPER_HEXES.center.name}
//                   draggable={false}
//                 />
//               </div>
//             </motion.button>

//             <motion.div
//               className="mpf-gt-active-pill"
//               initial={false}
//               animate={{
//                 opacity: activeName ? 1 : 0,
//                 y: activeName ? 0 : 8,
//                 scale: activeName ? 1 : 0.92,
//               }}
//               transition={{ duration: 0.22, ease: 'easeOut' }}
//               aria-live="polite"
//             >
//               <span className="mpf-gt-active-dot" aria-hidden="true" />
//               <span>{activeName || 'Verified Partners'}</span>
//             </motion.div>
//           </div>

//           <HexWing
//             items={DEVELOPER_HEXES.right}
//             side="right"
//             activeId={activeId}
//             hoveredPos={hoveredPos}
//             waveKey={waveKey}
//             onEnter={handleEnter}
//             onLeave={handleLeave}
//             registerRef={registerRef}
//           />
//         </div>
//       </div>
//     </section>
//   );
// }

'use client';

import { useRef } from 'react';
import Split from './MpfSplit';
import { DEVELOPER_HEXES } from '../data/mpfData';
import { gsap, ScrollTrigger, prefersReducedMotion, useGSAP } from '../animations/mpfGsap';
import { animateSectionHeader } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

function HexWing({ items, side }) {
  const rows = [0, 1, 2].map((r) =>
    items
      .filter((x) => x.row === r)
      .sort((a, b) => a.col - b.col)
  );

  return (
    <div
      className={`mpf-hex-wing mpf-hex-wing--${side}`}
      aria-label={side === 'left' ? 'Featured developer partners' : 'Additional developer partners'}
    >
      {rows.map((rowItems, rIdx) => (
        <div
          key={`${side}-row-${rIdx}`}
          className={`mpf-hex-row ${rIdx === 1 ? `mpf-hex-row--stagger-${side}` : ''}`}
        >
          {rowItems.map((item) => (
            <div
              key={`${side}-${item.name}-${item.row}-${item.col}`}
              className="mpf-hex-item"
              title={item.name}
              data-wing={side}
              tabIndex={0}
            >
              <span className="mpf-hex-card">
                <svg className="mpf-hex-bg-svg" viewBox="0 0 106 122" aria-hidden="true">
                  <path
                    d="M48.5 3.6 Q53 1 57.5 3.6 L100 28.2 Q104.5 30.8 104.5 36 V86 Q104.5 91.2 100 93.8 L57.5 118.4 Q53 121 48.5 118.4 L6 93.8 Q1.5 91.2 1.5 86 V36 Q1.5 30.8 6 28.2 Z"
                    fill="#ffffff"
                  />
                </svg>
                <img src={item.image} alt={item.name} />
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function TopDevelopersSection() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return undefined;

      // Animate header once on scroll (leaves central logo completely untouched)
      animateSplitHeading(section);
      animateSectionHeader(section);

      const hexItems = gsap.utils.toArray(section.querySelectorAll('.mpf-hex-item'));
      if (!hexItems.length) return undefined;

      // Reduced-motion accessibility: keep all logos permanently visible
      if (prefersReducedMotion()) {
        gsap.set(hexItems, { autoAlpha: 1, scale: 1 });
        return undefined;
      }

      // Initial hidden state (preserves layout dimensions -> zero layout shift)
      gsap.set(hexItems, {
        autoAlpha: 0,
        scale: 0,
        transformOrigin: '50% 50%',
        force3D: true,
      });

      // Single infinite timeline with fresh random ordering on every loop
      const cycleTl = gsap.timeline({
        paused: true,
        repeat: -1,
        repeatRefresh: true,
        repeatDelay: 0.25,
      });

      // 1. Reveal one by one in a randomized sequence
      cycleTl.to(hexItems, {
        autoAlpha: 1,
        scale: 1,
        duration: 0.42,
        ease: 'back.out(1.35)',
        stagger: {
          each: 0.065,
          from: 'random',
        },
        force3D: true,
      });

      // 2. Hold fully revealed state for exactly 6 seconds
      cycleTl.to({}, { duration: 6 });

      // 3. Animate out in a randomized sequence
      cycleTl.to(hexItems, {
        autoAlpha: 0,
        scale: 0,
        duration: 0.34,
        ease: 'power3.in',
        stagger: {
          each: 0.05,
          from: 'random',
        },
        force3D: true,
      });

      // Trigger on enter, pause on leave, resume on re-enter (prevents duplicate instances)
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top 82%',
        end: 'bottom 12%',
        onEnter: () => cycleTl.play(),
        onEnterBack: () => cycleTl.resume(),
        onLeave: () => cycleTl.pause(),
        onLeaveBack: () => cycleTl.pause(),
      });

      // Explicit cleanup for timeline and ScrollTrigger
      return () => {
        st.kill();
        cycleTl.kill();
        gsap.set(hexItems, { clearProps: 'transform,opacity,visibility' });
      };
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="mpf-developers" id="top-developers">
      <div className="mpf-container">
        <div className="mpf-section-header mpf-section-header--center">
          <div>
            <p className="mpf-eyebrow">OUR TOP DEVELOPERS</p>
            <Split
              as="h2"
              text="Trusted By Leading Developers"
              by="words"
              className="mpf-section-title"
            />
          </div>
        </div>

        <div className="mpf-honeycomb-stage">
          <HexWing items={DEVELOPER_HEXES.left} side="left" />

          {/* Central brand logo — permanently visible and static */}
          <div className="mpf-hex-center-wrap">
            <span className="mpf-hex-center-glow" aria-hidden="true" />
            <div className="mpf-hex-center">
              <img
                src={DEVELOPER_HEXES.center.hexBg}
                alt=""
                aria-hidden="true"
                className="mpf-hex-center-bg"
              />
              <div className="mpf-hex-center-crest">
                <img src={DEVELOPER_HEXES.center.logo} alt={DEVELOPER_HEXES.center.name} />
              </div>
            </div>
          </div>

          <HexWing items={DEVELOPER_HEXES.right} side="right" />
        </div>
      </div>
    </section>
  );
}