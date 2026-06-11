"use client";

import React, { useRef, Suspense, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Float, ContactShadows, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

function FloatingComponent({ position, scale = 1, speed = 1, factor = 0.5, children }: any) {
  const ref = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(t * speed) * factor;
      ref.current.rotation.x = Math.cos(t * speed * 0.5) * 0.1;
      ref.current.rotation.y = Math.sin(t * speed * 0.5) * 0.1;
    }
  });

  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

function WatchScene() {
  const groupRef = useRef<THREE.Group>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouse({
        x: (e.clientX / window.innerWidth) - 0.5,
        y: (e.clientY / window.innerHeight) - 0.5,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      const autoRot = t * 0.15;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, autoRot + mouse.x * 0.5, 0.05);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, mouse.y * 0.2, 0.05);
    }
  });

  return (
    <group ref={groupRef}>
      {/* 1. Main Case (Emerald Green) */}
      <FloatingComponent position={[0, 0, 0]} speed={1.5} factor={0.1}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1, 1, 0.4, 64]} />
          <meshStandardMaterial 
            color="#064E3B" 
            metalness={1} 
            roughness={0.1} 
            envMapIntensity={2} 
          />
        </mesh>
      </FloatingComponent>

      {/* 2. Bezel (Royal Gold) */}
      <FloatingComponent position={[0, 0.4, 0]} speed={2} factor={0.15}>
        <mesh castShadow>
          <torusGeometry args={[1.05, 0.08, 16, 100]} />
          <meshStandardMaterial 
            color="#D4AF37" 
            metalness={1} 
            roughness={0.05} 
            envMapIntensity={3} 
          />
        </mesh>
      </FloatingComponent>

      {/* 3. Indicators */}
      <FloatingComponent position={[0, 0.25, 0]} speed={1.2} factor={0.08}>
        <mesh>
          <cylinderGeometry args={[0.92, 0.92, 0.02, 64]} />
          <meshStandardMaterial color="#0A0A0A" metalness={0.8} />
        </mesh>
        {[...Array(12)].map((_, i) => (
          <mesh 
            key={i} 
            position={[Math.cos(i * Math.PI / 6) * 0.78, 0.02, Math.sin(i * Math.PI / 6) * 0.78]}
          >
            <boxGeometry args={[0.04, 0.01, 0.12]} />
            <meshStandardMaterial color="#D4AF37" />
          </mesh>
        ))}
      </FloatingComponent>

      <FloatingComponent position={[0, 0.5, 0]} speed={2.5} factor={0.12}>
        <group rotation={[0, Math.PI / 4, 0]}>
          <mesh position={[0.3, 0, 0]}>
            <boxGeometry args={[0.6, 0.02, 0.02]} />
            <meshStandardMaterial color="#D4AF37" metalness={1} />
          </mesh>
          <mesh position={[0, 0, 0.2]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.4, 0.02, 0.02]} />
            <meshStandardMaterial color="#D4AF37" metalness={1} />
          </mesh>
        </group>
      </FloatingComponent>

      <FloatingComponent position={[0, 0, 0]} speed={0.8} factor={0.25}>
        <mesh>
          <torusGeometry args={[2.5, 0.01, 16, 100]} />
          <meshPhysicalMaterial 
            color="#D4AF37" 
            transparent 
            opacity={0.1} 
            transmission={0.9} 
            thickness={1}
            roughness={0}
          />
        </mesh>
      </FloatingComponent>

      <mesh scale={[10, 10, 1]} position={[0, 0, -5]}>
        <circleGeometry args={[1, 64]} />
        <MeshDistortMaterial 
          color="#064E3B" 
          speed={2} 
          distort={0.4} 
          transparent 
          opacity={0.03} 
        />
      </mesh>
    </group>
  );
}

export default function ThreeHero() {
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      gsap.fromTo(canvasRef.current, 
        { opacity: 0, scale: 0.8 }, 
        { opacity: 1, scale: 1, duration: 2, ease: "power4.out", delay: 0.5 }
      );
    }
  }, []);

  return (
    <div ref={canvasRef} className="w-full h-full relative">
      <Canvas 
        shadows 
        camera={{ position: [0, 4, 8], fov: 35 }}
        gl={{ alpha: true }} // Allow transparency
      >
        <ambientLight intensity={0.5} />
        
        <spotLight 
          position={[10, 20, 10]} 
          angle={0.15} 
          penumbra={1} 
          intensity={800} 
          color="#D4AF37" 
          castShadow 
        />
        <spotLight 
          position={[-10, 20, 5]} 
          angle={0.2} 
          penumbra={1} 
          intensity={500} 
          color="#064E3B" 
        />
        {/* Backlight to make the shape pop */}
        <pointLight position={[0, 0, -5]} intensity={1000} color="#D4AF37" />
        <pointLight position={[0, -2, 5]} intensity={200} color="#D4AF37" />

        <Suspense fallback={null}>
          <Environment preset="night" />
          <WatchScene />
          <ContactShadows 
            position={[0, -2.5, 0]} 
            opacity={0.4} 
            scale={15} 
            blur={3} 
            far={5} 
          />
        </Suspense>

        <OrbitControls 
          enableZoom={false} 
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>

      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,#0A0A0A_90%)] opacity-70" />
    </div>
  );
}
