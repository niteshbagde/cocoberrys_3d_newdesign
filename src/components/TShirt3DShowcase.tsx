import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Decal, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { createCottonFabricTextures } from '../utils/textures';

export type TeeAnimMode = 'auto' | 'turn' | 'wave';

interface TShirt3DShowcaseProps {
  imageUrl: string;
  title: string;
  isDark?: boolean;
  knitKey: number;
  animMode?: TeeAnimMode;
}

const GLB_PATH = `${import.meta.env.BASE_URL}models/shirt_baked.glb`;

interface ExtractedPrint {
  texture: THREE.CanvasTexture;
  shirtHex: string;
}

/**
 * Extracts the central graphic & garment color from a 2D/flatlay mockup
 * on an offscreen canvas so any weekly 2D design automatically projects
 * onto the 3D T-shirt without manual Blender renders.
 */
function extractPrintAndColorFromImage(img: HTMLImageElement): ExtractedPrint {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const tex = new THREE.CanvasTexture(canvas);
    return { texture: tex, shirtHex: '#f4f1ea' };
  }

  const cropW = img.width * 0.58;
  const cropH = img.height * 0.58;
  const cropX = (img.width - cropW) * 0.5;
  const cropY = (img.height - cropH) * 0.58;
  ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, size, size);

  const imageData = ctx.getImageData(0, 0, size, size);
  const data = imageData.data;

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;
  for (let y = 12; y < 38; y += 2) {
    for (let x = size * 0.35; x < size * 0.65; x += 4) {
      const idx = (Math.floor(y) * size + Math.floor(x)) * 4;
      if (data[idx + 3] > 200) {
        rSum += data[idx];
        gSum += data[idx + 1];
        bSum += data[idx + 2];
        count++;
      }
    }
  }

  const baseR = count > 0 ? Math.round(rSum / count) : 240;
  const baseG = count > 0 ? Math.round(gSum / count) : 235;
  const baseB = count > 0 ? Math.round(bSum / count) : 225;
  const shirtHex = `#${baseR.toString(16).padStart(2, '0')}${baseG
    .toString(16)
    .padStart(2, '0')}${baseB.toString(16).padStart(2, '0')}`;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const a = data[idx + 3];
      if (a === 0) continue;

      const dr = data[idx] - baseR;
      const dg = data[idx + 1] - baseG;
      const db = data[idx + 2] - baseB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);

      const nx = (x / size - 0.5) * 2;
      const ny = (y / size - 0.5) * 2;
      const radial = Math.sqrt(nx * nx + ny * ny);
      const edgeFade = radial > 0.78 ? Math.max(0, 1 - (radial - 0.78) / 0.22) : 1;

      if (dist < 28) {
        data[idx + 3] = 0;
      } else if (dist < 52) {
        const k = (dist - 28) / 24;
        data[idx + 3] = Math.round(a * k * edgeFade);
      } else {
        data[idx + 3] = Math.round(a * edgeFade);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return { texture, shirtHex };
}

interface UniformBundle {
  uReveal: { value: number };
  uMinY: { value: number };
  uMaxY: { value: number };
  uTime: { value: number };
  uWaveAmp: { value: number };
}

function attachKnitAndWaveShader(
  material: THREE.MeshStandardMaterial,
  uniforms: UniformBundle
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uReveal = uniforms.uReveal;
    shader.uniforms.uMinY = uniforms.uMinY;
    shader.uniforms.uMaxY = uniforms.uMaxY;
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uWaveAmp = uniforms.uWaveAmp;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uReveal;
        uniform float uMinY;
        uniform float uMaxY;
        uniform float uTime;
        uniform float uWaveAmp;
        varying float vWorldY;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 wp = modelMatrix * vec4(transformed, 1.0);
        float revealY = mix(uMinY, uMaxY, uReveal);
        float bandSize = (uMaxY - uMinY) * 0.14;
        float knitBand = smoothstep(bandSize, 0.0, abs(wp.y - revealY)) * (1.0 - smoothstep(0.92, 1.0, uReveal));
        float knitCurl = sin(wp.x * 85.0 + uTime * 18.0) * cos(wp.z * 85.0 - uTime * 14.0);
        transformed += normal * knitBand * 0.012 * knitCurl;
        transformed.y += knitBand * 0.008 * sin(wp.x * 65.0 + uTime * 20.0);

        float flexMask = smoothstep(uMaxY - 0.08, uMinY + 0.04, wp.y);
        float breeze = sin(wp.x * 8.0 + uTime * 2.1) * cos(wp.y * 7.0 - uTime * 1.6);
        transformed.z += breeze * 0.011 * flexMask * uWaveAmp;
        transformed.x += sin(wp.y * 7.5 + uTime * 1.8) * 0.005 * flexMask * uWaveAmp;
        vWorldY = wp.y;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uReveal;
        uniform float uMinY;
        uniform float uMaxY;
        varying float vWorldY;`
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        float fragRevealY = mix(uMinY, uMaxY, uReveal);
        if (uReveal < 0.999 && vWorldY > fragRevealY) discard;`
      );
  };
  material.customProgramCacheKey = () => 'cocoberrys-baked-knit-wave-v1';
}

