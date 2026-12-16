"use client";

import { useEffect, useRef } from 'react';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import styles from '../../map/map.module.css';
import MapGrid from './MapGrid';
import { useMapStore } from '../../store/mapStore';
import { useSaveStore } from '../../store/saveStore';

export default function MapContainer() {
  const {
    gridSize,
    hoveredRoom,
    focusTarget,
  } = useMapStore();
  const isLoaded = useSaveStore((s) => s.isLoaded);
  const spoilerMode = useSaveStore((s) => s.spoilerMode);
  const completionState = useMapStore((s) => s.completionState);
  const transformRef = useRef(null);
  const viewportRef = useRef(null);

  useEffect(() => {
    if (!focusTarget || !transformRef.current || !viewportRef.current) return;
    const isHidden = isLoaded && spoilerMode === 'hidden';
    if (isHidden && !completionState[`tile_${focusTarget.x}_${focusTarget.y}`]?.revealed) return;
    const vpW = viewportRef.current.clientWidth || 900;
    const vpH = viewportRef.current.clientHeight || 650;
    const scale = 1.65;
    const tileCenterX = (focusTarget.x - 2 + 0.5) * gridSize;
    const tileCenterY = (65 - focusTarget.y + 0.5) * gridSize;
    const targetX = vpW / 2 - tileCenterX * scale;
    const targetY = vpH / 2 - tileCenterY * scale;
    transformRef.current.setTransform(targetX, targetY, scale, 350);
  }, [focusTarget, gridSize, isLoaded, spoilerMode, completionState]);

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
        initialScale={1.5}
        initialPositionX={0}
        initialPositionY={0}
        minScale={0.2}
        maxScale={5}
        centerOnInit={true}
        limitToBounds={false}
        wheel={{ step: 0.1 }}
        panning={{ activationKeys: ["Shift"] }}
      >
        <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
          <div className={styles.mapCanvas} style={{
            width: `3560px`,
            height: `2000px`,
            position: 'relative',
            touchAction: 'none',
            backgroundColor: '#050505'
          }}>
            <MapGrid width={3560} height={2000} />
          </div>
        </TransformComponent>
      </TransformWrapper>
    </div>
  );
}
