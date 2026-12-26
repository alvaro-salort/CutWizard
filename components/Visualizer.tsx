import React, { useState, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCw,
  Scissors,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Play,
} from 'lucide-react';
import { Board, PlacedPiece, GuillotineCut, Rect, Language } from '../types';
import { TRANSLATIONS } from '../services/i18n';
import { Card, CardHeader, Button, IconButton } from './ui';

interface VisualizerProps {
  board: Board;
  darkMode: boolean;
  lang: Language;
  hoveredPieceId: string | null;
  onHoverPiece: (id: string | null) => void;
  lockedPieceIds?: Set<string>;
}

const CUTS_PREVIEW_LIMIT = 12;

const fitText = (text: string, maxChars: number): string => {
  if (maxChars <= 1) return '';
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(1, maxChars - 1))}…`;
};

export const Visualizer: React.FC<VisualizerProps> = ({
  board,
  darkMode,
  lang,
  hoveredPieceId,
  onHoverPiece,
  lockedPieceIds,
}) => {
  const t = TRANSLATIONS[lang];
  const { width, height, placedPieces, freeRects, cuts, trimMargin = 0 } = board;

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const [activePiece, setActivePiece] = useState<PlacedPiece | null>(null);
  const [showCutLines, setShowCutLines] = useState(true);
  const [viewRotated, setViewRotated] = useState(false);
  const [hoveredCutStep, setHoveredCutStep] = useState<number | null>(null);
  const [activeCutStep, setActiveCutStep] = useState<number | null>(null);
  const [sequenceExpanded, setSequenceExpanded] = useState(false);
  const [showAllCuts, setShowAllCuts] = useState(false);

  useEffect(() => {
    if (activeCutStep !== null && activeCutStep > cuts.length) {
      setActiveCutStep(cuts.length > 0 ? cuts.length : null);
    }
  }, [cuts.length, activeCutStep]);

  const usefulOffcuts = freeRects
    .filter((r) => r.w >= 300 && r.h >= 300)
    .sort((a, b) => b.w * b.h - a.w * a.h);

  const viewW = viewRotated ? height : width;
  const viewH = viewRotated ? width : height;

  const mapRect = <T extends Rect>(r: T): T =>
    viewRotated
      ? { ...r, x: height - (r.y + r.h), y: r.x, w: r.h, h: r.w }
      : r;

  const mapCut = (c: GuillotineCut): GuillotineCut =>
    viewRotated
      ? {
          ...c,
          x1: height - c.y1,
          y1: c.x1,
          x2: height - c.y2,
          y2: c.x2,
          orientation: c.orientation === 'H' ? 'V' : 'H',
        }
      : c;

  const handleZoomIn = () =>
    setZoom((z) => Math.min(4, Math.round((z + 0.25) * 100) / 100));
  const handleZoomOut = () =>
    setZoom((z) => {
      const next = Math.max(1, Math.round((z - 0.25) * 100) / 100);
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleStartGuided = () => {
    if (cuts.length === 0) return;
    setShowCutLines(true);
    setSequenceExpanded(true);
    setActiveCutStep(1);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || zoom <= 1) return;
    setIsPanning(true);
    setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPanning) return;
    setPan({
      x: e.clientX - startPan.x,
      y: e.clientY - startPan.y,
    });
  };

  const handlePointerUp = () => {
    setIsPanning(false);
  };

  const maxDim = Math.max(viewW, viewH);
  const baseFontSize = Math.max(16, Math.round(maxDim / 55));
  const strokeWidth = Math.max(1, Math.round(maxDim / 1000));
  const textColor = darkMode ? '#f8fafc' : '#0f172a';
  const bgBadge = darkMode ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.9)';
  const grainStroke = darkMode ? '#ffffff' : '#0f172a';

  const highlightedCutStep = hoveredCutStep ?? activeCutStep;
  const activeCut = activeCutStep !== null ? cuts.find((c) => c.step === activeCutStep) || null : null;

  const renderPieceLabels = (p: PlacedPiece) => {
    const { x, y, w, h, partNumber, name } = p;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const isVertical = h > w;
    const longSide = Math.max(w, h);
    const shortSide = Math.min(w, h);
    const rawName = name?.trim() || '';
    const baseLabel = rawName ? `#${partNumber} ${rawName}` : `#${partNumber}`;
    const dimsText = `${Math.round(w)}×${Math.round(h)}`;

    if (shortSide < baseFontSize * 1.8 || longSide < baseFontSize * 2.4) {
      if (shortSide < baseFontSize * 0.95 || longSide < baseFontSize * 1.2) return null;
      const tinyFont = Math.min(baseFontSize * 0.68, shortSide * 0.5);
      const pillText = `#${partNumber}`;
      const pillW = Math.min(w * 0.88, pillText.length * tinyFont * 0.62 + tinyFont * 0.8);
      const pillH = tinyFont * 1.45;
      return (
        <g className="pointer-events-none select-none">
          <rect
            x={cx - pillW / 2}
            y={cy - pillH / 2}
            width={pillW}
            height={pillH}
            rx={4}
            fill={bgBadge}
          />
          <text
            x={cx}
            y={cy}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={tinyFont}
            fontWeight="700"
            fill={textColor}
          >
            {pillText}
          </text>
        </g>
      );
    }

    if (shortSide < baseFontSize * 4.6 || longSide < baseFontSize * 5.0) {
      const stripFont = Math.min(baseFontSize * 0.76, shortSide * 0.42);
      const safeSpan = longSide * 0.88;
      const maxChars = Math.max(3, Math.floor(safeSpan / (stripFont * 0.54)));

      const fullWithDims = `${baseLabel} (${dimsText})`;
      const numberWithDims = `#${partNumber} (${dimsText})`;
      let display = fullWithDims;
      if (fullWithDims.length > maxChars) {
        const availableNameChars = maxChars - numberWithDims.length - 1;
        if (rawName && availableNameChars >= 5) {
          display = `#${partNumber} ${fitText(rawName, availableNameChars)} (${dimsText})`;
        } else if (numberWithDims.length <= maxChars) {
          display = numberWithDims;
        } else {
          display = `#${partNumber}`;
        }
      }

      const pillW = Math.min(safeSpan, display.length * stripFont * 0.55 + stripFont * 0.9);
      const pillH = stripFont * 1.55;

      return (
        <g
          className="pointer-events-none select-none"
          transform={isVertical ? `rotate(-90, ${cx}, ${cy})` : undefined}
        >
          <rect
            x={cx - pillW / 2}
            y={cy - pillH / 2}
            width={pillW}
            height={pillH}
            rx={5}
            fill={bgBadge}
          />
          <text
            x={cx}
            y={cy}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={stripFont}
            fontWeight="700"
            fill={textColor}
          >
            {display}
          </text>
        </g>
      );
    }

    const dimFont = baseFontSize * 0.8;
    const dimPillH = baseFontSize * 1.08;
    const wText = String(Math.round(w));
    const hText = String(Math.round(h));
    const wPillW = wText.length * dimFont * 0.65 + dimFont * 0.6;
    const hPillH = hText.length * dimFont * 0.65 + dimFont * 0.6;

    const centerFont = baseFontSize * 0.78;
    const safeSpan = (isVertical ? h : w) - baseFontSize * 3.1;
    const maxChars = Math.max(4, Math.floor((safeSpan * 0.9) / (centerFont * 0.54)));
    const centerLabel = fitText(baseLabel, maxChars);
    const centerPillW = Math.min(
      safeSpan,
      centerLabel.length * centerFont * 0.55 + centerFont * 0.95
    );
    const centerPillH = centerFont * 1.58;

    return (
      <g className="pointer-events-none select-none">
        <rect
          x={cx - wPillW / 2}
          y={y + baseFontSize * 0.25}
          width={wPillW}
          height={dimPillH}
          rx={4}
          fill={bgBadge}
        />
        <text
          x={cx}
          y={y + baseFontSize * 0.25 + dimPillH / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={dimFont}
          fontWeight="600"
          fill={textColor}
        >
          {wText}
        </text>

        <rect
          x={x + baseFontSize * 0.25}
          y={cy - hPillH / 2}
          width={dimPillH}
          height={hPillH}
          rx={4}
          fill={bgBadge}
        />
        <text
          x={x + baseFontSize * 0.25 + dimPillH / 2}
          y={cy}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={dimFont}
          fontWeight="600"
          fill={textColor}
          transform={`rotate(-90, ${x + baseFontSize * 0.25 + dimPillH / 2}, ${cy})`}
        >
          {hText}
        </text>

        <g transform={isVertical ? `rotate(-90, ${cx}, ${cy})` : undefined}>
          <rect
            x={cx - centerPillW / 2}
            y={cy - centerPillH / 2}
            width={centerPillW}
            height={centerPillH}
            rx={6}
            fill={bgBadge}
          />
          <text
            x={cx}
            y={cy}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={centerFont}
            fontWeight="700"
            fill={textColor}
          >
            {centerLabel}
          </text>
        </g>
      </g>
    );
  };

  const renderOffcutLabel = (x: number, y: number, w: number, h: number) => {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const isVertical = h > w * 1.35 && w < baseFontSize * 6;
    const fontSize = Math.min(baseFontSize * 0.82, Math.min(w, h) * 0.22);
    const label = `${Math.round(w)} × ${Math.round(h)}`;

    return (
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight="600"
        fill={darkMode ? '#6ee7b7' : '#047857'}
        opacity={0.9}
        transform={isVertical ? `rotate(-90, ${cx}, ${cy})` : undefined}
        className="pointer-events-none select-none"
      >
        {label}
      </text>
    );
  };

  const hasMoreCuts = cuts.length > CUTS_PREVIEW_LIMIT;

  return (
    <Card className="p-3.5 sm:p-4 print:shadow-none print:border-gray-800 print:break-inside-avoid">
      <CardHeader
        as="h3"
        title={`${t.boardLabel} #${board.id}`}
        className="mb-3 pb-2.5"
        meta={
          <span className="inline-flex flex-wrap items-center gap-2.5">
            <span>
              {width} × {height} mm
            </span>
            {trimMargin > 0 && (
              <span className="text-amber-700 dark:text-amber-300">
                {t.trimBadge} {trimMargin} mm
              </span>
            )}
          </span>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {board.efficiency.toFixed(1)}% {t.usedLabel}
            </span>

            <div className="no-print flex items-center gap-0.5 p-0.5 bg-gray-100 dark:bg-gray-900/60 rounded-xl">
              <IconButton
                label={showCutLines ? t.hideCuts : t.showCuts}
                aria-pressed={showCutLines}
                onClick={() => setShowCutLines((v) => !v)}
                className={
                  showCutLines
                    ? 'text-rose-600 bg-rose-50 hover:bg-rose-100 dark:text-rose-300 dark:bg-rose-900/40 dark:hover:bg-rose-900/60'
                    : ''
                }
              >
                <Scissors className="w-4 h-4" aria-hidden="true" />
              </IconButton>
              <IconButton
                label={t.rotateView}
                aria-pressed={viewRotated}
                onClick={() => setViewRotated((v) => !v)}
                className={
                  viewRotated
                    ? 'text-blue-600 bg-blue-50 hover:bg-blue-100 dark:text-blue-300 dark:bg-blue-900/40 dark:hover:bg-blue-900/60'
                    : ''
                }
              >
                <RotateCw className="w-4 h-4" aria-hidden="true" />
              </IconButton>
              <span
                aria-hidden="true"
                className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-0.5"
              />
              <IconButton label={t.zoomIn} onClick={handleZoomIn}>
                <ZoomIn className="w-4 h-4" aria-hidden="true" />
              </IconButton>
              <IconButton label={t.zoomOut} onClick={handleZoomOut} disabled={zoom <= 1}>
                <ZoomOut className="w-4 h-4" aria-hidden="true" />
              </IconButton>
              <span className="px-1.5 text-xs font-semibold tabular-nums text-gray-700 dark:text-gray-200 min-w-[3.25rem] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <IconButton label={t.resetView} onClick={handleResetZoom} disabled={zoom <= 1}>
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              </IconButton>
            </div>
          </div>
        }
      />

      {/* Responsive SVG Canvas */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative w-full rounded-xl overflow-hidden select-none transition-colors duration-200 bg-gray-100 dark:bg-gray-900 ${
          zoom > 1 ? 'cursor-grab active:cursor-grabbing touch-none' : 'touch-pan-y'
        }`}
      >
        {/* Hover Tooltip */}
        {activePiece && (
          <div className="no-print absolute bottom-2.5 left-2.5 z-10 p-2.5 bg-gray-900/95 text-white text-xs rounded-xl shadow-lg backdrop-blur-md pointer-events-none flex items-center gap-3">
            <div>
              <div className="font-semibold text-blue-300">
                #{activePiece.partNumber} {activePiece.name}
              </div>
              <div className="text-gray-300 text-xs tabular-nums">
                {t.measuresLabel}:{' '}
                <strong>
                  {activePiece.w} × {activePiece.h} mm
                </strong>
              </div>
            </div>
            {activePiece.isRotated && (
              <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                <RotateCw className="w-3 h-3" aria-hidden="true" />
                <span>{t.rotated90}</span>
              </span>
            )}
          </div>
        )}

        {/* Transformable SVG Canvas */}
        <div
          className="p-2.5 sm:p-4 flex items-center justify-center"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isPanning ? 'none' : 'transform 0.15s ease-out',
          }}
        >
          <svg
            viewBox={`0 0 ${viewW} ${viewH}`}
            className="w-full h-auto block max-h-[520px]"
            style={{ aspectRatio: `${viewW} / ${viewH}` }}
          >
            <defs>
              <pattern
                id={`waste-pattern-${board.id}`}
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="20"
                  stroke={darkMode ? '#334155' : '#e2e8f0'}
                  strokeWidth="1.5"
                />
              </pattern>
              <pattern
                id={`grain-h-${board.id}`}
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="0"
                  y1="12"
                  x2="24"
                  y2="12"
                  stroke={grainStroke}
                  strokeOpacity="0.11"
                  strokeWidth="1.5"
                />
              </pattern>
              <pattern
                id={`grain-v-${board.id}`}
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="12"
                  y1="0"
                  x2="12"
                  y2="24"
                  stroke={grainStroke}
                  strokeOpacity="0.11"
                  strokeWidth="1.5"
                />
              </pattern>
            </defs>

            {/* Sheet Background */}
            <rect
              x="0"
              y="0"
              width={viewW}
              height={viewH}
              fill={darkMode ? '#1e293b' : '#ffffff'}
              stroke={darkMode ? '#475569' : '#cbd5e1'}
              strokeWidth={strokeWidth * 2}
              rx={2}
            />

            {/* Trim Margin */}
            {trimMargin > 0 && (
              <rect
                x={trimMargin}
                y={trimMargin}
                width={Math.max(0, viewW - trimMargin * 2)}
                height={Math.max(0, viewH - trimMargin * 2)}
                fill="none"
                stroke={darkMode ? '#64748b' : '#94a3b8'}
                strokeWidth={strokeWidth}
                strokeDasharray={`${strokeWidth * 4} ${strokeWidth * 3}`}
              />
            )}

            {/* Free / Offcut Zones */}
            {freeRects.map((rawRect, i) => {
              if (rawRect.w < 5 || rawRect.h < 5) return null;
              const isUseful = rawRect.w >= 300 && rawRect.h >= 300;
              const rect = mapRect(rawRect);

              return (
                <g key={`waste-${i}`}>
                  <rect
                    x={rect.x}
                    y={rect.y}
                    width={rect.w}
                    height={rect.h}
                    fill={
                      isUseful
                        ? darkMode
                          ? '#132e2b'
                          : '#f0fdf4'
                        : `url(#waste-pattern-${board.id})`
                    }
                    stroke={isUseful ? '#10b981' : darkMode ? '#334155' : '#cbd5e1'}
                    strokeWidth={strokeWidth}
                    opacity={isUseful ? 0.9 : 0.6}
                  />
                  {isUseful && renderOffcutLabel(rect.x, rect.y, rect.w, rect.h)}
                </g>
              );
            })}

            {/* Placed Pieces */}
            {placedPieces.map((rawPiece) => {
              const p = mapRect(rawPiece);
              const isHighlighted = hoveredPieceId === rawPiece.originalId;
              const isGrainLocked = lockedPieceIds?.has(rawPiece.originalId) ?? false;
              const rotIconSize = baseFontSize * 0.9;
              const grainFill =
                p.h > p.w ? `url(#grain-v-${board.id})` : `url(#grain-h-${board.id})`;

              return (
                <g
                  key={rawPiece.id}
                  onMouseEnter={() => {
                    setActivePiece(rawPiece);
                    onHoverPiece(rawPiece.originalId);
                  }}
                  onMouseLeave={() => {
                    setActivePiece(null);
                    onHoverPiece(null);
                  }}
                  onClick={() =>
                    setActivePiece(activePiece?.id === rawPiece.id ? null : rawPiece)
                  }
                  className="cursor-pointer transition-opacity"
                >
                  <rect
                    x={p.x}
                    y={p.y}
                    width={p.w}
                    height={p.h}
                    fill={rawPiece.color}
                    stroke={isHighlighted ? '#2563eb' : darkMode ? '#0f172a' : '#1e293b'}
                    strokeWidth={isHighlighted ? strokeWidth * 4 : strokeWidth}
                    opacity={isHighlighted ? 1 : 0.92}
                    rx={2}
                  />

                  {isGrainLocked && (
                    <rect
                      x={p.x}
                      y={p.y}
                      width={p.w}
                      height={p.h}
                      fill={grainFill}
                      rx={2}
                      className="pointer-events-none"
                    />
                  )}

                  {renderPieceLabels(p)}

                  {rawPiece.isRotated && p.w > baseFontSize * 2 && p.h > baseFontSize * 2 && (
                    <svg
                      x={p.x + p.w - rotIconSize * 1.45}
                      y={p.y + rotIconSize * 0.45}
                      width={rotIconSize}
                      height={rotIconSize}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={darkMode ? '#ffffff' : '#0f172a'}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.75}
                      className="pointer-events-none"
                      aria-hidden="true"
                    >
                      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                      <path d="M21 3v5h-5" />
                    </svg>
                  )}
                </g>
              );
            })}

            {/* Guillotine Cut Lines Overlay */}
            {showCutLines &&
              cuts.map((rawCut) => {
                const cut = mapCut(rawCut);
                const isCutHighlighted = highlightedCutStep === rawCut.step;
                const isCompleted =
                  activeCutStep !== null && hoveredCutStep === null && rawCut.step < activeCutStep;
                const badgeR = baseFontSize * 0.65;
                const cutLen = Math.hypot(cut.x2 - cut.x1, cut.y2 - cut.y1);
                const tPos = cutLen > badgeR * 5 ? 0.82 : 0.5;
                const badgeX = cut.x1 + (cut.x2 - cut.x1) * tPos;
                const badgeY = cut.y1 + (cut.y2 - cut.y1) * tPos;

                const lineOpacity = isCutHighlighted
                  ? 1
                  : isCompleted
                  ? 0.22
                  : highlightedCutStep !== null
                  ? 0.35
                  : 0.9;

                return (
                  <g
                    key={`cut-${rawCut.step}`}
                    className="pointer-events-none"
                    opacity={lineOpacity}
                  >
                    <line
                      x1={cut.x1}
                      y1={cut.y1}
                      x2={cut.x2}
                      y2={cut.y2}
                      stroke={isCutHighlighted ? '#e11d48' : '#f43f5e'}
                      strokeWidth={isCutHighlighted ? strokeWidth * 4.5 : strokeWidth * 1.8}
                      strokeDasharray={
                        isCutHighlighted
                          ? undefined
                          : `${strokeWidth * 5} ${strokeWidth * 3}`
                      }
                    />
                    <circle
                      cx={badgeX}
                      cy={badgeY}
                      r={isCutHighlighted ? badgeR * 1.15 : badgeR}
                      fill={isCutHighlighted ? '#be123c' : '#e11d48'}
                      stroke="#ffffff"
                      strokeWidth={strokeWidth}
                    />
                    <text
                      x={badgeX}
                      y={badgeY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={(isCutHighlighted ? badgeR * 1.1 : badgeR) * 0.95}
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      C{rawCut.step}
                    </text>
                  </g>
                );
              })}

            {/* Outer Sheet Border */}
            <rect
              x="0"
              y="0"
              width={viewW}
              height={viewH}
              fill="none"
              stroke={darkMode ? '#94a3b8' : '#64748b'}
              strokeWidth={strokeWidth * 2.5}
            />
          </svg>
        </div>
      </div>

      {/* Compact Usable Offcuts Row */}
      {usefulOffcuts.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-gray-500 dark:text-gray-400">
            {t.usefulOffcutsTitle}:
          </span>
          {usefulOffcuts.map((rect, idx) => (
            <span
              key={`offcut-${idx}`}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md tabular-nums bg-emerald-50/80 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300 font-medium"
            >
              <span className="w-1.5 h-1.5 rounded-sm bg-emerald-500 flex-shrink-0" />
              {Math.round(rect.w)} × {Math.round(rect.h)} mm
            </span>
          ))}
        </div>
      )}

      {/* Collapsible Cut Sequence + Guided Step-by-Step Cutting */}
      <div className="mt-2.5 pt-2.5 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSequenceExpanded((v) => !v)}
            aria-expanded={sequenceExpanded}
            className="flex-1 flex items-center justify-between text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <span className="tabular-nums">
              {t.cutSequenceTitle} ({cuts.length} {t.cutStepsUnit})
            </span>
            <span className="no-print text-gray-400">
              {sequenceExpanded ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </span>
          </button>
        </div>

        <div className={`${sequenceExpanded ? 'block' : 'hidden print:block'} mt-2.5 space-y-2.5`}>
          {trimMargin > 0 && (
            <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 px-2.5 py-1.5 rounded-lg">
              {t.trimStepNote} <strong>{trimMargin} mm</strong>.
            </p>
          )}

          {cuts.length > 0 && (
            <div className="no-print flex flex-wrap items-center justify-between gap-2">
              {activeCut === null ? (
                <Button variant="subtle" size="sm" onClick={handleStartGuided}>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.startGuided}</span>
                </Button>
              ) : (
                <div className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 text-xs">
                  <div className="min-w-0 flex-1 flex flex-wrap sm:flex-nowrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                    <span className="font-bold text-rose-700 dark:text-rose-300 whitespace-nowrap flex-shrink-0">
                      C{activeCut.step}/{cuts.length}
                    </span>
                    <span className="font-medium text-gray-800 dark:text-gray-100 whitespace-nowrap flex-shrink-0">
                      {(viewRotated ? activeCut.orientation === 'V' : activeCut.orientation === 'H')
                        ? t.cutHorizontal
                        : t.cutVertical}
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-white whitespace-nowrap flex-shrink-0">
                      {t.cutColFence}: {Math.round(activeCut.cutSize)} mm
                    </span>
                    {activeCut.pieceName && (
                      <span
                        title={activeCut.pieceName}
                        className="text-gray-600 dark:text-gray-300 truncate min-w-0 max-w-full sm:flex-1"
                      >
                        ({activeCut.pieceName})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <IconButton
                      label={t.prevCut}
                      variant="outline"
                      disabled={activeCut.step <= 1}
                      onClick={() => setActiveCutStep((s) => (s && s > 1 ? s - 1 : 1))}
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      label={t.nextCut}
                      variant="outline"
                      disabled={activeCut.step >= cuts.length}
                      onClick={() =>
                        setActiveCutStep((s) => (s && s < cuts.length ? s + 1 : cuts.length))
                      }
                    >
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </IconButton>
                    <Button
                      variant="ghost-danger"
                      size="sm"
                      onClick={() => setActiveCutStep(null)}
                      className="whitespace-nowrap"
                    >
                      {t.exitGuided}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {cuts.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t.cutNoCutsNeeded}
            </p>
          ) : (
            <div className="space-y-2">
              <div className="overflow-x-auto custom-scrollbar rounded-xl bg-gray-50 dark:bg-gray-900/40">
                <table className="w-full text-left text-xs border-collapse tabular-nums">
                  <thead className="text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-900 dark:text-gray-400">
                    <tr>
                      <th className="py-2 px-2.5 font-medium">{t.cutColStep}</th>
                      <th className="py-2 px-2 font-medium">{t.cutColType}</th>
                      <th className="py-2 px-2 font-medium">{t.cutColFence}</th>
                      <th className="py-2 px-2 font-medium">{t.cutColLength}</th>
                      <th className="py-2 px-2 font-medium hidden sm:table-cell">{t.cutColPanel}</th>
                      <th className="py-2 px-2.5 font-medium">{t.cutColResult}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200/70 dark:divide-gray-700/60">
                    {cuts.map((cut, index) => {
                      const isHiddenByCap =
                        activeCutStep === null && !showAllCuts && index >= CUTS_PREVIEW_LIMIT;
                      const isSelected = highlightedCutStep === cut.step;
                      const isDone =
                        activeCutStep !== null && cut.step < activeCutStep;

                      return (
                        <tr
                          key={cut.step}
                          onClick={() => {
                            setShowCutLines(true);
                            setActiveCutStep((prev) => (prev === cut.step ? null : cut.step));
                          }}
                          onMouseEnter={() => setHoveredCutStep(cut.step)}
                          onMouseLeave={() => setHoveredCutStep(null)}
                          className={`transition-colors cursor-pointer ${
                            isHiddenByCap ? 'hidden print:table-row' : ''
                          } ${
                            isSelected
                              ? 'bg-rose-100/80 dark:bg-rose-900/40 print:bg-transparent'
                              : isDone
                              ? 'opacity-50 hover:opacity-80 print:opacity-100'
                              : 'hover:bg-gray-100/70 dark:hover:bg-gray-750/60'
                          }`}
                        >
                          <td className="py-1.5 px-2.5 font-semibold text-rose-600 dark:text-rose-400">
                            C{cut.step}
                          </td>
                          <td className="py-1.5 px-2 font-medium">
                            {(viewRotated ? cut.orientation === 'V' : cut.orientation === 'H')
                              ? t.cutHorizontal
                              : t.cutVertical}
                          </td>
                          <td className="py-1.5 px-2 font-semibold">
                            {Math.round(cut.cutSize)} mm
                          </td>
                          <td className="py-1.5 px-2 text-gray-500 dark:text-gray-400">
                            {Math.round(cut.cutLength)} mm
                          </td>
                          <td className="py-1.5 px-2 text-gray-500 dark:text-gray-400 hidden sm:table-cell">
                            {Math.round(cut.panelW)} × {Math.round(cut.panelH)} mm
                          </td>
                          <td className="py-1.5 px-2.5 truncate max-w-[140px]">
                            {cut.pieceName || '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {hasMoreCuts && activeCutStep === null && (
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() => setShowAllCuts((v) => !v)}
                  className="no-print"
                >
                  {showAllCuts
                    ? t.showFewerCuts
                    : `${t.showAllCuts} (${cuts.length})`}
                </Button>
              )}
            </div>
          )}

          {/* Print-only Part Number Legend */}
          <div className="hidden print:block">
            <div className="text-xs font-medium text-gray-600 mb-1.5">
              {t.partsLegendTitle}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {placedPieces.map((p) => (
                <span
                  key={p.id}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs tabular-nums border border-gray-300"
                >
                  <span className="font-semibold">#{p.partNumber}</span>
                  <span>{p.name}</span>
                  <span className="text-gray-600">
                    {p.w}×{p.h} mm
                  </span>
                  {p.isRotated && (
                    <RotateCw className="w-3 h-3" aria-hidden="true" />
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};