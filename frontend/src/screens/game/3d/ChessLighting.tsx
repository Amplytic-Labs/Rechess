"use client";

import { ContactShadows } from "@react-three/drei";

interface ChessLightingProps {
  highQuality: boolean;
}

export function ChessLighting({ highQuality }: ChessLightingProps) {
  const shadowSize = highQuality ? 2048 : 1024;

  return (
    <>
      <hemisphereLight args={[0xfaf6ee, 0x24201c, 0.72]} />

      {/* Warm studio key light */}
      <directionalLight
        position={[6.5, 11.5, 5.5]}
        intensity={1.65}
        color={0xfff5e4}
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-6.5}
        shadow-bias={-0.0004}
      />

      {/* Cool fill light */}
      <directionalLight
        position={[-7, 6, -5]}
        intensity={0.55}
        color={0xdbeafe}
      />

      {/* Subtle rim light for obsidian & ceramic edge highlights */}
      <directionalLight
        position={[0, 5.5, -8.5]}
        intensity={0.62}
        color={0xfef3c7}
      />

      {highQuality && (
        <ContactShadows
          position={[0, -0.265, 0]}
          opacity={0.42}
          scale={15}
          blur={2.1}
          far={4}
        />
      )}
    </>
  );
}