const TShirtMeshGroup: React.FC<{
  imageUrl: string;
  knitKey: number;
  animMode: TeeAnimMode;
  isDragging: boolean;
  lastInteractAt: number;
  onPhaseChange: (phase: 'knitting' | 'turning' | 'idle') => void;
}> = ({
  imageUrl,
  knitKey,
  animMode,
  isDragging,
  lastInteractAt,
  onPhaseChange,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const { nodes } = useGLTF(GLB_PATH) as unknown as {
    nodes: { T_Shirt_male: THREE.Mesh };
  };
  const cottonTextures = useMemo(() => createCottonFabricTextures(), []);

  const [decalTexture, setDecalTexture] = useState<THREE.CanvasTexture | null>(
    null
  );
  const [shirtHex, setShirtHex] = useState<string>('#efe6d5');

  const uniforms = useMemo<UniformBundle>(
    () => ({
      uReveal: { value: 0 },
      uMinY: { value: -0.35 },
      uMaxY: { value: 0.35 },
      uTime: { value: 0 },
      uWaveAmp: { value: 0 },
    }),
    []
  );

  // Compute exact bounding box center & Y range for the unified sculpted T-shirt
  const { shirtGeo, centerOffset } = useMemo(() => {
    const geo = nodes.T_Shirt_male.geometry;
    geo.computeBoundingBox();
    const box = geo.boundingBox ?? new THREE.Box3();
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    uniforms.uMinY.value = -size.y * 0.54;
    uniforms.uMaxY.value = size.y * 0.54;

    return {
      shirtGeo: geo,
      centerOffset: [-center.x, -center.y, -center.z] as [number, number, number],
    };
  }, [nodes, uniforms]);

  const shirtMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(shirtHex),
      bumpMap: cottonTextures.bumpMap,
      bumpScale: 0.008,
      roughnessMap: cottonTextures.roughnessMap,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    attachKnitAndWaveShader(mat, uniforms);
    return mat;
  }, [shirtHex, cottonTextures, uniforms]);

  useEffect(() => {
    return () => {
      shirtMaterial.dispose();
    };
  }, [shirtMaterial]);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const extracted = extractPrintAndColorFromImage(img);
      setShirtHex(extracted.shirtHex);
      setDecalTexture((prev) => {
        prev?.dispose();
        return extracted.texture;
      });
    };
    img.src = imageUrl;

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  useEffect(() => {
    return () => {
      decalTexture?.dispose();
    };
  }, [decalTexture]);

  const phaseRef = useRef<'knitting' | 'turning' | 'idle'>('knitting');
  useEffect(() => {
    uniforms.uReveal.value = 0;
    uniforms.uWaveAmp.value = 0;
    phaseRef.current = 'knitting';
    onPhaseChange('knitting');
    if (groupRef.current) {
      groupRef.current.rotation.y = 0;
    }
  }, [imageUrl, knitKey, uniforms, onPhaseChange]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    uniforms.uTime.value += dt;

    if (uniforms.uReveal.value < 1) {
      uniforms.uReveal.value = Math.min(1, uniforms.uReveal.value + dt * 0.72);
    }

    const idleSeconds = (performance.now() - lastInteractAt) / 1000;
    const isIdle =
      animMode === 'wave' ||
      (animMode === 'auto' &&
        !isDragging &&
        uniforms.uReveal.value >= 1 &&
        idleSeconds > 3.0);

    const targetWave = isIdle ? 1 : 0;
    uniforms.uWaveAmp.value = THREE.MathUtils.lerp(
      uniforms.uWaveAmp.value,
      targetWave,
      Math.min(1, dt * 2.5)
    );

    const shouldTurn =
      animMode === 'turn' || (animMode === 'auto' && uniforms.uReveal.value > 0.75);
    if (groupRef.current && shouldTurn && !isDragging) {
      groupRef.current.rotation.y += dt * (isIdle ? 0.42 : 0.68);
    }

    const nextPhase =
      uniforms.uReveal.value < 0.99
        ? 'knitting'
        : isIdle
          ? 'idle'
          : 'turning';
    if (nextPhase !== phaseRef.current) {
      phaseRef.current = nextPhase;
      onPhaseChange(nextPhase);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        geometry={shirtGeo}
        material={shirtMaterial}
        position={centerOffset}
        castShadow
        receiveShadow
      >
        {decalTexture && uniforms.uReveal.value > 0.55 && (
          <Decal
            position={[0, 0.04, 0.15]}
            rotation={[0, 0, 0]}
            scale={[0.24, 0.24, 0.14]}
            map={decalTexture}
            polygonOffsetFactor={-4}
          />
        )}
      </mesh>
    </group>
  );
};

