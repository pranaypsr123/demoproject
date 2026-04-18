import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, Box, Stars, OrbitControls, Trail } from '@react-three/drei';
import * as THREE from 'three';

// Rotating Globe Component
const RotatingGlobe = () => {
  const globeRef = useRef();
  
  useFrame(() => {
    if (globeRef.current) {
      globeRef.current.rotation.y += 0.002;
      globeRef.current.rotation.x += 0.001;
    }
  });
  
  return (
    <group ref={globeRef}>
      <Sphere args={[2, 64, 64]}>
        <meshStandardMaterial 
          color="#4a90e2" 
          emissive="#1a3e6f"
          emissiveIntensity={0.3}
          metalness={0.8}
          roughness={0.2}
        />
      </Sphere>
      <Sphere args={[2.05, 64, 64]}>
        <meshBasicMaterial 
          color="#88b4e8" 
          wireframe 
          transparent 
          opacity={0.15}
        />
      </Sphere>
    </group>
  );
};

// Floating Particles
const FloatingParticles = ({ count = 200 }) => {
  const particlesRef = useRef();
  
  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30 - 20;
    }
    return positions;
  }, [count]);
  
  useFrame(() => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += 0.0005;
    }
  });
  
  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#88b4e8" size={0.05} transparent opacity={0.6} />
    </points>
  );
};

// Floating Movie Clapper
const MovieClapper = () => {
  const clapperRef = useRef();
  const [hovered, setHovered] = React.useState(false);
  
  useFrame(({ clock }) => {
    if (clapperRef.current) {
      clapperRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.5) * 0.5;
      clapperRef.current.position.y = Math.sin(clock.getElapsedTime()) * 0.2;
    }
  });
  
  return (
    <group 
      ref={clapperRef}
      position={[-3, -1, -5]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <Box args={[1.5, 1.2, 0.3]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#e74c3c" metalness={0.7} roughness={0.3} />
      </Box>
      <Box args={[0.2, 1.5, 0.3]} position={[0.6, 0, 0]}>
        <meshStandardMaterial color="#f1c40f" metalness={0.8} />
      </Box>
      <Box args={[0.2, 1.5, 0.3]} position={[-0.6, 0, 0]}>
        <meshStandardMaterial color="#f1c40f" metalness={0.8} />
      </Box>
      {hovered && (
        <Box args={[1.3, 0.1, 0.4]} position={[0, 0.6, 0.2]}>
          <meshStandardMaterial color="#fff" emissive="#f1c40f" emissiveIntensity={0.5} />
        </Box>
      )}
    </group>
  );
};

// Main 3D Scene
const ThreeScene = () => {
  return (
    <div style={{ 
      position: 'fixed', 
      top: 0, 
      left: 0, 
      width: '100%', 
      height: '100%',
      zIndex: 0,
      background: 'linear-gradient(135deg, #0a0a2a 0%, #1a1a3a 50%, #2a1a4a 100%)'
    }}>
      <Canvas camera={{ position: [0, 0, 12], fov: 60 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -5, -10]} intensity={0.5} color="#4a90e2" />
        <directionalLight position={[5, 10, 5]} intensity={0.8} />
        <fog attach="fog" args={['#0a0a2a', 20, 50]} />
        
        <RotatingGlobe />
        <FloatingParticles count={300} />
        <MovieClapper />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade />
        
        <OrbitControls 
          enableZoom={false} 
          enablePan={false} 
          autoRotate 
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
};

export default ThreeScene;
