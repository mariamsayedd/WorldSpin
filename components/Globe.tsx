'use client'; //components runs on client side

import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useRef } from 'react';

function Earth() {
  const texture = useLoader(THREE.TextureLoader, '/assets/earth.jpg');
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.002;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  );
}

export default function Globe() {
  return (
    <div className="w-full h-[500px]">
      <Canvas camera={{ position: [0, 0, 2.5] }}> 
        <ambientLight intensity={0.6} />
         <directionalLight 
            position={[5, 3, 5]} 
            intensity={2}
        />
        <pointLight position={[5, 5, 5]} intensity={1.2} />
        <Earth />
        <OrbitControls enableZoom={false} />
      </Canvas>
    </div>
  );
}
/*
Canva creates 3D scene, useFrame runs code every animation frame. useLoader loads textures/models
react-three os a helper library with prebuilt tools:
OrbitControls: mouse drag rotation + smooth camera control
TextureLoader: loads Earth image
useRef (pointer) to sphere to be able to rotate later on
useFrame rotates the sphere around vertical access slightly on each frame for animation (60 times/sec)
A mesh is a renderable 3D object. (geometry + material)
map = earth texture ( wraps world map around globe)
camera places 2.5 units away from earth
pointLight creates sun-like light source
 */