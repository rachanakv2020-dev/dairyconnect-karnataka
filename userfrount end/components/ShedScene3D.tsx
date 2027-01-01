import React, { useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

export type CameraView = 'iso' | 'top' | 'front' | 'side' | 'interior';

interface ShedScene3DProps {
  herdSize: number;
  selectedComponent: string;
  onSelectComponent: (id: string) => void;
  showRoof: boolean;
  cameraView: CameraView;
}

const CameraRig: React.FC<{ view: CameraView; length: number; width: number }> = ({
  view,
  length,
  width,
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    const scale = Math.max(length, width);
    const positions: Record<CameraView, [number, number, number]> = {
      iso: [scale * 0.95, scale * 0.62, scale * 0.95],
      top: [0, scale * 1.45, 0.01],
      front: [0, scale * 0.28, scale * 1.15],
      side: [scale * 1.18, scale * 0.28, 0],
      interior: [length * 0.42, 2.2, 0.4],
    };
    const [x, y, z] = positions[view];
    camera.position.set(x, y, z);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 1.0, 0);
      controlsRef.current.update();
    }
  }, [view, length, width, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={Math.PI / 2 - 0.04}
      minDistance={3}
      maxDistance={48}
    />
  );
};

// Minimalist stylized cow figure (friendly, lightweight geometry)
const CowFigure: React.FC<{ position: [number, number, number]; rotationY?: number; variant?: number }> = ({
  position,
  rotationY = 0,
  variant = 0,
}) => {
  const coat = variant % 3 === 0 ? '#5c4033' : variant % 3 === 1 ? '#f5f2eb' : '#a67b5b';
  const patch = variant % 3 === 1 ? '#2c2c2c' : '#efe9df';
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Body */}
      <RoundedBox args={[0.72, 0.68, 1.32]} radius={0.14} position={[0, 0.78, 0]} castShadow>
        <meshStandardMaterial color={coat} roughness={0.85} />
      </RoundedBox>
      {/* Spot */}
      <mesh position={[0.16, 0.86, 0.1]}>
        <boxGeometry args={[0.45, 0.34, 0.48]} />
        <meshStandardMaterial color={patch} roughness={0.85} />
      </mesh>
      {/* Head */}
      <RoundedBox args={[0.38, 0.38, 0.48]} radius={0.08} position={[0, 0.98, 0.78]} castShadow>
        <meshStandardMaterial color={coat} roughness={0.85} />
      </RoundedBox>
      {/* Muzzle */}
      <mesh position={[0, 0.88, 1.03]}>
        <boxGeometry args={[0.26, 0.18, 0.12]} />
        <meshStandardMaterial color="#d8a898" roughness={0.8} />
      </mesh>
      {/* Legs */}
      {[
        [-0.24, 0.25, -0.45],
        [0.24, 0.25, -0.45],
        [-0.24, 0.25, 0.45],
        [0.24, 0.25, 0.45],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.06, 0.05, 0.5, 8]} />
          <meshStandardMaterial color="#3c2f2f" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

