import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import BurgerModel from './BurgerModel';

function BurgerScene({ animRef }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.25, 6.4], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <Suspense fallback={null}>
        <BurgerModel animRef={animRef} />
      </Suspense>
    </Canvas>
  );
}

export default BurgerScene;
