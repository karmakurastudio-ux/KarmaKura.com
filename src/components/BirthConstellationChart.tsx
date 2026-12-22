import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ChevronLeft, ChevronRight, Clock, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';
import { WESTERN_SIGNS, WesternSignInfo } from '../lib/astrology';
import {
  computeBirthChart,
  ConstellationStar,
  ELEMENT_LABELS,
  ElementKey,
  formatDegMin,
  getStarNodeGuidance,
  HOUSE_GUIDANCE,
  HOUSE_MEANINGS,
  NatalAspect,
  NatalBody,
  ZODIAC_CONSTELLATIONS,
  ZodiacConstellationPattern,
} from '../data/birthChart';
import { playSanctuaryTone } from '../lib/soundAndVoice';

interface BirthConstellationChartProps {
  lang: Language;
  dob: string;
  activeSignId: string;
  soundFx: boolean;
  onSelectSign: (signId: string) => void;
}

interface SelectedStarNode {
  star: ConstellationStar;
  constellation: ZodiacConstellationPattern;
  sign: WesternSignInfo;
  longitude: number;
  x: number;
  y: number;
}

interface ChartTooltip {
  x: number;
  y: number;
  kicker: string;
  title: string;
  meta: string;
  hint?: string;
}

type InspectorMode =
  | { kind: 'planet'; bodyId: string }
  | { kind: 'aspect'; aspectId: string }
  | { kind: 'house'; houseNumber: number }
  | { kind: 'star'; starId: string; signId: string };

const ROMAN_HOUSES = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

// Precision celestial wheel radii inside viewBox "-320 -320 640 640"
const R_OUTER = 294;
const R_CONST_OUTER = 286;
const R_CONST_INNER = 236;
const R_SIGN_LABEL = 220;
const R_ECLIPTIC = 204;
const R_PLANET_RING = 166;
const R_HOUSE_INNER = 128;
const R_ASPECT = 122;

const BACKGROUND_STARS = Array.from({ length: 68 }, (_, i) => {
  const angle = ((i * 137.508) % 360) * (Math.PI / 180);
  const radius = 58 + ((i * 37) % 236);
  const size = i % 9 === 0 ? 1.5 : i % 3 === 0 ? 1.05 : 0.7;
  const opacity = 0.22 + ((i * 19) % 45) / 100;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    r: size,
    opacity,
  };
});

function eclipticToSvgRad(lon: number, ascLon: number): number {
  const relDeg = (((lon - ascLon) % 360) + 360) % 360;
  return Math.PI - (relDeg * Math.PI) / 180;
}

function polarToCartesian(r: number, rad: number): [number, number] {
  return [r * Math.cos(rad), r * Math.sin(rad)];
}

function resolvePlanetAngles(
  bodies: NatalBody[],
  ascLon: number
): Map<string, { trueRad: number; displayRad: number }> {
  const items = bodies.map((b) => {
    const relDeg = (((b.longitude - ascLon) % 360) + 360) % 360;
    return { id: b.id, relDeg, displayDeg: relDeg };
  });
  items.sort((a, b) => a.relDeg - b.relDeg);

  const minGap = 13.5;
  for (let pass = 0; pass < 6; pass += 1) {
    for (let i = 0; i < items.length; i += 1) {
      const curr = items[i];
      const next = items[(i + 1) % items.length];
      let gap = next.displayDeg - curr.displayDeg;
      if (i === items.length - 1) gap += 360;
      if (gap < minGap) {
        const push = (minGap - gap) / 2;
        curr.displayDeg = (curr.displayDeg - push + 360) % 360;
        next.displayDeg = (next.displayDeg + push) % 360;
      }
    }
  }

  const map = new Map<string, { trueRad: number; displayRad: number }>();
  items.forEach((it) => {
    map.set(it.id, {
      trueRad: Math.PI - (it.relDeg * Math.PI) / 180,
      displayRad: Math.PI - (it.displayDeg * Math.PI) / 180,
    });
  });
  return map;
}

