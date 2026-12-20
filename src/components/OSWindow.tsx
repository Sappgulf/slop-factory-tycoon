import React, { useRef } from 'react';
import { WindowState } from '../game/types';
import { RetroIcon } from './RetroIcons';

export function OSWindow({
  win,
  alertTitle,
  tiltClass,
  isMobile,
  onFocus,
  onClose,
  onMin,
  onMove,
  onResize,
  children,
}: {
  win: WindowState;
  alertTitle?: boolean;
  tiltClass?: string;
  isMobile: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMin: () => void;
  onMove: (x: number, y: number) => void;
  onResize?: (w: number, h: number) => void;
  children: React.ReactNode;
}) {
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);
  const resizeRef = useRef<{ startX: number; startY: number; startW: number; startH: number } | null>(null);

  if (!win.open || win.minimized) return null;

  const onPointerDownTitle = (e: React.PointerEvent) => {
    if (isMobile) return;
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus();
    dragRef.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMoveTitle = (e: React.PointerEvent) => {
    if (!dragRef.current || isMobile) return;
    const nx = Math.max(0, Math.min(window.innerWidth - 140, e.clientX - dragRef.current.dx));
    const ny = Math.max(0, Math.min(window.innerHeight - 100, e.clientY - dragRef.current.dy));
    onMove(nx, ny);
  };

  const onPointerUpTitle = () => {
    dragRef.current = null;
  };

  const desktopStyle: React.CSSProperties = isMobile
    ? { position: 'relative', width: '100%', height: '100%', zIndex: 10 }
    : {
        position: 'absolute',
        left: Math.min(win.x, Math.max(0, window.innerWidth - win.w - 8)),
        top: Math.min(win.y, Math.max(0, window.innerHeight - 120)),
        width: win.w,
        height: win.h,
        zIndex: win.z,
        maxWidth: 'calc(100vw - 16px)',
        maxHeight: 'calc(100vh - 96px)',
      };

  return (
    <section
      style={desktopStyle}
      onMouseDown={onFocus}
      className={`win-outset p-[3px] flex flex-col ${tiltClass ?? ''} ${isMobile ? '' : 'shadow-[4px_4px_0_rgba(0,0,0,0.45)]'}`}
    >
      <div
        onPointerDown={onPointerDownTitle}
        onPointerMove={onPointerMoveTitle}
        onPointerUp={onPointerUpTitle}
        className={`win-titlebar shrink-0 ${alertTitle ? 'win-titlebar-alert' : ''} ${isMobile ? '' : 'cursor-move'}`}
      >
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <RetroIcon name={win.id} size={14} />
          <span className="truncate">{win.title}</span>
        </div>
        {!isMobile && (
          <div className="flex items-center gap-[2px] shrink-0 ml-2">
            <button
              onClick={onMin}
              title="Minimize"
              className="win-btn w-[16px] h-[14px] text-[10px] leading-none flex items-center justify-center p-0"
            >
              _
            </button>
            <button
              onClick={onClose}
              title="Close"
              className="win-btn w-[16px] h-[14px] text-[10px] leading-none flex items-center justify-center p-0 text-black"
            >
              ×
            </button>
          </div>
        )}
      </div>
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#c0c0c0] pt-[2px] relative">
        {children}
        {!isMobile && onResize && (
          <div
            title="Drag to resize"
            onPointerDown={(e) => {
              e.stopPropagation();
              onFocus();
              resizeRef.current = { startX: e.clientX, startY: e.clientY, startW: win.w, startH: win.h };
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!resizeRef.current) return;
              const nw = Math.max(240, Math.min(window.innerWidth - 40, resizeRef.current.startW + (e.clientX - resizeRef.current.startX)));
              const nh = Math.max(160, Math.min(window.innerHeight - 90, resizeRef.current.startH + (e.clientY - resizeRef.current.startY)));
              onResize(nw, nh);
            }}
            onPointerUp={() => {
              resizeRef.current = null;
            }}
            className="absolute right-0 bottom-0 w-3.5 h-3.5 cursor-nwse-resize z-20"
            style={{
              backgroundImage: 'repeating-linear-gradient(-45deg, transparent 0 2px, #666 2px 3px, #fff 3px 4px)',
            }}
          />
        )}
      </div>
    </section>
  );
}