const CanvasViewportSync: React.FC = () => {
  const { camera, size, gl } = useThree();
  useEffect(() => {
    const sync = () => {
      window.dispatchEvent(new Event('resize'));
    };
    const t1 = setTimeout(sync, 120);
    const t2 = setTimeout(sync, 680);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera && size.height > 0) {
      camera.aspect = size.width / size.height;
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      gl.setSize(size.width, size.height);
    }
  }, [camera, size.width, size.height, gl]);

  return null;
};

export const TShirt3DShowcase: React.FC<TShirt3DShowcaseProps> = ({
  imageUrl,
  title,
  isDark = false,
  knitKey,
  animMode = 'auto',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [lastInteractAt, setLastInteractAt] = useState(() => performance.now());
  const [phase, setPhase] = useState<'knitting' | 'turning' | 'idle'>('knitting');

  const markInteracted = () => {
    setLastInteractAt(performance.now());
  };

  return (
    <div
      className="relative h-full min-h-[420px] w-full min-w-0 sm:min-h-[520px] lg:min-h-[620px]"
      onPointerDown={markInteracted}
    >
      <Canvas
        dpr={[1, 1.5]}
        style={{ width: '100%', height: '100%', display: 'block' }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0.02, 1.28], fov: 34 }}
        aria-label={`3D T-shirt showcase for ${title}`}
      >
        <CanvasViewportSync />
        <ambientLight intensity={1.05} />
        <directionalLight position={[2.5, 3.5, 3.5]} intensity={1.4} />
        <directionalLight position={[-2.5, 1.5, -2.5]} intensity={0.6} />
        <Suspense fallback={null}>
          <TShirtMeshGroup
            imageUrl={imageUrl}
            knitKey={knitKey}
            animMode={animMode}
            isDragging={isDragging}
            lastInteractAt={lastInteractAt}
            onPhaseChange={setPhase}
          />
        </Suspense>
        <OrbitControls
          makeDefault
          target={[0, 0, 0]}
          enableZoom
          minDistance={0.85}
          maxDistance={2.2}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minPolarAngle={Math.PI / 2 - 0.55}
          maxPolarAngle={Math.PI / 2 + 0.55}
          onStart={() => {
            setIsDragging(true);
            markInteracted();
          }}
          onEnd={() => {
            setIsDragging(false);
            markInteracted();
          }}
        />
      </Canvas>

      <span
        className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[10px] font-medium tracking-wide backdrop-blur-md ${
          isDark
            ? 'bg-black/45 text-white/65'
            : 'bg-white/75 text-neutral-600'
        }`}
      >
        {phase === 'knitting'
          ? 'Knitting 3D tee...'
          : phase === 'idle'
            ? 'Idle breeze • Drag to rotate • Scroll to zoom'
            : 'Drag to rotate • Scroll to zoom'}
      </span>
    </div>
  );
};

useGLTF.preload(GLB_PATH);
