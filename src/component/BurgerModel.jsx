import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import heroBurgerCutout from '../assets/hero-burger-cutout.png';

function createSoftShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  // Radius 116 < 128 guarantees alpha hits 0 completely before all 4 edges (no seam)
  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 116);
  grad.addColorStop(0, 'rgba(20, 32, 26, 0.26)');
  grad.addColorStop(0.45, 'rgba(20, 32, 26, 0.11)');
  grad.addColorStop(0.8, 'rgba(20, 32, 26, 0.025)');
  grad.addColorStop(1, 'rgba(20, 32, 26, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

const ambientDots = [
  { angle: 0.4, dist: 1.48, size: 0.042, color: '#efbd54' },
  { angle: 1.7, dist: 1.56, size: 0.036, color: '#78c331' },
  { angle: 2.8, dist: 1.5, size: 0.038, color: '#e75c3d' },
  { angle: 4.1, dist: 1.48, size: 0.04, color: '#efbd54' },
  { angle: 5.3, dist: 1.54, size: 0.034, color: '#78c331' },
];

function BurgerModel({ animRef }) {
  const groupRef = useRef();
  const shadowRef = useRef();
  const orbitRingRef = useRef();
  const dotsRef = useRef();
  const { viewport, gl } = useThree();

  const { burgerTexture, shadowTexture } = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(heroBurgerCutout);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return {
      burgerTexture: tex,
      shadowTexture: createSoftShadowTexture(),
    };
  }, [gl]);

  useEffect(() => {
    return () => {
      burgerTexture.dispose();
      shadowTexture.dispose();
    };
  }, [burgerTexture, shadowTexture]);

  useFrame((state) => {
    const { progress, rotZ, rotX, rotY, accentOpacity } = animRef.current;

    const isNarrow = viewport.width < 5.8;
    const burgerSize = isNarrow
      ? Math.min(2.05, viewport.width * 0.58)
      : Math.min(2.26, viewport.height * 0.52);

    // Centered with generous cream headroom below sticky header and above headline
    const baseY = isNarrow ? 0.62 : 0.6;

    // Smooth circular arc path entering from the right edge and settling at (0, baseY)
    const startX = viewport.width * 0.5 + burgerSize * 0.62;
    const x = startX * (1 - progress);
    const arcLift = Math.sin(progress * Math.PI) * (isNarrow ? 0.2 : 0.28);
    const settleBob = Math.sin(state.clock.elapsedTime * 1.45) * 0.022 * Math.pow(progress, 3);
    const y = baseY + arcLift + settleBob;

    if (groupRef.current) {
      groupRef.current.position.set(x, y, 0);
      groupRef.current.rotation.set(rotX, rotY, rotZ);
      groupRef.current.scale.setScalar(burgerSize);
    }

    if (shadowRef.current) {
      shadowRef.current.position.set(x, baseY - burgerSize * 0.43, -0.2);
      const shadowScaleX = burgerSize * (0.98 - arcLift * 0.35);
      const shadowScaleY = burgerSize * 0.28;
      shadowRef.current.scale.set(shadowScaleX, shadowScaleY, 1);
      shadowRef.current.material.opacity = Math.max(0.32, 0.78 - arcLift * 0.45);
    }

    if (orbitRingRef.current) {
      orbitRingRef.current.position.set(x, y, -0.25);
      orbitRingRef.current.rotation.z = rotZ * 0.35;
      orbitRingRef.current.scale.setScalar(burgerSize * 0.58);
      orbitRingRef.current.material.opacity = accentOpacity * 0.36;
    }

    if (dotsRef.current) {
      dotsRef.current.position.set(x, y, -0.15);
      dotsRef.current.rotation.z = rotZ * 0.55 + state.clock.elapsedTime * 0.08;
      dotsRef.current.scale.setScalar(burgerSize * 0.38);
      dotsRef.current.children.forEach((mesh) => {
        mesh.material.opacity = accentOpacity * 0.78;
      });
    }
  });

  return (
    <>
      {/* Subtle circular motion halo that rotates subtly with the burger */}
      <mesh ref={orbitRingRef}>
        <ringGeometry args={[0.985, 1.0, 96]} />
        <meshBasicMaterial color="#e75c3d" transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Subtle orbiting ingredient accent flecks */}
      <group ref={dotsRef}>
        {ambientDots.map((d, i) => (
          <mesh
            key={i}
            position={[Math.cos(d.angle) * d.dist, Math.sin(d.angle) * d.dist, 0]}
          >
            <circleGeometry args={[d.size, 20]} />
            <meshBasicMaterial color={d.color} transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* Real Uploaded Burger Cutout with subtle layered depth stack */}
      <group ref={groupRef}>
        {/* Back slight depth rim layers so subtle 3D tilt shows crisp physical thickness */}
        {[-0.036, -0.018].map((zOff, idx) => (
          <mesh key={idx} position={[0, 0, zOff]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={burgerTexture}
              transparent
              alphaTest={0.08}
              color="#7b4a26"
              opacity={0.45}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* Main photorealistic real burger image */}
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={burgerTexture}
            transparent
            alphaTest={0.02}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Soft studio contact shadow underneath */}
      <mesh ref={shadowRef}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTexture} transparent opacity={0.6} depthWrite={false} />
      </mesh>
    </>
  );
}

export default BurgerModel;
