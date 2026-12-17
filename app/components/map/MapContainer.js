"use client";

import { useEffect, useRef } from 'react';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { Plus, Minus, LocateFixed } from 'lucide-react';
import styles from '../../map/map.module.css';
import MapGrid from './MapGrid';
import { useMapStore } from '../../store/mapStore';
import { useSaveStore, useManualStore, useIsClient } from '../../store/saveStore';

export default function MapContainer() {
  const { gridSize, hoveredRoom, focusTarget } = useMapStore();
  const isClient = useIsClient();
  const rawIsLoaded = useSaveStore((s) => s.isLoaded);
  const manualMode = useManualStore((s) => s.manualMode);
  const isLoaded = isClient && rawIsLoaded;
  const spoilerMode = useSaveStore((s) => s.spoilerMode);
  const completionState = useMapStore((s) => s.completionState);
  const transformRef = useRef(null);
  const viewportRef = useRef(null);
  const hasCenteredRef = useRef(false);

  const canvasWidth = Math.max(1200, Math.round(90 * gridSize));
  const canvasHeight = Math.max(700, Math.round(52 * gridSize));

  const frameOverview = () => {
    if (!transformRef.current || !viewportRef.current) return;
    const vpW = viewportRef.current.clientWidth || 900;
    const vpH = viewportRef.current.clientHeight || 650;
    const isNarrow = vpW < 820;
    // Frame central Cvstodia (Albero / Wasteland / Brotherhood / Mountains) on initial load
    const targetScale = isNarrow ? Math.max(0.45, Math.min(0.85, vpW / 760)) : 1.15;
    const centerTileX = 40;
    const centerTileY = 41;
    const tileCenterX = (centerTileX - 2 + 0.5) * gridSize;
    const tileCenterY = (65 - centerTileY + 0.5) * gridSize;
    transformRef.current.setTransform(
      vpW / 2 - tileCenterX * targetScale,
      vpH / 2 - tileCenterY * targetScale,
      targetScale,
      250
    );
  };

  useEffect(() => {
    if (hasCenteredRef.current) return;
    hasCenteredRef.current = true;
    const id = requestAnimationFrame(() => {
      if (useMapStore.getState().focusTarget) return;
      frameOverview();
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!focusTarget || !transformRef.current || !viewportRef.current) return;
    const isHidden = isLoaded && !manualMode && spoilerMode === 'hidden';
    if (isHidden && !completionState[`tile_${focusTarget.x}_${focusTarget.y}`]?.revealed) return;
    const vpW = viewportRef.current.clientWidth || 900;
    const vpH = viewportRef.current.clientHeight || 650;
    const scale = vpW < 820 ? 1.15 : 1.55;
    const tileCenterX = (focusTarget.x - 2 + 0.5) * gridSize;
    const tileCenterY = (65 - focusTarget.y + 0.5) * gridSize;
    const targetX = vpW / 2 - tileCenterX * scale;
    const targetY = vpH / 2 - tileCenterY * scale;
    transformRef.current.setTransform(targetX, targetY, scale, 350);
  }, [focusTarget, gridSize, isLoaded, manualMode, spoilerMode, completionState]);

  const safeRoomAttr = hoveredRoom ? hoveredRoom.replace(/"/g, '\\"') : '';
  const hoverStyles = safeRoomAttr ? `
    [data-room="${safeRoomAttr}"] {
      filter: brightness(1.3) sepia(0.2) !important;
      background-color: rgba(212, 175, 55, 0.15) !important;
    }
    [data-room="${safeRoomAttr}"][data-wall-top="true"] { border-top: 2px solid rgba(212, 175, 55, 1.0) !important; }
    [data-room="${safeRoomAttr}"][data-wall-bottom="true"] { border-bottom: 2px solid rgba(212, 175, 55, 1.0) !important; }
    [data-room="${safeRoomAttr}"][data-wall-left="true"] { border-left: 2px solid rgba(212, 175, 55, 1.0) !important; }
    [data-room="${safeRoomAttr}"][data-wall-right="true"] { border-right: 2px solid rgba(212, 175, 55, 1.0) !important; }
  ` : '';

  return (
    <div ref={viewportRef} className={styles.mapViewport}>
      <style>{hoverStyles}</style>
      <TransformWrapper
        ref={transformRef}
        initialScale={1}
        initialPositionX={0}
        initialPositionY={0}
        minScale={0.22}
        maxScale={4.5}
        centerOnInit={false}
        limitToBounds={false}
        wheel={{ step: 0.12 }}
        panning={{ activationKeys: [] }}
      >
        {({ zoomIn, zoomOut }) => (
          <>
            <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
              <div className={styles.mapCanvas} style={{
                width: `${canvasWidth}px`,
                height: `${heightCanvas(canvasHeight)}px`,
                position: 'relative',
                touchAction: 'none',
                backgroundColor: '#050505'
              }}>
                <MapGrid width={canvasWidth} height={canvasHeight} />
              </div>
            </TransformComponent>

            <div className={styles.zoomControls} aria-label="Map zoom controls">
              <button type="button" onClick={() => zoomIn(0.35)} className={styles.zoomBtn} title="Zoom In">
                <Plus size={16} />
              </button>
              <button type="button" onClick={() => zoomOut(0.35)} className={styles.zoomBtn} title="Zoom Out">
                <Minus size={16} />
              </button>
              <button type="button" onClick={frameOverview} className={styles.zoomBtn} title="Center Map">
                <LocateFixed size={15} />
              </button>
            </div>
          </>
        )}
      </TransformWrapper>
    </div>
  );
}

function heightCanvas(h) {
  return h;
}
