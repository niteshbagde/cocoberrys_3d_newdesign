import React, { Suspense, useMemo, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  Decal,
  ContactShadows,
  Environment,
  Float,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';
import { createCottonFabricTextures, createWoodGrainTextures } from '../utils/textures';

interface MannequinProps {
  shirtColor: string;
  printDataUrl: string;
  printScale: number;
  autoRotate: boolean;
  scrollProgress?: number;
  onShirtClick?: () => void;
  onShirtHoverChange?: (hovered: boolean) => void;
}

const GLB_PATH = `${import.meta.env.BASE_URL}models/cocoberrys-mannequin-tee.glb`;

/**
 * Smoothly interpolates the 3D camera across Nike-style scroll chapters
 * when scrollProgress changes, while still allowing OrbitControls drag.
 */
const ScrollCameraRig: React.FC<{ scrollProgress: number }> = ({ scrollProgress }) => {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(0, 0.35, 3.05), []);
  const prevScroll = useRef(scrollProgress);

  useFrame((_, delta) => {
    // Only drive camera when scroll is actively moving so OrbitControls stays free
    if (Math.abs(scrollProgress - prevScroll.current) > 0.0005) {
      if (scrollProgress < 0.33) {
        const t = scrollProgress / 0.33;
        targetPos.set(
          THREE.MathUtils.lerp(0, 0.82, t),
          THREE.MathUtils.lerp(0.35, 0.28, t),
          THREE.MathUtils.lerp(3.05, 1.85, t)
        );
      } else if (scrollProgress < 0.66) {
        const t = (scrollProgress - 0.33) / 0.33;
        targetPos.set(
          THREE.MathUtils.lerp(0.82, -0.72, t),
          THREE.MathUtils.lerp(0.28, 0.22, t),
          THREE.MathUtils.lerp(1.85, 2.25, t)
        );
      } else {
        const t = (scrollProgress - 0.66) / 0.34;
        targetPos.set(
          THREE.MathUtils.lerp(-0.72, 0, t),
          THREE.MathUtils.lerp(0.22, 0.35, t),
          THREE.MathUtils.lerp(2.25, 2.85, t)
        );
      }
      camera.position.lerp(targetPos, Math.min(1, delta * 5));
      camera.lookAt(0, 0.05, 0);
      prevScroll.current = scrollProgress;
    }
  });

  return null;
};