export const ShedScene3D: React.FC<ShedScene3DProps> = ({
  herdSize,
  selectedComponent,
  onSelectComponent,
  showRoof,
  cameraView,
}) => {
  const doubleRow = herdSize > 5;
  const stallsPerRow = doubleRow ? Math.ceil(herdSize / 2) : herdSize;
  const bayWidth = 1.45;
  const shedLength = Math.max(7.2, stallsPerRow * bayWidth + 2.2);
  const shedWidth = doubleRow ? 9.6 : 6.2;
  const eaveHeight = 3.4;
  const ridgeHeight = doubleRow ? 5.2 : 4.55;

  const isSelected = (id: string) => selectedComponent === id;
  const highlight = (id: string, base: string, active: string) =>
    isSelected(id) ? active : base;

  const clickProps = (id: string) => ({
    onClick: (e: any) => {
      e.stopPropagation();
      onSelectComponent(id);
    },
    onPointerOver: (e: any) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => {
      document.body.style.cursor = 'auto';
    },
  });

  // Compute pillar X positions along shed length
  const pillarCount = Math.max(3, Math.ceil(shedLength / 3.2) + 1);
  const pillarXs = Array.from({ length: pillarCount }, (_, i) =>
    -shedLength / 2 + 0.35 + (i * (shedLength - 0.7)) / (pillarCount - 1),
  );

  const halfRoofSpan = shedWidth / 2 + 1.05; // wide monsoon overhang!
  const roofRise = ridgeHeight - eaveHeight;
  const slopeAngle = Math.atan2(roofRise, shedWidth / 2 + 0.5);
  const slopeLen = Math.sqrt((roofRise) ** 2 + halfRoofSpan ** 2);

  return (
    <Canvas
      shadows
      camera={{ position: [14, 9, 14], fov: 42 }}
      onPointerMissed={() => {}}
      className="h-full w-full"
    >
      <color attach="background" args={['#e8efe7']} />
      <fog attach="fog" args={['#e8efe7', 28, 62]} />

      {/* Warm natural daylight lighting */}
      <hemisphereLight args={['#fffdf5', '#5a7852', 0.9]} />
      <directionalLight
        position={[14, 22, 10]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
      />

      <CameraRig view={cameraView} length={shedLength} width={shedWidth} />

      {/* Farm ground terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#c9d7bd" roughness={1} />
      </mesh>
      {/* Subtle gravel yard pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, -0.01, 0]} receiveShadow>
        <planeGeometry args={[shedLength + 12, shedWidth + 10]} />
        <meshStandardMaterial color="#ded8ca" roughness={0.95} />
      </mesh>

      {/* Main concrete base slab */}
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow {...clickProps('resting')}>
        <boxGeometry args={[shedLength, 0.16, shedWidth]} />
        <meshStandardMaterial
          color={highlight('resting', '#c8c4b8', '#a6d4b7')}
          roughness={0.9}
        />
      </mesh>

      {/* Low perimeter curb walls (open sides for cross-ventilation) */}
      {[-shedWidth / 2 + 0.12, shedWidth / 2 - 0.12].map((z, i) => (
        <mesh key={i} position={[0, 0.42, z]} castShadow receiveShadow>
          <boxGeometry args={[shedLength, 0.52, 0.2]} />
          <meshStandardMaterial color="#ece7db" roughness={0.85} />
        </mesh>
      ))}

      {/* Structural Steel Pillars */}
      {pillarXs.map((px, i) => (
        <React.Fragment key={i}>
          <mesh position={[px, eaveHeight / 2, -shedWidth / 2 + 0.14]} castShadow {...clickProps('roof')}>
            <boxGeometry args={[0.16, eaveHeight, 0.16]} />
            <meshStandardMaterial color={highlight('roof', '#14452f', '#2f9b69')} metalness={0.4} roughness={0.45} />
          </mesh>
          <mesh position={[px, eaveHeight / 2, shedWidth / 2 - 0.14]} castShadow {...clickProps('roof')}>
            <boxGeometry args={[0.16, eaveHeight, 0.16]} />
            <meshStandardMaterial color={highlight('roof', '#14452f', '#2f9b69')} metalness={0.4} roughness={0.45} />
          </mesh>
        </React.Fragment>
      ))}

      {/* 1. RESTING AREA (rubber mats + stall dividers + cow figures) */}
      <group {...clickProps('resting')}>
        {Array.from({ length: stallsPerRow }).map((_, idx) => {
          const x = -shedLength / 2 + 1.1 + idx * bayWidth + 0.65;
          const rowConfigs = doubleRow
            ? [
                { z: -shedWidth / 2 + 1.75, rot: 0, showCow: idx * 2 < herdSize },
                { z: shedWidth / 2 - 1.75, rot: Math.PI, showCow: idx * 2 + 1 < herdSize },
              ]
            : [{ z: -shedWidth / 2 + 1.9, rot: 0, showCow: idx < herdSize }];

          return (
            <React.Fragment key={idx}>
              {rowConfigs.map((rc, rIdx) => (
                <group key={rIdx}>
                  {/* Rubber mat */}
                  <mesh position={[x, 0.175, rc.z]} receiveShadow>
                    <boxGeometry args={[bayWidth - 0.18, 0.03, 2.05]} />
                    <meshStandardMaterial
                      color={highlight('resting', '#2e3832', '#2e7d4f')}
                      roughness={0.85}
                    />
                  </mesh>
                  {/* Tubular divider */}
                  {idx < stallsPerRow - 1 && (
                    <mesh position={[x + bayWidth / 2, 0.72, rc.z]} castShadow>
                      <boxGeometry args={[0.05, 0.05, 1.85]} />
                      <meshStandardMaterial color="#8d9993" metalness={0.6} roughness={0.35} />
                    </mesh>
                  )}
                  {/* Stylized cow */}
                  {rc.showCow && (
                    <CowFigure
                      position={[x, 0.19, rc.z]}
                      rotationY={rc.rot}
                      variant={idx + rIdx}
                    />
                  )}
                </group>
              ))}
            </React.Fragment>
          );
        })}
      </group>

      {/* 2. FEEDING TROUGH (Manger) & WATER POINTS */}
      <group {...clickProps('feeding')}>
        {(doubleRow ? [-1.15, 1.15] : [0.2]).map((mz, i) => (
          <group key={i} position={[0, 0, mz]}>
            {/* Cement trough base */}
            <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
              <boxGeometry args={[shedLength - 1.2, 0.42, 0.85]} />
              <meshStandardMaterial color={highlight('feeding', '#d8d3c8', '#f0b949')} roughness={0.85} />
            </mesh>
            {/* Fresh green fodder fill */}
            <mesh position={[0, 0.59, 0]}>
              <boxGeometry args={[shedLength - 1.4, 0.1, 0.62]} />
              <meshStandardMaterial color="#4b9444" roughness={0.95} />
            </mesh>
          </group>
        ))}

        {/* Clean drinking water trough at shed end */}
        <group position={[shedLength / 2 - 0.85, 0, doubleRow ? 0 : 1.7]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[0.95, 0.58, 1.35]} />
            <meshStandardMaterial color={highlight('feeding', '#9faaa5', '#f0b949')} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[0.78, 0.06, 1.18]} />
            <meshStandardMaterial color="#4ca6c8" roughness={0.15} metalness={0.1} />
          </mesh>
        </group>
      </group>

      {/* 5. DRAINAGE GUTTER CHANNELS & SUMP */}
      <group {...clickProps('drainage')}>
        {(doubleRow ? [-shedWidth / 2 + 0.55, shedWidth / 2 - 0.55] : [-shedWidth / 2 + 0.55]).map(
          (dz, i) => (
            <mesh key={i} position={[0, 0.165, dz]} receiveShadow>
              <boxGeometry args={[shedLength - 0.4, 0.025, 0.34]} />
              <meshStandardMaterial color={highlight('drainage', '#4b5b63', '#2e86ab')} roughness={0.4} />
            </mesh>
          ),
        )}
        {/* Slurry sump pit outside */}
        <group position={[-shedLength / 2 - 1.4, 0, -shedWidth / 2 + 0.8]}>
          <mesh position={[0, 0.15, 0]} castShadow>
            <cylinderGeometry args={[0.95, 0.95, 0.32, 20]} />
            <meshStandardMaterial color={highlight('drainage', '#6d7570', '#2e86ab')} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.78, 0.78, 0.02, 20]} />
            <meshStandardMaterial color="#3c4c47" roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* 3. MILKING ZONE & CALF/SICK CARE BAY */}
      <group position={[shedLength / 2 + 2.55, 0, shedWidth / 4]} {...clickProps('milking')}>
        <mesh position={[0, 0.09, 0]} receiveShadow castShadow>
          <boxGeometry args={[3.4, 0.18, 3.6]} />
          <meshStandardMaterial color={highlight('milking', '#dce7e8', '#4fa6be')} roughness={0.6} />
        </mesh>
        {/* Washable half-height walls */}
        <mesh position={[1.6, 0.75, 0]} castShadow>
          <boxGeometry args={[0.18, 1.3, 3.6]} />
          <meshStandardMaterial color={highlight('milking', '#eff5f6', '#7bc4d6')} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.75, 1.7]} castShadow>
          <boxGeometry args={[3.4, 1.3, 0.18]} />
          <meshStandardMaterial color={highlight('milking', '#eff5f6', '#7bc4d6')} roughness={0.5} />
        </mesh>
        {/* Dry straw calf bedding */}
        <mesh position={[-0.6, 0.2, 0.6]}>
          <boxGeometry args={[1.6, 0.05, 1.4]} />
          <meshStandardMaterial color="#d8be7d" roughness={1} />
        </mesh>
        {/* Small calf */}
        <group position={[-0.6, 0.22, 0.6]} scale={[0.62, 0.62, 0.62]}>
          <CowFigure position={[0, 0, 0]} rotationY={-Math.PI / 3} variant={2} />
        </group>
        {/* Steel milk can */}
        <mesh position={[0.9, 0.48, -0.9]} castShadow>
          <cylinderGeometry args={[0.2, 0.22, 0.62, 16]} />
          <meshStandardMaterial color="#cdd6d9" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* 7. FODDER & EQUIPMENT STORAGE ROOM */}
      <group position={[shedLength / 2 + 2.55, 0, -shedWidth / 4 - 0.35]} {...clickProps('fodder')}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 2.7, 3.4]} />
          <meshStandardMaterial color={highlight('fodder', '#e9dfd0', '#c7a461')} roughness={0.85} />
        </mesh>
        {/* Storage room roof */}
        <mesh position={[0, 2.82, 0]} castShadow>
          <boxGeometry args={[3.8, 0.2, 3.8]} />
          <meshStandardMaterial color="#14452f" roughness={0.6} />
        </mesh>
        {/* Door */}
        <mesh position={[-1.71, 1.05, 0]}>
          <boxGeometry args={[0.06, 1.9, 1.1]} />
          <meshStandardMaterial color="#6e5034" roughness={0.8} />
        </mesh>
      </group>

      {/* 6. DUNG COLLECTION & MANURE COMPOSTING PIT (downwind) */}
      <group position={[-shedLength / 2 - 4.0, 0, -1.0]} {...clickProps('manure')}>
        {/* Concrete slab */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[3.8, 0.16, 4.8]} />
          <meshStandardMaterial color="#bdb7ab" roughness={0.9} />
        </mesh>
        {/* Retaining walls */}
        <mesh position={[-1.75, 0.45, 0]} castShadow>
          <boxGeometry args={[0.22, 0.8, 4.8]} />
          <meshStandardMaterial color={highlight('manure', '#a68b72', '#c97e42')} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[3.5, 0.75, 0.2]} />
          <meshStandardMaterial color={highlight('manure', '#a68b72', '#c97e42')} roughness={0.9} />
        </mesh>
        {/* Compost mound 1 (fresh) */}
        <mesh position={[0, 0.55, -1.2]} castShadow>
          <boxGeometry args={[2.8, 0.82, 1.9]} />
          <meshStandardMaterial color="#5b4129" roughness={1} />
        </mesh>
        {/* Compost mound 2 (cured dark) */}
        <mesh position={[0, 0.48, 1.2]} castShadow>
          <boxGeometry args={[2.8, 0.68, 1.9]} />
          <meshStandardMaterial color="#3c2b1c" roughness={1} />
        </mesh>
        {/* Light shade posts + roof */}
        {[
          [-1.75, -2.2],
          [1.75, -2.2],
          [-1.75, 2.2],
          [1.75, 2.2],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 1.25, z]}>
            <cylinderGeometry args={[0.06, 0.06, 2.5, 8]} />
            <meshStandardMaterial color="#4a5b50" />
          </mesh>
        ))}
        <mesh position={[0, 2.52, 0]} castShadow>
          <boxGeometry args={[4.2, 0.08, 5.2]} />
          <meshStandardMaterial color={highlight('manure', '#6d7a5e', '#c97e42')} transparent opacity={0.85} />
        </mesh>
      </group>

      {/* 4. ROOF, RIDGE VENTILATION & NATURAL LIGHT */}
      {showRoof && (
        <group {...clickProps('roof')}>
          {/* Left roof slope */}
          <mesh
            position={[0, eaveHeight + roofRise / 2 - 0.15, -halfRoofSpan / 2 - 0.15]}
            rotation={[slopeAngle, 0, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[shedLength + 1.2, 0.1, slopeLen]} />
            <meshStandardMaterial
              color={highlight('roof', '#f4f6f2', '#39a36f')}
              roughness={0.45}
              metalness={0.25}
            />
          </mesh>
          {/* Right roof slope */}
          <mesh
            position={[0, eaveHeight + roofRise / 2 - 0.15, halfRoofSpan / 2 + 0.15]}
            rotation={[-slopeAngle, 0, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[shedLength + 1.2, 0.1, slopeLen]} />
            <meshStandardMaterial
              color={highlight('roof', '#f4f6f2', '#39a36f')}
              roughness={0.45}
              metalness={0.25}
            />
          </mesh>
          {/* Elevated open ridge ventilation cap (forest green accent) */}
          <mesh position={[0, ridgeHeight + 0.34, 0]} castShadow>
            <boxGeometry args={[shedLength + 1.3, 0.12, 1.35]} />
            <meshStandardMaterial
              color={highlight('roof', '#14452f', '#d99b26')}
              roughness={0.4}
              metalness={0.35}
            />
          </mesh>
          {/* Ridge supports */}
          {pillarXs.map((px, i) => (
            <mesh key={i} position={[px, ridgeHeight + 0.08, 0]}>
              <boxGeometry args={[0.1, 0.45, 0.1]} />
              <meshStandardMaterial color="#14452f" />
            </mesh>
          ))}
        </group>
      )}

      {/* Decorative Neem / Farm trees */}
      {[
        [-shedLength / 2 - 2.5, 6.2],
        [shedLength / 2 + 5.6, 5.8],
        [shedLength / 2 + 6.0, -5.6],
      ].map(([tx, tz], i) => (
        <group key={i} position={[tx, 0, tz]}>
          <mesh position={[0, 1.6, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.25, 3.2, 8]} />
            <meshStandardMaterial color="#6a4d34" roughness={0.95} />
          </mesh>
          <mesh position={[0, 3.9, 0]} castShadow>
            <dodecahedronGeometry args={[1.65, 1]} />
            <meshStandardMaterial color={i === 1 ? '#2e7d4f' : '#3c8c53'} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </Canvas>
  );
};