export const BirthConstellationChart: React.FC<BirthConstellationChartProps> = ({
  lang,
  dob,
  activeSignId,
  soundFx,
  onSelectSign,
}) => {
  const [birthTime, setBirthTime] = useState('12:00');
  const [showConstellations, setShowConstellations] = useState(true);
  const [showHouses, setShowHouses] = useState(true);
  const [showAspects, setShowAspects] = useState(true);
  const [inspector, setInspector] = useState<InspectorMode>({ kind: 'planet', bodyId: 'sun' });
  const [tooltip, setTooltip] = useState<ChartTooltip | null>(null);
  const [pointerCoords, setPointerCoords] = useState<{ deg: string; signSymbol: string; signName: string } | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const zoomLayerRef = useRef<SVGGElement | null>(null);
  const [zoomScale, setZoomScale] = useState(1);

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => setIsDark(root.classList.contains('dark'));
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const chart = useMemo(
    () => computeBirthChart(dob, birthTime, activeSignId),
    [dob, birthTime, activeSignId]
  );

  // Precompute all constellation star coordinates so click-to-zoom and inspector stay in exact sync
  const starNodesById = useMemo(() => {
    const map = new Map<string, SelectedStarNode>();
    WESTERN_SIGNS.forEach((sign, idx) => {
      const constellation = ZODIAC_CONSTELLATIONS[idx];
      if (!constellation) return;
      const startLon = idx * 30;
      constellation.stars.forEach((star) => {
        const longitude = startLon + star.u * 30;
        const rad = eclipticToSvgRad(longitude, chart.ascendantLongitude);
        const r = R_CONST_INNER + star.v * (R_CONST_OUTER - R_CONST_INNER);
        const [x, y] = polarToCartesian(r, rad);
        map.set(star.id, { star, constellation, sign, longitude, x, y });
      });
    });
    return map;
  }, [chart.ascendantLongitude]);

  // Precompute all 12 house metadata + centroids for click-to-zoom & inspector
  const housesMeta = useMemo(() => {
    return Array.from({ length: 12 }, (_, hIdx) => {
      const houseNumber = hIdx + 1;
      const cuspLon = (chart.ascendantLongitude + hIdx * 30) % 360;
      const midLon = (cuspLon + 15) % 360;
      const signIndex = Math.floor(cuspLon / 30) % 12;
      const cuspSign = WESTERN_SIGNS[signIndex];
      const cuspDegInSign = cuspLon % 30;
      const midRad = eclipticToSvgRad(midLon, chart.ascendantLongitude);
      const [cx, cy] = polarToCartesian((R_ASPECT + R_ECLIPTIC) / 2, midRad);
      const residents = chart.bodies.filter((b) => b.house === houseNumber);
      return {
        houseNumber,
        roman: ROMAN_HOUSES[hIdx],
        cuspLon,
        cuspSign,
        cuspDegInSign,
        residents,
        cx,
        cy,
      };
    });
  }, [chart.ascendantLongitude, chart.bodies]);

  const selectedBody: NatalBody = useMemo(() => {
    if (inspector.kind === 'planet') {
      return chart.bodies.find((b) => b.id === inspector.bodyId) || chart.bodies[0];
    }
    return chart.bodies[0];
  }, [chart.bodies, inspector]);

  const selectedAspect: NatalAspect | null = useMemo(
    () => (inspector.kind === 'aspect' ? chart.aspects.find((a) => a.id === inspector.aspectId) || null : null),
    [chart.aspects, inspector]
  );

  const selectedHouse = useMemo(
    () => (inspector.kind === 'house' ? housesMeta[inspector.houseNumber - 1] || null : null),
    [housesMeta, inspector]
  );

  const selectedStarNode: SelectedStarNode | null = useMemo(
    () => (inspector.kind === 'star' ? starNodesById.get(inspector.starId) || null : null),
    [starNodesById, inspector]
  );

  const activeConstellation = useMemo(() => {
    const signId =
      inspector.kind === 'star'
        ? inspector.signId
        : inspector.kind === 'house' && selectedHouse
        ? selectedHouse.cuspSign.id
        : selectedBody.sign.id || activeSignId;
    return ZODIAC_CONSTELLATIONS.find((c) => c.signId === signId) || ZODIAC_CONSTELLATIONS[0];
  }, [inspector, selectedHouse, selectedBody.sign.id, activeSignId]);

  const relatedAspects = useMemo(
    () => chart.aspects.filter((a) => a.bodyA === selectedBody.id || a.bodyB === selectedBody.id),
    [chart.aspects, selectedBody.id]
  );

  // Smooth D3 zoom onto any chart coordinate (x, y) inside viewBox "-320 -320 640 640"
  const zoomToPoint = useCallback((x: number, y: number, scale: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const transform = d3.zoomIdentity.translate(-x * scale, -y * scale).scale(scale);
    d3.select(svgRef.current)
      .transition()
      .duration(420)
      .ease(d3.easeCubicOut)
      .call(zoomBehaviorRef.current.transform, transform);
  }, []);

  const handleZoomBy = useCallback((factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(180)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  }, []);

  const handleResetZoom = useCallback(() => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(300)
      .ease(d3.easeCubicOut)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  }, []);

  const positionTooltip = useCallback((event: MouseEvent, content: Omit<ChartTooltip, 'x' | 'y'>) => {
    const wrap = stageWrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const rawX = event.clientX - rect.left;
    const rawY = event.clientY - rect.top;
    // Clamp inside container bounds so tooltip never clips off edges
    const clampedX = Math.max(12, Math.min(rawX + 14, rect.width - 230));
    const clampedY = Math.max(12, Math.min(rawY - 14, rect.height - 96));
    setTooltip({ x: clampedX, y: clampedY, ...content });
  }, []);

  // Initialize D3 Zoom once on the SVG stage
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.85, 2.8])
      .translateExtent([
        [-540, -540],
        [540, 540],
      ])
      .on('zoom', (event) => {
        if (zoomLayerRef.current) {
          d3.select(zoomLayerRef.current).attr('transform', event.transform.toString());
        }
        setZoomScale(event.transform.k);
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom);
    svg.on('dblclick.zoom', () => {
      svg.transition().duration(280).call(zoom.transform, d3.zoomIdentity);
    });

    return () => {
      svg.on('.zoom', null);
    };
  }, []);

  // Main D3 Rendering Effect (decoupled from hover tooltip state for 60fps silky interaction)
  useEffect(() => {
    if (!zoomLayerRef.current) return;

    const rootG = d3.select(zoomLayerRef.current);
    rootG.selectAll('*').remove();

    const palette = isDark
      ? {
          domeBg: '#121110',
          domeInner: '#171513',
          hairline: 'rgba(214, 211, 209, 0.14)',
          hairlineStrong: 'rgba(229, 200, 120, 0.34)',
          tickMinor: 'rgba(214, 211, 209, 0.22)',
          tickMajor: 'rgba(229, 200, 120, 0.55)',
          textPrimary: '#F5F5F4',
          textMuted: '#A8A29E',
          accent: '#E5C878',
          accentSoft: 'rgba(229, 200, 120, 0.14)',
          houseHover: 'rgba(229, 200, 120, 0.12)',
          houseSelected: 'rgba(229, 200, 120, 0.20)',
          constLine: 'rgba(214, 211, 209, 0.24)',
          constLineActive: '#E5C878',
          starDim: 'rgba(245, 245, 244, 0.48)',
          starActive: '#FEF3C7',
          planetBg: '#1C1A17',
          elementTint: {
            fire: 'rgba(245, 158, 11, 0.055)',
            earth: 'rgba(16, 185, 129, 0.045)',
            air: 'rgba(96, 165, 250, 0.055)',
            water: 'rgba(167, 139, 250, 0.055)',
          },
          aspectColor: {
            harmonious: '#34D399',
            dynamic: '#F87171',
            fusion: '#E5C878',
          },
        }
      : {
          domeBg: '#FAF7F0',
          domeInner: '#F4EFE4',
          hairline: 'rgba(41, 37, 36, 0.13)',
          hairlineStrong: 'rgba(30, 58, 138, 0.34)',
          tickMinor: 'rgba(68, 64, 60, 0.24)',
          tickMajor: 'rgba(30, 58, 138, 0.52)',
          textPrimary: '#1C1917',
          textMuted: '#78716C',
          accent: '#1E3A8A',
          accentSoft: 'rgba(30, 58, 138, 0.10)',
          houseHover: 'rgba(30, 58, 138, 0.09)',
          houseSelected: 'rgba(30, 58, 138, 0.15)',
          constLine: 'rgba(68, 64, 60, 0.22)',
          constLineActive: '#1E3A8A',
          starDim: 'rgba(41, 37, 36, 0.44)',
          starActive: '#1E3A8A',
          planetBg: '#FFFFFF',
          elementTint: {
            fire: 'rgba(180, 83, 9, 0.055)',
            earth: 'rgba(20, 83, 45, 0.045)',
            air: 'rgba(30, 58, 138, 0.055)',
            water: 'rgba(76, 29, 149, 0.055)',
          },
          aspectColor: {
            harmonious: '#0F766E',
            dynamic: '#B91C1C',
            fusion: '#B45309',
          },
        };

    const clickToZoomHint = t(lang, {
      th: 'คลิกเพื่อซูมดูรายละเอียด',
      ja: 'クリックで拡大・詳細表示',
      ko: '클릭하여 확대 및 상세 보기',
      zh: '點擊縮放查看詳細解析',
      vi: 'Nhấn để phóng to & xem chi tiết',
      hi: 'ज़ूम व विवरण के लिए क्लिक करें',
      es: 'Clic para acercar y ver detalle',
      en: 'Click to zoom & inspect',
    });

    const toD3ArcAngle = (svgRad: number) => svgRad + Math.PI / 2;

    // 1. Base Celestial Dome Circles
    rootG
      .append('circle')
      .attr('r', R_OUTER)
      .attr('fill', palette.domeBg)
      .attr('stroke', palette.hairlineStrong)
      .attr('stroke-width', 1.1);

    rootG
      .append('circle')
      .attr('r', R_ECLIPTIC)
      .attr('fill', palette.domeInner)
      .attr('stroke', palette.hairline)
      .attr('stroke-width', 1);

    rootG
      .append('circle')
      .attr('r', R_ASPECT)
      .attr('fill', palette.domeBg)
      .attr('stroke', palette.hairline)
      .attr('stroke-width', 0.9);

    rootG
      .append('circle')
      .attr('r', R_CONST_INNER)
      .attr('fill', 'none')
      .attr('stroke', palette.hairline)
      .attr('stroke-dasharray', '2 4')
      .attr('stroke-width', 0.75);

    // 2. Background Deep-Sky Starfield
    rootG
      .append('g')
      .attr('pointer-events', 'none')
      .selectAll('circle')
      .data(BACKGROUND_STARS)
      .join('circle')
      .attr('cx', (d) => d.x)
      .attr('cy', (d) => d.y)
      .attr('r', (d) => d.r)
      .attr('fill', palette.starDim)
      .attr('opacity', (d) => d.opacity * (showConstellations ? 0.85 : 0.35));

    // 3. 12 Interactive Zodiac Arc Sectors + Clickable Constellation Star Nodes
    const sectorG = rootG.append('g');
    const starNodesLayerG = rootG.append('g');

    const focusedSignId =
      inspector.kind === 'star'
        ? inspector.signId
        : inspector.kind === 'planet'
        ? selectedBody.sign.id
        : activeSignId;

    WESTERN_SIGNS.forEach((sign, idx) => {
      const startLon = idx * 30;
      const endLon = (idx + 1) * 30;
      const startRad = eclipticToSvgRad(startLon, chart.ascendantLongitude);
      const endRad = eclipticToSvgRad(endLon, chart.ascendantLongitude);
      const midRad = eclipticToSvgRad(startLon + 15, chart.ascendantLongitude);

      const arcGen = d3
        .arc<unknown>()
        .innerRadius(R_ECLIPTIC)
        .outerRadius(R_OUTER)
        .startAngle(toD3ArcAngle(endRad))
        .endAngle(toD3ArcAngle(startRad));

      const constellation = ZODIAC_CONSTELLATIONS[idx];
      const isActiveSign = sign.id === activeSignId || sign.id === focusedSignId;

      const sector = sectorG
        .append('g')
        .attr('role', 'button')
        .attr('tabindex', 0)
        .attr('aria-label', `${sign.name[lang]} (${sign.dateRange})`)
        .style('cursor', 'pointer');

      const baseFill = isActiveSign ? palette.accentSoft : palette.elementTint[constellation.element];

      const arcPath = sector
        .append('path')
        .attr('d', arcGen({}) || '')
        .attr('fill', baseFill)
        .attr('stroke', isActiveSign ? palette.accent : palette.hairline)
        .attr('stroke-width', isActiveSign ? 1.25 : 0.75);

      sector
        .on('mouseenter', function (event: MouseEvent) {
          arcPath.attr('fill', palette.accentSoft).attr('stroke', palette.accent);
          positionTooltip(event, {
            kicker: `${sign.symbol} ${sign.dateRange} · ${ELEMENT_LABELS[constellation.element][lang]}`,
            title: constellation.starClusterName[lang],
            meta: `${sign.name[lang]} · ${constellation.stars.length} ${t(lang, {
              th: 'ดาวฤกษ์',
              ja: '恒星ノード',
              ko: '항성 노드',
              zh: '顆主星',
              vi: 'ngôi sao',
              hi: 'तारे',
              es: 'estrellas',
              en: 'stars',
            })}`,
            hint: clickToZoomHint,
          });
        })
        .on('mousemove', function (event: MouseEvent) {
          positionTooltip(event, {
            kicker: `${sign.symbol} ${sign.dateRange} · ${ELEMENT_LABELS[constellation.element][lang]}`,
            title: constellation.starClusterName[lang],
            meta: `${sign.name[lang]} · ${constellation.stars.length} ${t(lang, {
              th: 'ดาวฤกษ์',
              ja: '恒星ノード',
              ko: '항성 노드',
              zh: '顆主星',
              vi: 'ngôi sao',
              hi: 'तारे',
              es: 'estrellas',
              en: 'stars',
            })}`,
            hint: clickToZoomHint,
          });
        })
        .on('mouseleave', function () {
          arcPath
            .attr('fill', baseFill)
            .attr('stroke', isActiveSign ? palette.accent : palette.hairline);
          setTooltip(null);
        })
        .on('click', () => {
          playSanctuaryTone('card', soundFx);
          onSelectSign(sign.id);
          // Focus the principal star of this constellation and smoothly zoom onto it
          const principalStar =
            [...constellation.stars].sort((a, b) => b.mag - a.mag)[0] || constellation.stars[0];
          const node = principalStar ? starNodesById.get(principalStar.id) : null;
          if (node && showConstellations) {
            setInspector({ kind: 'star', starId: node.star.id, signId: sign.id });
            zoomToPoint(node.x, node.y, 1.9);
          } else {
            setInspector({ kind: 'planet', bodyId: 'sun' });
          }
          setTooltip(null);
        })
        .on('keydown', (event: KeyboardEvent) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            playSanctuaryTone('card', soundFx);
            onSelectSign(sign.id);
            setInspector({ kind: 'planet', bodyId: 'sun' });
          }
        });

      const [gx, gy] = polarToCartesian(R_SIGN_LABEL, midRad);
      sector
        .append('text')
        .attr('x', gx)
        .attr('y', gy)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'central')
        .attr('pointer-events', 'none')
        .attr('font-size', isActiveSign ? '15px' : '13px')
        .attr('font-weight', isActiveSign ? '600' : '400')
        .attr('fill', isActiveSign ? palette.accent : palette.textMuted)
        .text(sign.symbol);

      // 4. Constellation Asterism Filaments & Interactive Star Nodes
      if (showConstellations && constellation) {
        const starPositions = constellation.stars.map((st) => {
          const node = starNodesById.get(st.id)!;
          return node;
        });

        const constLinesG = starNodesLayerG.append('g').attr('pointer-events', 'none');
        constellation.edges.forEach(([aIdx, bIdx]) => {
          const sa = starPositions[aIdx];
          const sb = starPositions[bIdx];
          if (!sa || !sb) return;
          const isEdgeHighlighted =
            inspector.kind === 'star' &&
            (inspector.starId === sa.star.id || inspector.starId === sb.star.id);
          constLinesG
            .append('line')
            .attr('x1', sa.x)
            .attr('y1', sa.y)
            .attr('x2', sb.x)
            .attr('y2', sb.y)
            .attr(
              'stroke',
              isEdgeHighlighted || isActiveSign ? palette.constLineActive : palette.constLine
            )
            .attr('stroke-width', isEdgeHighlighted ? 1.7 : isActiveSign ? 1.2 : 0.75)
            .attr('stroke-opacity', isEdgeHighlighted ? 1 : isActiveSign ? 0.88 : 0.52);
        });

        // Clickable & hoverable constellation star nodes
        starPositions.forEach((sp) => {
          const isSelectedStar = inspector.kind === 'star' && inspector.starId === sp.star.id;
          const baseRadius = isSelectedStar
            ? 2.8 + sp.star.mag * 0.65
            : isActiveSign
            ? 1.55 + sp.star.mag * 0.65
            : 1.05 + sp.star.mag * 0.42;

          const starG = starNodesLayerG
            .append('g')
            .attr('role', 'button')
            .attr('tabindex', 0)
            .attr('aria-label', `${sp.star.name || sp.star.id} (${sign.name[lang]})`)
            .style('cursor', 'pointer');

          // Soft ambient halo on principal / selected stars
          const halo = starG
            .append('circle')
            .attr('cx', sp.x)
            .attr('cy', sp.y)
            .attr('r', isSelectedStar ? 9.5 : isActiveSign && sp.star.mag >= 2.5 ? sp.star.mag * 2.1 : 0)
            .attr('fill', palette.accent)
            .attr('opacity', isSelectedStar ? 0.28 : 0.22);

          // Precision astronomical reticle ring on selected star
          if (isSelectedStar) {
            starG
              .append('circle')
              .attr('cx', sp.x)
              .attr('cy', sp.y)
              .attr('r', 12)
              .attr('fill', 'none')
              .attr('stroke', palette.accent)
              .attr('stroke-width', 1.1)
              .attr('stroke-dasharray', '3 2');
          }

          const coreStar = starG
            .append('circle')
            .attr('cx', sp.x)
            .attr('cy', sp.y)
            .attr('r', baseRadius)
            .attr('fill', isSelectedStar || isActiveSign ? palette.starActive : palette.starDim)
            .attr('stroke', isSelectedStar ? palette.accent : 'none')
            .attr('stroke-width', isSelectedStar ? 1.1 : 0)
            .attr('opacity', isSelectedStar || isActiveSign ? 1 : 0.78);

          // Label shown cleanly next to selected star (especially crisp when zoomed in)
          if (isSelectedStar && sp.star.name) {
            starG
              .append('text')
              .attr('x', sp.x + 11)
              .attr('y', sp.y - 8)
              .attr('font-size', '9px')
              .attr('font-family', 'var(--font-mono)')
              .attr('font-weight', '600')
              .attr('fill', palette.accent)
              .attr('pointer-events', 'none')
              .text(sp.star.name);
          }

          // Generous transparent hit target for effortless mouse hover & touch tap
          starG
            .append('circle')
            .attr('cx', sp.x)
            .attr('cy', sp.y)
            .attr('r', 9.5)
            .attr('fill', 'transparent');

          const tooltipPayload = () => ({
            kicker: `${sign.symbol} ${sign.name[lang]} · ${formatDegMin(sp.longitude % 30)}`,
            title: sp.star.name || sp.star.id,
            meta: `${constellation.starClusterName[lang]} · mag ${sp.star.mag.toFixed(1)}`,
            hint: clickToZoomHint,
          });

          starG
            .on('mouseenter', (event: MouseEvent) => {
              event.stopPropagation();
              halo.transition().duration(140).attr('r', 8.5).attr('opacity', 0.3);
              coreStar.transition().duration(140).attr('r', baseRadius + 1.3).attr('fill', palette.starActive);
              positionTooltip(event, tooltipPayload());
            })
            .on('mousemove', (event: MouseEvent) => {
              event.stopPropagation();
              positionTooltip(event, tooltipPayload());
            })
            .on('mouseleave', () => {
              halo
                .transition()
                .duration(140)
                .attr('r', isSelectedStar ? 9.5 : isActiveSign && sp.star.mag >= 2.5 ? sp.star.mag * 2.1 : 0)
                .attr('opacity', isSelectedStar ? 0.28 : 0.22);
              coreStar
                .transition()
                .duration(140)
                .attr('r', baseRadius)
                .attr('fill', isSelectedStar || isActiveSign ? palette.starActive : palette.starDim);
              setTooltip(null);
            })
            .on('click', (event: MouseEvent) => {
              event.stopPropagation();
              playSanctuaryTone('chime', soundFx);
              setInspector({ kind: 'star', starId: sp.star.id, signId: sign.id });
              zoomToPoint(sp.x, sp.y, 2.05);
              setTooltip(null);
            })
            .on('keydown', (event: KeyboardEvent) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                event.stopPropagation();
                playSanctuaryTone('chime', soundFx);
                setInspector({ kind: 'star', starId: sp.star.id, signId: sign.id });
                zoomToPoint(sp.x, sp.y, 2.05);
              }
            });
        });
      }
    });

    // 5. 360° Precision Ecliptic Degree Ruler (every 5°)
    const tickG = rootG.append('g').attr('pointer-events', 'none');
    d3.range(0, 360, 5).forEach((deg) => {
      const rad = eclipticToSvgRad(deg, chart.ascendantLongitude);
      const isSignBound = deg % 30 === 0;
      const isTen = deg % 10 === 0;
      const len = isSignBound ? 9 : isTen ? 5.5 : 3;
      const [x1, y1] = polarToCartesian(R_ECLIPTIC, rad);
      const [x2, y2] = polarToCartesian(R_ECLIPTIC - len, rad);
      tickG
        .append('line')
        .attr('x1', x1)
        .attr('y1', y1)
        .attr('x2', x2)
        .attr('y2', y2)
        .attr('stroke', isSignBound ? palette.tickMajor : palette.tickMinor)
        .attr('stroke-width', isSignBound ? 1.15 : 0.7);
    });

    // 6. 12 Interactive Zodiac House Sectors (hover tooltip + click-to-zoom)
    if (showHouses) {
      const housesG = rootG.append('g');

      housesMeta.forEach((hm, h) => {
        const startRad = eclipticToSvgRad(hm.cuspLon, chart.ascendantLongitude);
        const endRad = eclipticToSvgRad((hm.cuspLon + 30) % 360, chart.ascendantLongitude);
        const isAngular = h === 0 || h === 3 || h === 6 || h === 9;
        const isSelectedHouse = inspector.kind === 'house' && inspector.houseNumber === hm.houseNumber;

        const houseArcGen = d3
          .arc<unknown>()
          .innerRadius(R_ASPECT)
          .outerRadius(R_ECLIPTIC)
          .startAngle(toD3ArcAngle(endRad))
          .endAngle(toD3ArcAngle(startRad));

        const houseGroup = housesG
          .append('g')
          .attr('role', 'button')
          .attr('tabindex', 0)
          .attr('aria-label', HOUSE_MEANINGS[h][lang])
          .style('cursor', 'pointer');

        const wedgePath = houseGroup
          .append('path')
          .attr('d', houseArcGen({}) || '')
          .attr('fill', isSelectedHouse ? palette.houseSelected : 'transparent')
          .attr('stroke', isSelectedHouse ? palette.accent : 'none')
          .attr('stroke-width', isSelectedHouse ? 1.35 : 0);

        const residentText =
          hm.residents.length > 0
            ? hm.residents.map((b) => `${b.symbol} ${b.name[lang]}`).join(' · ')
            : t(lang, {
                th: 'เรือนเปิด · นำทางโดยราศีเจ้าเรือน',
                ja: '開かれたハウス・起点星座が導く領域',
                ko: '열린 하우스 · 시작 별자리가 이끄는 영역',
                zh: '開放宮位・由宮頭星座引導能量',
                vi: 'Nhà mở · Dẫn dắt bởi cung đầu nhà',
                hi: 'खुला भाव · राशि स्वामी द्वारा निर्देशित',
                es: 'Casa abierta · Guiada por su signo cúspide',
                en: 'Open cusp · guided by cusp sign',
              });

        const houseTooltipPayload = () => ({
          kicker: `${hm.cuspSign.symbol} ${formatDegMin(hm.cuspDegInSign)} ${hm.cuspSign.name[lang]}`,
          title: HOUSE_MEANINGS[h][lang],
          meta: residentText,
          hint: clickToZoomHint,
        });

        houseGroup
          .on('mouseenter', (event: MouseEvent) => {
            wedgePath
              .transition()
              .duration(130)
              .attr('fill', isSelectedHouse ? palette.houseSelected : palette.houseHover);
            positionTooltip(event, houseTooltipPayload());
          })
          .on('mousemove', (event: MouseEvent) => {
            positionTooltip(event, houseTooltipPayload());
          })
          .on('mouseleave', () => {
            wedgePath
              .transition()
              .duration(150)
              .attr('fill', isSelectedHouse ? palette.houseSelected : 'transparent');
            setTooltip(null);
          })
          .on('click', (event: MouseEvent) => {
            event.stopPropagation();
            playSanctuaryTone('card', soundFx);
            setInspector({ kind: 'house', houseNumber: hm.houseNumber });
            zoomToPoint(hm.cx, hm.cy, 1.72);
            setTooltip(null);
          })
          .on('keydown', (event: KeyboardEvent) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              playSanctuaryTone('card', soundFx);
              setInspector({ kind: 'house', houseNumber: hm.houseNumber });
              zoomToPoint(hm.cx, hm.cy, 1.72);
            }
          });

        // Radial cusp divider line
        const [x1, y1] = polarToCartesian(R_ASPECT, startRad);
        const [x2, y2] = polarToCartesian(R_ECLIPTIC, startRad);
        houseGroup
          .append('line')
          .attr('x1', x1)
          .attr('y1', y1)
          .attr('x2', x2)
          .attr('y2', y2)
          .attr('pointer-events', 'none')
          .attr('stroke', isSelectedHouse ? palette.accent : isAngular ? palette.hairlineStrong : palette.hairline)
          .attr('stroke-width', isSelectedHouse ? 1.4 : isAngular ? 1.25 : 0.7)
          .attr('stroke-dasharray', isAngular || isSelectedHouse ? 'none' : '2 3');

        // Roman house numeral near inner rim
        const labelRad = eclipticToSvgRad(hm.cuspLon + 15, chart.ascendantLongitude);
        const [lx, ly] = polarToCartesian(R_HOUSE_INNER + 10, labelRad);
        houseGroup
          .append('text')
          .attr('x', lx)
          .attr('y', ly)
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'central')
          .attr('pointer-events', 'none')
          .attr('font-size', isSelectedHouse ? '10.5px' : '9px')
          .attr('font-weight', isSelectedHouse ? '700' : '500')
          .attr('font-family', 'var(--font-mono)')
          .attr('fill', isSelectedHouse ? palette.accent : palette.textMuted)
          .attr('opacity', isSelectedHouse ? 1 : 0.78)
          .text(hm.roman);
      });

      // Ascendant (AC) & Midheaven (MC) horizon / zenith markers
      const [acX, acY] = polarToCartesian(R_ECLIPTIC + 1, Math.PI);
      housesG
        .append('text')
        .attr('x', acX + 13)
        .attr('y', acY - 7)
        .attr('pointer-events', 'none')
        .attr('font-size', '9.5px')
        .attr('font-weight', '600')
        .attr('font-family', 'var(--font-mono)')
        .attr('fill', palette.accent)
        .text('AC');

      const [mcX, mcY] = polarToCartesian(R_ECLIPTIC - 14, -Math.PI / 2);
      housesG
        .append('text')
        .attr('x', mcX + 6)
        .attr('y', mcY + 3)
        .attr('pointer-events', 'none')
        .attr('font-size', '9.5px')
        .attr('font-weight', '600')
        .attr('font-family', 'var(--font-mono)')
        .attr('fill', palette.accent)
        .text('MC');
    }

    // 7. Planetary Aspect Chord Web
    const bodyMap = new Map(chart.bodies.map((b) => [b.id, b]));
    const aspectLineGen = d3.line<[number, number]>().curve(d3.curveBasis);
    const focusBodyId = inspector.kind === 'planet' ? inspector.bodyId : null;

    if (showAspects) {
      const aspectsG = rootG.append('g');
      chart.aspects.forEach((asp) => {
        const ba = bodyMap.get(asp.bodyA);
        const bb = bodyMap.get(asp.bodyB);
        if (!ba || !bb) return;

        const radA = eclipticToSvgRad(ba.longitude, chart.ascendantLongitude);
        const radB = eclipticToSvgRad(bb.longitude, chart.ascendantLongitude);
        const pA = polarToCartesian(R_ASPECT - 2, radA);
        const pB = polarToCartesian(R_ASPECT - 2, radB);
        const midX = (pA[0] + pB[0]) * 0.16;
        const midY = (pA[1] + pB[1]) * 0.16;

        const isSelectedAspect = inspector.kind === 'aspect' && inspector.aspectId === asp.id;
        const isConnectedToFocus = focusBodyId ? asp.bodyA === focusBodyId || asp.bodyB === focusBodyId : false;
        const strokeColor = palette.aspectColor[asp.harmony];
        const baseWidth = isSelectedAspect ? 2.4 : isConnectedToFocus ? 1.55 : 0.9;
        const baseOpacity = isSelectedAspect ? 1 : isConnectedToFocus ? 0.88 : 0.28;

        const pathEl = aspectsG
          .append('path')
          .attr('d', aspectLineGen([pA, [midX, midY], pB]) || '')
          .attr('fill', 'none')
          .attr('stroke', strokeColor)
          .attr('stroke-width', baseWidth)
          .attr(
            'stroke-dasharray',
            asp.type === 'sextile'
              ? '4 3'
              : asp.type === 'opposition'
              ? '7 3'
              : asp.type === 'square'
              ? '2 2'
              : 'none'
          )
          .attr('stroke-opacity', baseOpacity)
          .style('cursor', 'pointer')
          .on('mouseenter', function (event: MouseEvent) {
            event.stopPropagation();
            d3.select(this).attr('stroke-width', 2.4).attr('stroke-opacity', 1);
            positionTooltip(event, {
              kicker: `${asp.angle}° · ±${asp.orb}°`,
              title: `${ba.symbol} ${ba.name[lang]} ${asp.symbol} ${bb.symbol} ${bb.name[lang]}`,
              meta: asp.label[lang],
            });
          })
          .on('mousemove', function (event: MouseEvent) {
            event.stopPropagation();
            positionTooltip(event, {
              kicker: `${asp.angle}° · ±${asp.orb}°`,
              title: `${ba.symbol} ${ba.name[lang]} ${asp.symbol} ${bb.symbol} ${bb.name[lang]}`,
              meta: asp.label[lang],
            });
          })
          .on('mouseleave', function () {
            d3.select(this).attr('stroke-width', baseWidth).attr('stroke-opacity', baseOpacity);
            setTooltip(null);
          })
          .on('click', (event: MouseEvent) => {
            event.stopPropagation();
            playSanctuaryTone('chime', soundFx);
            setInspector({ kind: 'aspect', aspectId: asp.id });
            setTooltip(null);
          });

        pathEl
          .append('title')
          .text(`${ba.symbol} ${asp.symbol} ${bb.symbol} · ${asp.label[lang]} (${asp.orb}°)`);
      });
    }

    // Center Compass Rose / Natal Reticle
    const centerG = rootG.append('g').attr('pointer-events', 'none');
    centerG
      .append('circle')
      .attr('r', 16)
      .attr('fill', palette.domeInner)
      .attr('stroke', palette.hairlineStrong)
      .attr('stroke-width', 0.9);
    centerG
      .append('line')
      .attr('x1', -6)
      .attr('y1', 0)
      .attr('x2', 6)
      .attr('y2', 0)
      .attr('stroke', palette.accent)
      .attr('stroke-width', 0.9);
    centerG
      .append('line')
      .attr('x1', 0)
      .attr('y1', -6)
      .attr('x2', 0)
      .attr('y2', 6)
      .attr('stroke', palette.accent)
      .attr('stroke-width', 0.9);

    // 8. Collision-Avoidant Natal Planets (rendered above house wedges so clicks stay crisp)
    const angleMap = resolvePlanetAngles(chart.bodies, chart.ascendantLongitude);
    const planetsG = rootG.append('g');

    chart.bodies.forEach((body) => {
      const angles = angleMap.get(body.id);
      if (!angles) return;

      const isSelected = inspector.kind === 'planet' && inspector.bodyId === body.id;
      const bodyColor = isDark ? body.colorDark : body.colorLight;

      const [tickX, tickY] = polarToCartesian(R_ECLIPTIC, angles.trueRad);
      const [stemX, stemY] = polarToCartesian(R_ECLIPTIC - 11, angles.trueRad);
      const [px, py] = polarToCartesian(R_PLANET_RING, angles.displayRad);
      const [aspDotX, aspDotY] = polarToCartesian(R_ASPECT, angles.trueRad);

      const planetAspectCount = chart.aspects.filter(
        (a) => a.bodyA === body.id || a.bodyB === body.id
      ).length;

      const g = planetsG
        .append('g')
        .attr('role', 'button')
        .attr('tabindex', 0)
        .attr(
          'aria-label',
          `${body.name[lang]} ${formatDegMin(body.degreeInSign)} ${body.sign.name[lang]}`
        )
        .style('cursor', 'pointer');

      g.append('polyline')
        .attr('points', `${tickX},${tickY} ${stemX},${stemY} ${px},${py}`)
        .attr('fill', 'none')
        .attr('stroke', isSelected ? bodyColor : palette.hairlineStrong)
        .attr('stroke-width', isSelected ? 1.25 : 0.75)
        .attr('opacity', isSelected ? 0.95 : 0.55);

      g.append('circle')
        .attr('cx', aspDotX)
        .attr('cy', aspDotY)
        .attr('r', isSelected ? 3.2 : 2)
        .attr('fill', bodyColor);

      if (isSelected) {
        g.append('circle')
          .attr('cx', px)
          .attr('cy', py)
          .attr('r', 18)
          .attr('fill', 'none')
          .attr('stroke', bodyColor)
          .attr('stroke-width', 1.1)
          .attr('opacity', 0.78);
      }

      const medallion = g
        .append('circle')
        .attr('cx', px)
        .attr('cy', py)
        .attr('r', isSelected ? 14 : 12.5)
        .attr('fill', palette.planetBg)
        .attr('stroke', bodyColor)
        .attr('stroke-width', isSelected ? 1.9 : 1.25);

      g.append('text')
        .attr('x', px)
        .attr('y', py + 0.5)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'central')
        .attr('pointer-events', 'none')
        .attr('font-size', isSelected ? '14px' : '13px')
        .attr('font-weight', '600')
        .attr('fill', bodyColor)
        .text(body.symbol);

      if (body.retrograde) {
        g.append('text')
          .attr('x', px + 11)
          .attr('y', py + 11)
          .attr('pointer-events', 'none')
          .attr('font-size', '7.5px')
          .attr('font-family', 'var(--font-mono)')
          .attr('fill', palette.textMuted)
          .text('Rx');
      }

      const planetTooltipPayload = () => ({
        kicker: `${body.sign.symbol} ${formatDegMin(body.degreeInSign)} ${body.sign.name[lang]}${body.retrograde ? ' Rx' : ''}`,
        title: `${body.symbol} ${body.name[lang]}`,
        meta: `${HOUSE_MEANINGS[body.house - 1][lang]} · ${planetAspectCount} ${t(lang, {
          th: 'มุมสัมพันธ์',
          ja: 'アスペクト',
          ko: '각도',
          zh: '相位',
          vi: 'góc chiếu',
          hi: 'दृष्टियाँ',
          es: 'aspectos',
          en: 'aspects',
        })}`,
        hint: clickToZoomHint,
      });

      g.on('mouseenter', (event: MouseEvent) => {
        event.stopPropagation();
        medallion.transition().duration(130).attr('r', 15).attr('stroke-width', 2);
        positionTooltip(event, planetTooltipPayload());
      })
        .on('mousemove', (event: MouseEvent) => {
          event.stopPropagation();
          positionTooltip(event, planetTooltipPayload());
        })
        .on('mouseleave', () => {
          medallion
            .transition()
            .duration(130)
            .attr('r', isSelected ? 14 : 12.5)
            .attr('stroke-width', isSelected ? 1.9 : 1.25);
          setTooltip(null);
        })
        .on('click', (event: MouseEvent) => {
          event.stopPropagation();
          playSanctuaryTone('chime', soundFx);
          setInspector({ kind: 'planet', bodyId: body.id });
          zoomToPoint(px, py, 1.55);
          setTooltip(null);
        })
        .on('keydown', (event: KeyboardEvent) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            playSanctuaryTone('chime', soundFx);
            setInspector({ kind: 'planet', bodyId: body.id });
            zoomToPoint(px, py, 1.55);
          }
        });
    });
  }, [
    chart,
    housesMeta,
    starNodesById,
    isDark,
    lang,
    activeSignId,
    inspector,
    selectedBody.sign.id,
    showConstellations,
    showHouses,
    showAspects,
    soundFx,
    onSelectSign,
    positionTooltip,
    zoomToPoint,
  ]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > rect.width * 0.48 || dist < rect.width * 0.04) {
      setPointerCoords(null);
      return;
    }
    const rad = Math.atan2(dy, dx);
    const relDeg = ((((Math.PI - rad) * 180) / Math.PI) % 360 + 360) % 360;
    const eclipticLon = (chart.ascendantLongitude + relDeg) % 360;
    const signIndex = Math.floor(eclipticLon / 30) % 12;
    const sign = WESTERN_SIGNS[signIndex];
    setPointerCoords({
      deg: formatDegMin(eclipticLon % 30),
      signSymbol: sign.symbol,
      signName: sign.name[lang],
    });
  };

  const handleStepHouse = (delta: number) => {
    if (!selectedHouse) return;
    const nextIdx = (selectedHouse.houseNumber - 1 + delta + 12) % 12;
    const nextHouse = housesMeta[nextIdx];
    playSanctuaryTone('card', soundFx);
    setInspector({ kind: 'house', houseNumber: nextHouse.houseNumber });
    zoomToPoint(nextHouse.cx, nextHouse.cy, 1.72);
  };

  const elementEntries: { key: ElementKey; count: number; pct: number }[] = (
    ['fire', 'earth', 'air', 'water'] as ElementKey[]
  ).map((key) => ({
    key,
    count: chart.elements[key],
    pct: Math.round((chart.elements[key] / chart.bodies.length) * 100),
  }));

  return (
    <div className="rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 overflow-hidden">
      {/* Chart Header & Controls Toolbar */}
      <div className="px-5 py-4 sm:px-6 border-b border-stone-200 dark:border-stone-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-stone-500 dark:text-stone-400">
            {t(lang, {
              th: 'แผนที่ดาวกำเนิดแบบโต้ตอบ · ชี้เพื่อดูข้อมูล · คลิกเรือนชะตาหรือดาวฤกษ์เพื่อซูม',
              ja: 'インタラクティブ出生ホロスコープ・ホバーで詳細・クリックでハウス＆恒星へズーム',
              ko: '인터랙티브 출생 천궁도 · 마우스로 정보 확인 · 하우스·별 클릭 시 확대',
              zh: '互動式本命星盤・懸停預覽・點擊宮位或星點縮放解析',
              vi: 'Bản Đồ Sao Tương Tác · Di chuột xem nhanh · Nhấn Nhà hoặc Sao để phóng to',
              hi: 'इंटरैक्टिव जन्म कुंडली · होवर पर विवरण · ज़ूम के लिए भाव या तारे पर क्लिक करें',
              es: 'Carta Natal Interactiva · Pasa el cursor o haz clic en casas y estrellas para acercar',
              en: 'Interactive Natal Chart · Hover for tooltips · Click houses or star nodes to zoom',
            })}
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-stone-900 dark:text-stone-50">
            {inspector.kind === 'house' && selectedHouse
              ? HOUSE_MEANINGS[selectedHouse.houseNumber - 1][lang]
              : inspector.kind === 'star' && selectedStarNode
              ? `${selectedStarNode.star.name || selectedStarNode.star.id} · ${selectedStarNode.constellation.starClusterName[lang]}`
              : activeConstellation.starClusterName[lang]}
          </h3>
        </div>

        {/* Birth Time + Layer Toggles */}
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-300 min-h-[40px]">
            <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <span className="whitespace-nowrap">
              {t(lang, {
                th: 'เวลาเกิด',
                ja: '出生時刻',
                ko: '출생 시각',
                zh: '出生時間',
                vi: 'Giờ sinh',
                hi: 'जन्म समय',
                es: 'Hora natal',
                en: 'Birth time',
              })}
            </span>
            <input
              type="time"
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value || '12:00')}
              aria-label={t(lang, {
                th: 'เวลาเกิด',
                ja: '出生時刻',
                ko: '출생 시각',
                zh: '出生時間',
                vi: 'Giờ sinh',
                hi: 'जन्म समय',
                es: 'Hora de nacimiento',
                en: 'Birth time',
              })}
              className="bg-transparent font-mono-tabular text-stone-900 dark:text-stone-100 focus:outline-none"
            />
          </label>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-stone-100 dark:bg-stone-800/80">
            <button
              type="button"
              onClick={() => setShowConstellations((v) => !v)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                showConstellations
                  ? 'bg-white dark:bg-[#191816] text-stone-900 dark:text-stone-50 shadow-xs'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              {t(lang, {
                th: 'กลุ่มดาว',
                ja: '星座線',
                ko: '별자리선',
                zh: '星圖連線',
                vi: 'Chòm sao',
                hi: 'तारा-चित्र',
                es: 'Constelaciones',
                en: 'Constellations',
              })}
            </button>
            <button
              type="button"
              onClick={() => setShowHouses((v) => !v)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                showHouses
                  ? 'bg-white dark:bg-[#191816] text-stone-900 dark:text-stone-50 shadow-xs'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              {t(lang, {
                th: '12 เรือนชะตา',
                ja: '12ハウス',
                ko: '12하우스',
                zh: '十二宮位',
                vi: '12 Nhà',
                hi: '12 भाव',
                es: '12 Casas',
                en: 'Houses',
              })}
            </button>
            <button
              type="button"
              onClick={() => setShowAspects((v) => !v)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                showAspects
                  ? 'bg-white dark:bg-[#191816] text-stone-900 dark:text-stone-50 shadow-xs'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              {t(lang, {
                th: 'มุมสัมพันธ์ดาว',
                ja: 'アスペクト',
                ko: '행성 각도',
                zh: '行星相位',
                vi: 'Góc Chiếu',
                hi: 'ग्रह दृष्टि',
                es: 'Aspectos',
                en: 'Aspects',
              })}
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Stage: D3 Celestial Wheel (7 cols) + Live Natal Inspector (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Interactive D3 SVG Celestial Stage */}
        <div
          ref={stageWrapRef}
          className="lg:col-span-7 relative bg-[#FAF7F0] dark:bg-[#121110] p-4 sm:p-6 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-stone-800"
        >
          {/* Top HUD: Ascendant + Live Coordinates + Quick Reset Zoom when zoomed */}
          <div className="w-full flex items-center justify-between gap-3 mb-2 text-xs font-mono-tabular text-stone-500 dark:text-stone-400">
            <div className="whitespace-normal leading-snug">
              <span>AC {chart.ascendantSign.symbol} {formatDegMin(chart.ascendantLongitude % 30)}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{chart.ascendantSign.name[lang]}</span>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              {pointerCoords ? (
                <span className="text-[#1E3A8A] dark:text-[#E5C878]">
                  {pointerCoords.signSymbol} {pointerCoords.deg} {pointerCoords.signName}
                </span>
              ) : (
                <span>{Math.round(zoomScale * 100)}%</span>
              )}
              {zoomScale > 1.06 && (
                <button
                  type="button"
                  onClick={handleResetZoom}
                  className="font-sans px-2 py-1 rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#191816] text-[11px] font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap"
                >
                  {t(lang, {
                    th: 'ดูเต็มวง',
                    ja: '全体表示',
                    ko: '전체 보기',
                    zh: '重置視角',
                    vi: 'Toàn vòng',
                    hi: 'पूर्ण चक्र',
                    es: 'Vista completa',
                    en: 'Full wheel',
                  })}
                </button>
              )}
            </div>
          </div>

          {/* Responsive D3 SVG Canvas */}
          <div className="w-full max-w-[540px] aspect-square relative">
            <svg
              ref={svgRef}
              viewBox="-320 -320 640 640"
              className="w-full h-full select-none cursor-crosshair touch-none"
              onPointerMove={handlePointerMove}
              onPointerLeave={() => {
                setPointerCoords(null);
                setTooltip(null);
              }}
              role="img"
              aria-label={t(lang, {
                th: 'แผนที่กลุ่มดาวและดวงชะตากำเนิด',
                ja: '出生ホロスコープと星座チャート',
                ko: '출생 천궁도 및 별자리 차트',
                zh: '本命星盤與星座星圖',
                vi: 'Bản đồ sao bản mệnh và chòm sao',
                hi: 'जन्म कुंडली और नक्षत्र चक्र',
                es: 'Carta astral y mapa de constelaciones',
                en: 'Interactive birth chart and zodiac constellation wheel',
              })}
            >
              <g ref={zoomLayerRef} />
            </svg>
          </div>

          {/* Floating Interactive Hover Tooltip Overlay */}
          {tooltip && (
            <div
              role="tooltip"
              className="pointer-events-none absolute z-20 w-[220px] px-3 py-2.5 rounded-lg bg-white/95 dark:bg-[#1C1A17]/95 border border-stone-300 dark:border-stone-700 shadow-md backdrop-blur-xs transition-opacity duration-150"
              style={{
                left: `${tooltip.x}px`,
                top: `${tooltip.y}px`,
              }}
            >
              <div className="font-mono-tabular text-[11px] text-[#1E3A8A] dark:text-[#E5C878] whitespace-normal leading-snug">
                {tooltip.kicker}
              </div>
              <div className="text-xs font-semibold text-stone-900 dark:text-stone-50 mt-0.5 leading-snug">
                {tooltip.title}
              </div>
              <div className="text-[11px] text-stone-600 dark:text-stone-300 mt-0.5 leading-snug">
                {tooltip.meta}
              </div>
              {tooltip.hint && (
                <div className="text-[10px] text-stone-400 dark:text-stone-500 mt-1.5 pt-1 border-t border-stone-200/70 dark:border-stone-800">
                  {tooltip.hint}
                </div>
              )}
            </div>
          )}

          {/* Bottom Controls Row: Legend & Zoom */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-stone-200/80 dark:border-stone-800/80">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-[#0F766E] dark:bg-[#34D399] inline-block" aria-hidden="true" />
                {t(lang, { th: '△ ⚹ กลมกลืน', ja: '△ ⚹ 調和', ko: '△ ⚹ 조화', zh: '△ ⚹ 和諧', vi: '△ ⚹ Hài hòa', hi: '△ ⚹ शुभ', es: '△ ⚹ Armonía', en: '△ ⚹ Harmony' })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-[#B45309] dark:bg-[#E5C878] inline-block" aria-hidden="true" />
                {t(lang, { th: '☌ กุมรวมพลัง', ja: '☌ 合', ko: '☌ 합', zh: '☌ 合相', vi: '☌ Trùng tụ', hi: '☌ युति', es: '☌ Fusión', en: '☌ Fusion' })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 border-t border-dashed border-[#B91C1C] dark:border-[#F87171] inline-block" aria-hidden="true" />
                {t(lang, { th: '□ ☍ เติบโต', ja: '□ ☍ 成長', ko: '□ ☍ 성장', zh: '□ ☍ 動能', vi: '□ ☍ Bứt phá', hi: '□ ☍ विकास', es: '□ ☍ Impulso', en: '□ ☍ Growth' })}
              </span>
            </div>

            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleZoomBy(1.25)}
                aria-label={t(lang, { th: 'ขยายแผนที่ดาว', ja: '拡大', ko: '확대', zh: '放大', vi: 'Phóng to', hi: 'ज़ूम इन', es: 'Acercar', en: 'Zoom in' })}
                className="p-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191816] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleZoomBy(0.8)}
                aria-label={t(lang, { th: 'ย่อแผนที่ดาว', ja: '縮小', ko: '축소', zh: '縮小', vi: 'Thu nhỏ', hi: 'ज़ूम आउट', es: 'Alejar', en: 'Zoom out' })}
                className="p-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191816] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                aria-label={t(lang, { th: 'รีเซ็ตมุมมอง', ja: 'リセット', ko: '초기화', zh: '重設視角', vi: 'Đặt lại', hi: 'रीसेट', es: 'Restablecer', en: 'Reset view' })}
                className="p-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191816] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Live Natal Inspector (Supports Planet, Aspect, Zodiac House, & Constellation Star Node) */}
        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-6">
          {/* 1-Tap Planet Selector Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span>
                {t(lang, {
                  th: 'แตะดาว เรือนชะตา หรือดาวฤกษ์บนแผนที่',
                  ja: '天体・ハウス・恒星を選んで詳細を見る',
                  ko: '행성 · 하우스 · 항성을 선택해 상세 보기',
                  zh: '點選星體、宮位或星座星點查看解析',
                  vi: 'Chọn hành tinh, nhà hoặc ngôi sao để xem',
                  hi: 'ग्रह, भाव या तारे पर टैप कर विवरण देखें',
                  es: 'Explora planetas, casas o estrellas',
                  en: 'Inspect planets, houses, or star nodes',
                })}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {chart.bodies.map((body) => {
                const active = inspector.kind === 'planet' && inspector.bodyId === body.id;
                return (
                  <button
                    key={body.id}
                    type="button"
                    onClick={() => {
                      playSanctuaryTone('card', soundFx);
                      setInspector({ kind: 'planet', bodyId: body.id });
                    }}
                    className={`px-2.5 py-2 rounded-lg border text-left transition-colors min-h-[42px] flex items-center justify-between gap-1.5 ${
                      active
                        ? 'border-[#1E3A8A] dark:border-[#C6A052] bg-[#F7F4EE] dark:bg-[#22201C] text-stone-900 dark:text-stone-50'
                        : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-[#1E1C1A]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="text-sm leading-none shrink-0"
                        style={{ color: isDark ? body.colorDark : body.colorLight }}
                      >
                        {body.symbol}
                      </span>
                      <span className="text-[12px] sm:text-[13px] font-medium whitespace-normal leading-snug">{body.name[lang]}</span>
                    </span>
                    <span className="text-xs text-stone-400 dark:text-stone-500 shrink-0">
                      {body.sign.symbol}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Context-Sensitive Detail Panel: House / Star Node / Aspect / Planet */}
          <div className="pt-5 border-t border-stone-200 dark:border-stone-800 space-y-3">
            {inspector.kind === 'house' && selectedHouse ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs text-[#1E3A8A] dark:text-[#E5C878] font-medium">
                    {t(lang, {
                      th: `เรือนชะตาที่ ${selectedHouse.houseNumber}`,
                      ja: `第${selectedHouse.houseNumber}ハウス`,
                      ko: `${selectedHouse.houseNumber}하우스 상세`,
                      zh: `第 ${selectedHouse.houseNumber} 宮位詳解`,
                      vi: `Chi Tiết Nhà ${selectedHouse.houseNumber}`,
                      hi: `भाव ${selectedHouse.houseNumber} विवरण`,
                      es: `Casa ${selectedHouse.roman}`,
                      en: `Zodiac House ${selectedHouse.roman}`,
                    })}
                    <span className="mx-1.5 text-stone-400" aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-stone-500 dark:text-stone-400 font-normal">
                      {selectedHouse.cuspSign.symbol} {formatDegMin(selectedHouse.cuspDegInSign)} {selectedHouse.cuspSign.name[lang]}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStepHouse(-1)}
                      aria-label={t(lang, { th: 'เรือนก่อนหน้า', ja: '前のハウス', ko: '이전 하우스', zh: '上一宮位', vi: 'Nhà trước', hi: 'पिछला भाव', es: 'Casa anterior', en: 'Previous house' })}
                      className="p-1.5 rounded-md border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 min-h-[32px] min-w-[32px] flex items-center justify-center"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepHouse(1)}
                      aria-label={t(lang, { th: 'เรือนถัดไป', ja: '次のハウス', ko: '다음 하우스', zh: '下一宮位', vi: 'Nhà tiếp theo', hi: 'अगला भाव', es: 'Casa siguiente', en: 'Next house' })}
                      className="p-1.5 rounded-md border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 min-h-[32px] min-w-[32px] flex items-center justify-center"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h4 className="font-display text-xl font-semibold text-stone-900 dark:text-stone-50">
                  {HOUSE_MEANINGS[selectedHouse.houseNumber - 1][lang]}
                </h4>

                <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                  {HOUSE_GUIDANCE[selectedHouse.houseNumber - 1][lang]}
                </p>

                <div className="pt-2 space-y-2">
                  <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                    {t(lang, {
                      th: 'ดาวที่สถิตในเรือนนี้',
                      ja: 'このハウスにある天体',
                      ko: '이 하우스에 위치한 행성',
                      zh: '落入此宮位的本命星體',
                      vi: 'Hành tinh nằm trong nhà này',
                      hi: 'इस भाव में स्थित ग्रह',
                      es: 'Planetas en esta casa',
                      en: 'Natal planets in this house',
                    })}
                  </div>
                  {selectedHouse.residents.length === 0 ? (
                    <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                      {t(lang, {
                        th: `ไม่มีดาวสถิตโดยตรง พลังงานเรือนนี้เดินตามธรรมชาติของ${selectedHouse.cuspSign.name.th}อย่างโปร่งเบา`,
                        ja: `滞在天体はなく、起点の${selectedHouse.cuspSign.name.ja}の性質が澄んだ形で流れます。`,
                        ko: `직접 머무는 행성은 없으며, 시작점인 ${selectedHouse.cuspSign.name.ko}의 기운이 자연스럽게 흐릅니다.`,
                        zh: `此宮位無行星直接落入，由宮頭${selectedHouse.cuspSign.name.zh}的清朗特質溫和引領。`,
                        vi: `Không có hành tinh trực tiếp; dòng chảy của nhà này đi theo năng lượng ${selectedHouse.cuspSign.name.vi}.`,
                        hi: `इस भाव में कोई ग्रह नहीं है; यहाँ ${selectedHouse.cuspSign.name.hi} की सहज ऊर्जा मार्गदर्शक है।`,
                        es: `Sin planetas directos; esta casa fluye con la energía natural de ${selectedHouse.cuspSign.name.es}.`,
                        en: `No natal planets sit directly here; this area flows smoothly under the guidance of ${selectedHouse.cuspSign.name.en}.`,
                      })}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedHouse.residents.map((res) => (
                        <button
                          key={res.id}
                          type="button"
                          onClick={() => {
                            playSanctuaryTone('chime', soundFx);
                            setInspector({ kind: 'planet', bodyId: res.id });
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-[#1E1C1A] text-xs text-stone-800 dark:text-stone-200 inline-flex items-center gap-1.5 min-h-[36px]"
                        >
                          <span style={{ color: isDark ? res.colorDark : res.colorLight }}>
                            {res.symbol}
                          </span>
                          <span>{res.name[lang]}</span>
                          <span className="font-mono-tabular text-stone-400">
                            {formatDegMin(res.degreeInSign)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-1 flex items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSign(selectedHouse.cuspSign.id);
                      playSanctuaryTone('card', soundFx);
                    }}
                    className="font-medium text-[#1E3A8A] dark:text-[#E5C878] hover:underline"
                  >
                    {t(lang, {
                      th: `อ่านคำทำนาย${selectedHouse.cuspSign.name.th}`,
                      ja: `${selectedHouse.cuspSign.name.ja}の運勢を見る`,
                      ko: `${selectedHouse.cuspSign.name.ko} 운세 보기`,
                      zh: `查看${selectedHouse.cuspSign.name.zh}運勢`,
                      vi: `Xem luận giải ${selectedHouse.cuspSign.name.vi}`,
                      hi: `${selectedHouse.cuspSign.name.hi} राशिफल देखें`,
                      es: `Ver lectura de ${selectedHouse.cuspSign.name.es}`,
                      en: `Read ${selectedHouse.cuspSign.name.en} forecast`,
                    })}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetZoom}
                    className="text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200"
                  >
                    {t(lang, { th: 'รีเซ็ตซูม', ja: 'ズーム解除', ko: '확대 초기화', zh: '重置縮放', vi: 'Đặt lại zoom', hi: 'ज़ूम रीसेट', es: 'Restablecer zoom', en: 'Reset zoom' })}
                  </button>
                </div>
              </div>
            ) : inspector.kind === 'star' && selectedStarNode ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-xs text-[#1E3A8A] dark:text-[#E5C878] font-medium">
                    {selectedStarNode.sign.symbol} {selectedStarNode.sign.name[lang]}
                    <span className="mx-1.5 text-stone-400" aria-hidden="true">·</span>
                    {ELEMENT_LABELS[selectedStarNode.constellation.element][lang]}
                  </div>
                  <span className="font-mono-tabular text-xs text-stone-500 dark:text-stone-400">
                    {formatDegMin(selectedStarNode.longitude % 30)} · mag {selectedStarNode.star.mag.toFixed(1)}
                  </span>
                </div>

                <h4 className="font-display text-xl font-semibold text-stone-900 dark:text-stone-50">
                  {selectedStarNode.star.name || selectedStarNode.star.id}
                </h4>

                <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                  {getStarNodeGuidance(
                    selectedStarNode.constellation.element,
                    selectedStarNode.star.mag >= 2.5
                  )[lang]}
                </p>

                {/* Sibling Stars in Same Constellation (click to glide along constellation!) */}
                <div className="pt-2 space-y-2">
                  <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                    {t(lang, {
                      th: 'ดาวฤกษ์ในกลุ่มดาวเดียวกัน (แตะเพื่อเลื่อนซูม)',
                      ja: '同じ星座の星ノード（クリックで移動）',
                      ko: '같은 별자리의 항성 (클릭하여 이동)',
                      zh: '同星座星點（點擊平滑切換縮放）',
                      vi: 'Các sao cùng chòm sao (chạm để chuyển góc nhìn)',
                      hi: 'इसी नक्षत्र के अन्य तारे (ज़ूम हेतु टैप करें)',
                      es: 'Estrellas de esta constelación (toca para enfocar)',
                      en: 'Stars in this constellation (click to glide)',
                    })}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStarNode.constellation.stars.map((st) => {
                      const stNode = starNodesById.get(st.id);
                      const isCurr = st.id === selectedStarNode.star.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            if (!stNode) return;
                            playSanctuaryTone('chime', soundFx);
                            setInspector({
                              kind: 'star',
                              starId: st.id,
                              signId: selectedStarNode.sign.id,
                            });
                            zoomToPoint(stNode.x, stNode.y, 2.05);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs transition-colors min-h-[34px] ${
                            isCurr
                              ? 'border-[#1E3A8A] dark:border-[#C6A052] bg-[#F7F4EE] dark:bg-[#22201C] text-stone-900 dark:text-stone-50 font-medium'
                              : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-[#1E1C1A]'
                          }`}
                        >
                          {st.name || st.id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-1 flex items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSign(selectedStarNode.sign.id);
                      playSanctuaryTone('card', soundFx);
                    }}
                    className="font-medium text-[#1E3A8A] dark:text-[#E5C878] hover:underline"
                  >
                    {t(lang, {
                      th: `เลือก${selectedStarNode.sign.name.th}เป็นราศีหลัก`,
                      ja: `${selectedStarNode.sign.name.ja}のリーディングへ`,
                      ko: `${selectedStarNode.sign.name.ko} 운세에 적용`,
                      zh: `切換至${selectedStarNode.sign.name.zh}運勢`,
                      vi: `Đọc luận giải ${selectedStarNode.sign.name.vi}`,
                      hi: `${selectedStarNode.sign.name.hi} राशिफल चुनें`,
                      es: `Leer pronóstico de ${selectedStarNode.sign.name.es}`,
                      en: `Focus ${selectedStarNode.sign.name.en} reading`,
                    })}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetZoom}
                    className="text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200"
                  >
                    {t(lang, { th: 'รีเซ็ตซูม', ja: 'ズーム解除', ko: '확대 초기화', zh: '重置縮放', vi: 'Đặt lại zoom', hi: 'ज़ूम रीसेट', es: 'Restablecer zoom', en: 'Reset zoom' })}
                  </button>
                </div>
              </div>
            ) : inspector.kind === 'aspect' && selectedAspect ? (
              (() => {
                const bA = chart.bodies.find((b) => b.id === selectedAspect.bodyA);
                const bB = chart.bodies.find((b) => b.id === selectedAspect.bodyB);
                return (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                      <span>{selectedAspect.label[lang]}</span>
                      <span className="font-mono-tabular">
                        {selectedAspect.angle}° · ±{selectedAspect.orb}°
                      </span>
                    </div>
                    <div className="font-display text-xl font-semibold text-stone-900 dark:text-stone-50">
                      {bA?.symbol} {bA?.name[lang]} {selectedAspect.symbol} {bB?.symbol} {bB?.name[lang]}
                    </div>
                    <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                      {selectedAspect.meaning[lang]}
                    </p>
                    <button
                      type="button"
                      onClick={() => setInspector({ kind: 'planet', bodyId: selectedAspect.bodyA })}
                      className="text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878] hover:underline"
                    >
                      {t(lang, {
                        th: 'กลับไปดูรายละเอียดดาว',
                        ja: '天体の詳細に戻る',
                        ko: '행성 상세 보기로 돌아가기',
                        zh: '返回星體詳情',
                        vi: 'Quay lại chi tiết hành tinh',
                        hi: 'ग्रह विवरण पर लौटें',
                        es: 'Volver al detalle del planeta',
                        en: 'Back to planet details',
                      })}
                    </button>
                  </div>
                );
              })()
            ) : (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-2xl leading-none"
                      style={{ color: isDark ? selectedBody.colorDark : selectedBody.colorLight }}
                    >
                      {selectedBody.symbol}
                    </span>
                    <h4 className="font-display text-xl font-semibold text-stone-900 dark:text-stone-50">
                      {selectedBody.name[lang]} · {selectedBody.sign.name[lang]}
                    </h4>
                  </div>
                  <span className="font-mono-tabular text-xs text-stone-500 dark:text-stone-400">
                    {selectedBody.sign.symbol} {formatDegMin(selectedBody.degreeInSign)}
                    {selectedBody.retrograde ? ' Rx' : ''}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-stone-500 dark:text-stone-400">
                  <button
                    type="button"
                    onClick={() => {
                      const house = housesMeta[selectedBody.house - 1];
                      if (!house) return;
                      playSanctuaryTone('card', soundFx);
                      setInspector({ kind: 'house', houseNumber: house.houseNumber });
                      zoomToPoint(house.cx, house.cy, 1.72);
                    }}
                    className="text-[#1E3A8A] dark:text-[#E5C878] hover:underline text-left"
                  >
                    {HOUSE_MEANINGS[selectedBody.house - 1][lang]}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>{ELEMENT_LABELS[selectedBody.element][lang]}</span>
                </div>

                <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                  {selectedBody.role[lang]}
                </p>

                {/* Active Aspects for Selected Planet */}
                <div className="pt-2 space-y-2">
                  <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                    {t(lang, {
                      th: 'มุมสัมพันธ์หลักของดาวดวงนี้',
                      ja: 'この天体の主要アスペクト',
                      ko: '이 행성의 주요 각도',
                      zh: '此星體的主要相位',
                      vi: 'Các góc chiếu chính',
                      hi: 'इस ग्रह की प्रमुख दृष्टियाँ',
                      es: 'Aspectos activos',
                      en: 'Active natal aspects',
                    })}
                  </div>
                  {relatedAspects.length === 0 ? (
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      {t(lang, {
                        th: 'ดาวดวงนี้ส่งพลังอย่างอิสระและเด่นชัดเป็นเอกเทศในดวงกำเนิดของคุณ',
                        ja: 'この天体は独立して澄んだ輝きを放っています。',
                        ko: '이 행성은 독립적이고 순수한 에너지로 작용합니다.',
                        zh: '此星體在星盤中獨立閃耀，展現純粹不受干擾的特質。',
                        vi: 'Hành tinh này tỏa năng lượng độc lập và thuần khiết trong bản đồ sao.',
                        hi: 'यह ग्रह आपकी कुंडली में स्वतंत्र और स्पष्ट प्रभाव रखता है।',
                        es: 'Este cuerpo brilla de forma independiente y pura en tu carta.',
                        en: 'This planet shines independently as an unaspected, pure signature in your chart.',
                      })}
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {relatedAspects.slice(0, 4).map((asp) => {
                        const otherId = asp.bodyA === selectedBody.id ? asp.bodyB : asp.bodyA;
                        const other = chart.bodies.find((b) => b.id === otherId);
                        if (!other) return null;
                        return (
                          <button
                            key={asp.id}
                            type="button"
                            onClick={() => {
                              playSanctuaryTone('chime', soundFx);
                              setInspector({ kind: 'aspect', aspectId: asp.id });
                            }}
                            className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-[#1E1C1A] transition-colors flex items-center justify-between gap-2 text-left text-xs min-h-[38px]"
                          >
                            <span className="text-stone-800 dark:text-stone-200 whitespace-normal leading-snug">
                              {selectedBody.symbol} {asp.symbol} {other.symbol} {other.name[lang]}
                              <span className="text-stone-400 dark:text-stone-500 ml-1.5">
                                {asp.label[lang]}
                              </span>
                            </span>
                            <span className="font-mono-tabular text-stone-500 dark:text-stone-400 shrink-0">
                              ±{asp.orb}°
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 4-Element Balance Footer */}
          <div className="pt-5 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>
                {t(lang, {
                  th: 'สมดุลธาตุในแผนที่ดาวกำเนิด',
                  ja: 'ネイタル4元素バランス',
                  ko: '출생 차트 4원소 균형',
                  zh: '本命盤四元素能量分佈',
                  vi: 'Cân Bằng 4 Nguyên Tố Bản Mệnh',
                  hi: 'जन्म कुंडली में 4 तत्वों का संतुलन',
                  es: 'Balance de los 4 Elementos',
                  en: 'Natal Elemental Balance',
                })}
              </span>
              <span className="font-medium text-stone-800 dark:text-stone-200">
                {ELEMENT_LABELS[chart.dominantElement][lang]}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {elementEntries.map(({ key, count, pct }) => (
                <div key={key} className="space-y-1">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-stone-600 dark:text-stone-400 whitespace-normal leading-snug">
                      {ELEMENT_LABELS[key][lang]}
                    </span>
                    <span className="font-mono-tabular font-medium text-stone-900 dark:text-stone-100">
                      {count}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        key === 'fire'
                          ? 'bg-amber-600 dark:bg-amber-400'
                          : key === 'earth'
                          ? 'bg-emerald-700 dark:bg-emerald-400'
                          : key === 'air'
                          ? 'bg-[#1E3A8A] dark:bg-sky-400'
                          : 'bg-indigo-700 dark:bg-violet-400'
                      }`}
                      style={{ width: `${Math.max(pct, count > 0 ? 12 : 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
