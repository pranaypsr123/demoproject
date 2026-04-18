import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const SimpleThreeBackground = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    // Setup scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a2a);
    scene.fog = new THREE.FogExp2(0x0a0a2a, 0.002);

    // Setup camera
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 15;

    // Setup renderer
    const renderer = new THREE.WebGLRenderer({ alpha: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    // Create stars background
    const starsGeometry = new THREE.BufferGeometry();
    const starsCount = 3000;
    const starsPositions = new Float32Array(starsCount * 3);
    
    for (let i = 0; i < starsCount; i++) {
      starsPositions[i * 3] = (Math.random() - 0.5) * 2000;
      starsPositions[i * 3 + 1] = (Math.random() - 0.5) * 1000;
      starsPositions[i * 3 + 2] = (Math.random() - 0.5) * 500 - 100;
    }
    
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3));
    const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.5 });
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    // Create main sphere
    const sphereGeometry = new THREE.SphereGeometry(2, 64, 64);
    const sphereMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a90e2,
      emissive: 0x1a3e6f,
      emissiveIntensity: 0.3,
      metalness: 0.8,
      roughness: 0.2
    });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    scene.add(sphere);

    // Add wireframe sphere
    const wireframeGeometry = new THREE.SphereGeometry(2.05, 32, 32);
    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0x88b4e8,
      wireframe: true,
      transparent: true,
      opacity: 0.15
    });
    const wireframeSphere = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
    scene.add(wireframeSphere);

    // Add orbiting particles
    const particleCount = 800;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      const radius = 2.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = radius * Math.cos(phi);
    }
    
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({ color: 0x88b4e8, size: 0.05 });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Add floating particles around the scene
    const floatingParticleCount = 1500;
    const floatingGeometry = new THREE.BufferGeometry();
    const floatingPositions = new Float32Array(floatingParticleCount * 3);
    
    for (let i = 0; i < floatingParticleCount; i++) {
      floatingPositions[i * 3] = (Math.random() - 0.5) * 30;
      floatingPositions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      floatingPositions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 10;
    }
    
    floatingGeometry.setAttribute('position', new THREE.BufferAttribute(floatingPositions, 3));
    const floatingMaterial = new THREE.PointsMaterial({ color: 0x4a90e2, size: 0.03, transparent: true, opacity: 0.6 });
    const floatingParticles = new THREE.Points(floatingGeometry, floatingMaterial);
    scene.add(floatingParticles);

    // Add lights
    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7);
    scene.add(directionalLight);
    
    const backLight = new THREE.PointLight(0x4a90e2, 0.5);
    backLight.position.set(-5, 0, -5);
    scene.add(backLight);
    
    const fillLight = new THREE.PointLight(0x6c5ce7, 0.3);
    fillLight.position.set(3, 2, 4);
    scene.add(fillLight);

    // Animation
    const animate = () => {
      requestAnimationFrame(animate);
      
      sphere.rotation.y += 0.003;
      sphere.rotation.x += 0.002;
      wireframeSphere.rotation.y += 0.003;
      wireframeSphere.rotation.x += 0.002;
      particles.rotation.y += 0.002;
      stars.rotation.y -= 0.0002;
      floatingParticles.rotation.y += 0.0005;
      floatingParticles.rotation.x += 0.0003;
      
      renderer.render(scene, camera);
    };
    
    animate();

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    
    window.addEventListener('resize', handleResize);
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0
      }}
    />
  );
};

export default SimpleThreeBackground;