const BlenderMannequinWithTee: React.FC<MannequinProps> = ({
  shirtColor,
  printDataUrl,
  printScale,
  autoRotate,
  scrollProgress = 0,
  onShirtClick,
  onShirtHoverChange,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<number>(1);
  const { scene } = useGLTF(GLB_PATH);
  const [decalTexture, setDecalTexture] = useState<THREE.Texture | null>(null);

  const cottonTextures = useMemo(() => createCottonFabricTextures(), []);
  const woodTextures = useMemo(() => createWoodGrainTextures(), []);
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  const { otherMeshes, torsoMesh, sleeveMeshes } = useMemo(() => {
    const others: THREE.Mesh[] = [];
    const sleeves: THREE.Mesh[] = [];
    let torso: THREE.Mesh | null = null;

    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        const matName = Array.isArray(mesh.material)
          ? mesh.material[0]?.name
          : mesh.material?.name;

        if (matName === 'Wood_Oak') {
          mesh.material = new THREE.MeshStandardMaterial({
            map: woodTextures.map,
            bumpMap: woodTextures.bumpMap,
            bumpScale: 0.008,
            roughness: 0.5,
            metalness: 0.04,
          });
        } else if (matName === 'Cotton_Fabric' || mesh.name.startsWith('TShirt_')) {
          mesh.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(shirtColor),
            bumpMap: cottonTextures.bumpMap,
            bumpScale: 0.014,
            roughnessMap: cottonTextures.roughnessMap,
            roughness: 0.9,
            metalness: 0.0,
            sheen: 0.8,
            sheenRoughness: 0.82,
            sheenColor: new THREE.Color('#ffffff'),
          });
        }

        if (mesh.name === 'TShirt_Torso') {
          torso = mesh;
        } else if (mesh.name.startsWith('TShirt_')) {
          sleeves.push(mesh);
        } else {
          others.push(mesh);
        }
      }
    });

    return {
      otherMeshes: others,
      torsoMesh: torso as THREE.Mesh | null,
      sleeveMeshes: sleeves,
    };
  }, [clonedScene, shirtColor, cottonTextures, woodTextures]);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(printDataUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      setDecalTexture(tex);
    });
  }, [printDataUrl]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    // Combine scroll-driven rotation with gentle auto-rotate
    if (autoRotate) {
      groupRef.current.rotation.y += delta * 0.32;
    } else {
      const targetRot = scrollProgress * Math.PI * 1.35;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRot,
        Math.min(1, delta * 4)
      );
    }

    // Spring pulse back to 1.0 after clicking on the T-shirt
    if (pulseRef.current > 1.001) {
      pulseRef.current = THREE.MathUtils.lerp(pulseRef.current, 1, Math.min(1, delta * 10));
      groupRef.current.scale.setScalar(pulseRef.current);
    } else {
      groupRef.current.scale.setScalar(1);
    }
  });

  const handleShirtPointerDown = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    pulseRef.current = 1.055;
    onShirtClick?.();
  };

  const handlePointerOver = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onShirtHoverChange?.(true);
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto';
    onShirtHoverChange?.(false);
  };

  return (
    <group ref={groupRef} position={[0, -0.22, 0]}>
      {otherMeshes.map((mesh) => (
        <primitive key={mesh.uuid} object={mesh} />
      ))}

      {sleeveMeshes.map((mesh) => (
        <primitive
          key={mesh.uuid}
          object={mesh}
          onClick={handleShirtPointerDown}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        />
      ))}

      {torsoMesh && (
        <mesh
          geometry={torsoMesh.geometry}
          material={torsoMesh.material}
          position={torsoMesh.position}
          rotation={torsoMesh.rotation}
          scale={torsoMesh.scale}
          castShadow
          receiveShadow
          onClick={handleShirtPointerDown}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          {decalTexture && (
            <Decal
              position={[0, 0.82, 0.16]}
              rotation={[0, 0, 0]}
              scale={[printScale, printScale, 0.45]}
              map={decalTexture}
              polygonOffsetFactor={-4}
            />
          )}
        </mesh>
      )}
    </group>
  );
};

useGLTF.preload(GLB_PATH);

export const MannequinScene: React.FC<MannequinProps> = (props) => {
  const [shirtHovered, setShirtHovered] = useState(false);

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.35, 3.85], fov: 38 }}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        <color attach="background" args={['#0f131c']} />
        <fog attach="fog" args={['#0f131c', 5.5, 11]} />

        <ambientLight intensity={0.45} />
        <spotLight
          position={[3.2, 4.2, 3.8]}
          angle={0.42}
          penumbra={0.85}
          intensity={2.4}
          castShadow
          shadow-mapSize={[1024, 1024]}
          color="#fff5e4"
        />
        <pointLight position={[-3.2, 1.5, -2.5]} intensity={1.1} color="#7dd3fc" />
        <pointLight position={[0, 2.5, -3.5]} intensity={0.9} color="#fde68a" />

        <Environment preset="studio" environmentIntensity={0.45} />
        <ScrollCameraRig scrollProgress={props.scrollProgress ?? 0} />

        <Suspense fallback={null}>
          <Float speed={1.1} rotationIntensity={0.04} floatIntensity={0.08}>
            <BlenderMannequinWithTee
              {...props}
              onShirtHoverChange={setShirtHovered}
            />
          </Float>
        </Suspense>

        <ContactShadows
          position={[0, -1.26, 0]}
          opacity={0.55}
          scale={5.5}
          blur={2.4}
          far={2.5}
        />

        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={2.0}
          maxDistance={5.5}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.85}
        />
      </Canvas>

      {/* Interactive Click-on-Shirt HUD Badge */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between">
        <span
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition ${
            shirtHovered
              ? 'border-sky-400 bg-sky-400/20 text-sky-200'
              : 'border-white/15 bg-black/50 text-slate-300'
          }`}
        >
          {shirtHovered
            ? 'Click T-Shirt Now to Cycle Design ✨'
            : 'Tip: Click Directly on the 3D T-Shirt to Switch Designs'}
        </span>
      </div>
    </div>
  );
};
