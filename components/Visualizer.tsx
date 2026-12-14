import React, { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCw,
  Scissors,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Board, PlacedPiece, Language } from '../types';
import { TRANSLATIONS } from '../services/i18n';

interface VisualizerProps {
  board: Board;
  darkMode: boolean;
  lang: Language;
  hoveredPieceId: string | null;
  onHoverPiece: (id: string | null) => void;
}

export const Visualizer: React.FC<VisualizerProps> = ({
  board,
  darkMode,
  lang,
  hoveredPieceId,
  onHoverPiece,
}) => {
  const t = TRANSLATIONS[lang];
  const { width, height, placedPieces, freeRects, cuts, trimMargin = 0 } = board;

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const [activePiece, setActivePiece] = useState<PlacedPiece | null>(null);
  const [showCutLines, setShowCutLines] = useState(true);
  const [hoveredCutStep, setHoveredCutStep] = useState<number | null>(null);
  const [sequenceExpanded, setSequenceExpanded] = useState(true);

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

  const maxDim = Math.max(width, height);
  const baseFontSize = Math.max(16, Math.round(maxDim / 55));
  const strokeWidth = Math.max(1, Math.round(maxDim / 1000));

  const renderDimensions = (
    x: number,
    y: number,
    w: number,
    h: number,
    partNumber?: number,
    pieceName?: string
  ) => {
    const showW = w > baseFontSize * 2.2;
    const showH = h > baseFontSize * 2.2;
    const showCenterLabel =
      partNumber !== undefined && w > baseFontSize * 3.5 && h > baseFontSize * 3.5;

    if (!showW && !showH && !showCenterLabel) return null;

    const textColor = darkMode ? '#f8fafc' : '#0f172a';
    const bgBadge = darkMode ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.88)';

    const shortName = pieceName
      ? pieceName.length > 14
        ? `${pieceName.slice(0, 13)}…`
        : pieceName
      : '';
    const centerText = shortName ? `#${partNumber} ${shortName}` : `#${partNumber}`;

    return (
      <g className="pointer-events-none select-none">
        {showW && (
          <g>
            <rect
              x={x + w / 2 - String(Math.round(w)).length * baseFontSize * 0.32}
              y={y + baseFontSize * 0.25}
              width={String(Math.round(w)).length * baseFontSize * 0.64}
              height={baseFontSize * 1.05}
              rx={4}
              fill={bgBadge}
            />
            <text
              x={x + w / 2}
              y={y + baseFontSize * 1.02}
              textAnchor="middle"
              fontSize={baseFontSize * 0.82}
              fontWeight="600"
              fill={textColor}
            >
              {Math.round(w)}
            </text>
          </g>
        )}
        {showH && (
          <g>
            <rect
              x={x + baseFontSize * 0.2}
              y={y + h / 2 - String(Math.round(h)).length * baseFontSize * 0.32}
              width={baseFontSize * 1.05}
              height={String(Math.round(h)).length * baseFontSize * 0.64}
              rx={4}
              fill={bgBadge}
            />
            <text
              x={x + baseFontSize * 0.72}
              y={y + h / 2}
              textAnchor="middle"
              fontSize={baseFontSize * 0.82}
              fontWeight="600"
              fill={textColor}
              transform={`rotate(-90, ${x + baseFontSize * 0.72}, ${y + h / 2})`}
            >
              {Math.round(h)}
            </text>
          </g>
        )}
        {showCenterLabel && (
          <g>
            <rect
              x={x + w / 2 - Math.min(w * 0.42, centerText.length * baseFontSize * 0.28)}
              y={y + h / 2 - baseFontSize * 0.62}
              width={Math.min(w * 0.84, centerText.length * baseFontSize * 0.56)}
              height={baseFontSize * 1.2}
              rx={6}
              fill={bgBadge}
            />
            <text
              x={x + w / 2}
              y={y + h / 2 + baseFontSize * 0.25}
              textAnchor="middle"
              fontSize={baseFontSize * 0.78}
              fontWeight="700"
              fill={textColor}
            >
              {centerText}
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div
      className={`w-full rounded-2xl shadow-sm border p-3.5 sm:p-4 transition-colors duration-200 print:shadow-none print:border-gray-800 print:break-inside-avoid ${
        darkMode
          ? 'bg-gray-800/90 border-gray-700/80 text-gray-100'
          : 'bg-white border-gray-200 text-gray-800'
      }`}
    >
      {/* Top Board Bar */}
      <div className="flex flex-wrap justify-between items-center mb-3 pb-2 border-b border-gray-100 dark:border-gray-700 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-800 dark:text-gray-200">
            {t.boardLabel} #{board.id}
          </h3>
          <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-750 text-gray-600 dark:text-gray-300">
            {width} × {height} mm
          </span>
          {trimMargin > 0 && (
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              {t.trimBadge}: {trimMargin} mm
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowCutLines((v) => !v)}
            className={`no-print flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg border transition-colors ${
              showCutLines
                ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-900/30 dark:text-rose-300'
                : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'
            }`}
          >
            <Scissors className="w-3 h-3" />
            <span>{showCutLines ? t.hideCuts : t.showCuts}</span>
          </button>

          <span className="flex items-center gap-1.5 text-xs font-semibold text-green-600 dark:text-green-400">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            {board.efficiency.toFixed(1)}% {t.usedLabel}
          </span>
          <span className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
            <span className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600"></span>
            {board.waste.toFixed(1)}% {t.freeLabel}
          </span>
        </div>
      </div>

      {/* Responsive SVG Canvas: snug aspect-ratio container prevents empty mobile air */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative w-full rounded-xl border overflow-hidden select-none transition-colors duration-200 ${
          zoom > 1 ? 'cursor-grab active:cursor-grabbing touch-none' : 'touch-pan-y'
        } ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-100 border-gray-200'}`}
      >
        {/* Floating Zoom Controls (stop pointer propagation so clicking doesn't pan) */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 p-1 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md rounded-xl shadow-md border border-gray-200 dark:border-gray-700 no-print"
        >
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors"
            title={t.zoomIn}
            aria-label={t.zoomIn}
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 1}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors disabled:opacity-40"
            title={t.zoomOut}
            aria-label={t.zoomOut}
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="px-1.5 text-[11px] font-mono font-bold text-gray-700 dark:text-gray-200">
            {Math.round(zoom * 100)}%
          </span>
          {zoom > 1 && (
            <button
              type="button"
              onClick={handleResetZoom}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors"
              title={t.resetView}
              aria-label={t.resetView}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Hover Tooltip */}
        {activePiece && (
          <div className="no-print absolute bottom-2.5 left-2.5 z-10 p-2.5 bg-gray-900/95 text-white text-xs rounded-xl shadow-lg border border-gray-700 backdrop-blur-md pointer-events-none flex items-center gap-3">
            <div>
              <div className="font-bold text-blue-300">
                #{activePiece.partNumber} {activePiece.name}
              </div>
              <div className="text-gray-300 text-[11px]">
                {t.measuresLabel}:{' '}
                <strong>
                  {activePiece.w} × {activePiece.h} mm
                </strong>{' '}
                | {t.posLabel}: ({Math.round(activePiece.x)}, {Math.round(activePiece.y)})
              </div>
            </div>
            {activePiece.isRotated && (
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                <RotateCw className="w-3 h-3" /> {t.rotated90}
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
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto block drop-shadow-md max-h-[520px]"
            style={{ aspectRatio: `${width} / ${height}` }}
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
            </defs>

            {/* Sheet Background */}
            <rect
              x="0"
              y="0"
              width={width}
              height={height}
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
                width={Math.max(0, width - trimMargin * 2)}
                height={Math.max(0, height - trimMargin * 2)}
                fill="none"
                stroke={darkMode ? '#64748b' : '#94a3b8'}
                strokeWidth={strokeWidth}
                strokeDasharray={`${strokeWidth * 4} ${strokeWidth * 3}`}
              />
            )}

            {/* Free / Offcut Zones */}
            {freeRects.map((rect, i) => {
              if (rect.w < 5 || rect.h < 5) return null;
              const isUseful = rect.w >= 300 && rect.h >= 300;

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
                  {renderDimensions(rect.x, rect.y, rect.w, rect.h)}
                </g>
              );
            })}

            {/* Placed Pieces */}
            {placedPieces.map((p) => {
              const isHighlighted = hoveredPieceId === p.originalId;

              return (
                <g
                  key={p.id}
                  onMouseEnter={() => {
                    setActivePiece(p);
                    onHoverPiece(p.originalId);
                  }}
                  onMouseLeave={() => {
                    setActivePiece(null);
                    onHoverPiece(null);
                  }}
                  onClick={() => setActivePiece(activePiece?.id === p.id ? null : p)}
                  className="cursor-pointer transition-opacity"
                >
                  <rect
                    x={p.x}
                    y={p.y}
                    width={p.w}
                    height={p.h}
                    fill={p.color}
                    stroke={isHighlighted ? '#2563eb' : darkMode ? '#0f172a' : '#1e293b'}
                    strokeWidth={isHighlighted ? strokeWidth * 4 : strokeWidth}
                    opacity={isHighlighted ? 1 : 0.92}
                    rx={2}
                    style={{
                      filter: isHighlighted ? 'drop-shadow(0 0 10px rgba(37,99,235,0.8))' : 'none',
                    }}
                  />

                  {renderDimensions(p.x, p.y, p.w, p.h, p.partNumber, p.name)}

                  {p.isRotated && p.w > baseFontSize * 2 && p.h > baseFontSize * 2 && (
                    <text
                      x={p.x + p.w - baseFontSize * 1.1}
                      y={p.y + baseFontSize * 1.15}
                      fontSize={baseFontSize * 0.75}
                      fill={darkMode ? '#ffffff' : '#000000'}
                      opacity={0.7}
                      textAnchor="middle"
                      className="pointer-events-none select-none font-bold"
                    >
                      ⟳
                    </text>
                  )}
                </g>
              );
            })}

            {/* Guillotine Cut Lines Overlay */}
            {showCutLines &&
              cuts.map((cut) => {
                const isCutHighlighted = hoveredCutStep === cut.step;
                const midX = (cut.x1 + cut.x2) / 2;
                const midY = (cut.y1 + cut.y2) / 2;
                const badgeR = baseFontSize * 0.65;

                return (
                  <g key={`cut-${cut.step}`} className="pointer-events-none">
                    <line
                      x1={cut.x1}
                      y1={cut.y1}
                      x2={cut.x2}
                      y2={cut.y2}
                      stroke={isCutHighlighted ? '#e11d48' : '#f43f5e'}
                      strokeWidth={isCutHighlighted ? strokeWidth * 4 : strokeWidth * 1.8}
                      strokeDasharray={
                        isCutHighlighted
                          ? undefined
                          : `${strokeWidth * 5} ${strokeWidth * 3}`
                      }
                      opacity={hoveredCutStep !== null && !isCutHighlighted ? 0.35 : 0.9}
                    />
                    <circle
                      cx={midX}
                      cy={midY}
                      r={badgeR}
                      fill={isCutHighlighted ? '#be123c' : '#e11d48'}
                      stroke="#ffffff"
                      strokeWidth={strokeWidth}
                    />
                    <text
                      x={midX}
                      y={midY + badgeR * 0.36}
                      textAnchor="middle"
                      fontSize={badgeR * 0.95}
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      C{cut.step}
                    </text>
                  </g>
                );
              })}

            {/* Outer Sheet Border */}
            <rect
              x="0"
              y="0"
              width={width}
              height={height}
              fill="none"
              stroke={darkMode ? '#94a3b8' : '#64748b'}
              strokeWidth={strokeWidth * 2.5}
            />
          </svg>
        </div>
      </div>

      {/* Step-by-Step Guillotine Cut Sequence & Parts Legend */}
      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
        <button
          type="button"
          onClick={() => setSequenceExpanded((v) => !v)}
          className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5 text-rose-500" />
            {t.cutSequenceTitle} ({cuts.length} {t.cutStepsUnit})
          </span>
          <span className="no-print">
            {sequenceExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {sequenceExpanded && (
          <div className="mt-2.5 space-y-2.5">
            {trimMargin > 0 && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 px-2.5 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800/60">
                {t.trimStepNote} <strong>{trimMargin} mm</strong>.
              </p>
            )}

            {cuts.length === 0 ? (
              <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                {t.cutNoCutsNeeded}
              </p>
            ) : (
              <div className="overflow-x-auto max-h-56 overflow-y-auto print:max-h-none custom-scrollbar rounded-xl border border-gray-200 dark:border-gray-700">
                <table className="w-full text-left text-xs border-collapse">
                  <thead
                    className={`sticky top-0 text-[10px] uppercase tracking-wider ${
                      darkMode ? 'bg-gray-900 text-gray-400' : 'bg-gray-50 text-gray-500'
                    }`}
                  >
                    <tr>
                      <th className="py-1.5 px-2.5">{t.cutColStep}</th>
                      <th className="py-1.5 px-2">{t.cutColType}</th>
                      <th className="py-1.5 px-2">{t.cutColFence}</th>
                      <th className="py-1.5 px-2">{t.cutColLength}</th>
                      <th className="py-1.5 px-2 hidden sm:table-cell">{t.cutColPanel}</th>
                      <th className="py-1.5 px-2.5">{t.cutColResult}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700/70">
                    {cuts.map((cut) => (
                      <tr
                        key={cut.step}
                        onMouseEnter={() => setHoveredCutStep(cut.step)}
                        onMouseLeave={() => setHoveredCutStep(null)}
                        className={`transition-colors cursor-default ${
                          hoveredCutStep === cut.step
                            ? 'bg-rose-50 dark:bg-rose-900/25'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-750/60'
                        }`}
                      >
                        <td className="py-1.5 px-2.5 font-mono font-bold text-rose-600 dark:text-rose-400">
                          C{cut.step}
                        </td>
                        <td className="py-1.5 px-2 font-medium">
                          {cut.orientation === 'H' ? t.cutHorizontal : t.cutVertical}
                        </td>
                        <td className="py-1.5 px-2 font-mono font-bold">
                          {Math.round(cut.cutSize)} mm
                        </td>
                        <td className="py-1.5 px-2 font-mono text-gray-500 dark:text-gray-400">
                          {Math.round(cut.cutLength)} mm
                        </td>
                        <td className="py-1.5 px-2 font-mono text-[11px] text-gray-500 dark:text-gray-400 hidden sm:table-cell">
                          {Math.round(cut.panelW)} × {Math.round(cut.panelH)}
                        </td>
                        <td className="py-1.5 px-2.5 truncate max-w-[140px]">
                          {cut.pieceName || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Compact Part Number Legend for workshop / print */}
            <div className="pt-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1.5">
                {t.partsLegendTitle}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {placedPieces.map((p) => (
                  <span
                    key={p.id}
                    onMouseEnter={() => onHoverPiece(p.originalId)}
                    onMouseLeave={() => onHoverPiece(null)}
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] border cursor-default ${
                      hoveredPieceId === p.originalId
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                        : 'border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-750/50'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-sm flex-shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="font-mono font-bold">#{p.partNumber}</span>
                    <span className="truncate max-w-[110px]">{p.name}</span>
                    <span className="text-gray-400 font-mono">
                      {p.w}×{p.h}
                    </span>
                    {p.isRotated && <span className="text-amber-500">⟳</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};