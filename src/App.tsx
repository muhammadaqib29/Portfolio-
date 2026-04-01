import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xffffff, 15);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x4488ff, 20);
    pointLight2.position.set(-5, -5, 2);
    scene.add(pointLight2);

    const sphereMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x050505,
      metalness: 1,
      roughness: 0.1,
      reflectivity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    });

    const spheres: THREE.Mesh[] = [];
    const sphereConfigs = [
      { size: 0.7, pos: [-2.5, -1.8, 0] },
      { size: 0.35, pos: [-3, 2.2, -1] },
      { size: 0.25, pos: [3.5, 2.8, -2] },
      { size: 0.18, pos: [4.5, -2.2, -1.5] },
      { size: 0.12, pos: [-4.5, 0.8, -3] },
      { size: 0.08, pos: [2, 1.5, -4] },
    ];

    sphereConfigs.forEach(cfg => {
      const geometry = new THREE.SphereGeometry(cfg.size, 64, 64);
      const sphere = new THREE.Mesh(geometry, sphereMaterial);
      sphere.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      scene.add(sphere);
      spheres.push(sphere);
    });

    const createTrail = (color: number, opacity: number, scale: number, offset: number) => {
      const points = [];
      for (let i = 0; i <= 100; i++) {
        const t = i / 100;
        const angle = t * Math.PI * 2 - Math.PI;
        points.push(new THREE.Vector3(
          Math.cos(angle + offset) * (6 * scale),
          Math.sin(angle * 0.5) * (3 * scale),
          Math.sin(angle + offset) * (2 * scale)
        ));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const geometry = new THREE.TubeGeometry(curve, 128, 0.005, 8, false);
      const material = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: opacity,
        blending: THREE.AdditiveBlending,
      });
      return new THREE.Mesh(geometry, material);
    };

    const trails: THREE.Mesh[] = [];
    for (let i = 0; i < 15; i++) {
      const trail = createTrail(
        0x4488ff, 
        0.1 + Math.random() * 0.2, 
        0.8 + Math.random() * 0.4, 
        Math.random() * 0.5
      );
      scene.add(trail);
      trails.push(trail);
    }

    const particlesCount = 5000;
    const positions = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    const particlesGeometry = new THREE.BufferGeometry();
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.015,
      color: 0xffffff,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(stars);

    camera.position.z = 10;

    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      requestAnimationFrame(animate);

      const targetX = mouseX * 0.5;
      const targetY = -mouseY * 0.5;
      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      spheres.forEach((sphere, i) => {
        sphere.position.y += Math.sin(Date.now() * 0.001 + i) * 0.003;
        sphere.rotation.y += 0.005;
      });

      trails.forEach((trail, i) => {
        trail.rotation.y += 0.001 * (i % 2 === 0 ? 1 : -1);
        trail.rotation.z += 0.0005;
      });

      stars.rotation.y += 0.0002;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="relative w-full h-screen bg-[#020205] overflow-hidden font-sans selection:bg-blue-500/30">
      <div ref={containerRef} className="absolute inset-0 z-0" />
      
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.05)_0%,transparent_70%)]" />

      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-center px-4 pointer-events-none">
        <h2 className="text-white/80 text-xl md:text-2xl font-medium mb-1 tracking-[0.2em] uppercase">
          Hey, I'm
        </h2>
        <h1 className="text-white text-7xl md:text-9xl font-bold mb-6 tracking-tighter drop-shadow-[0_0_20px_rgba(255,255,255,0.1)]">
          John Doe
        </h1>
        <p className="text-[#60a5fa] text-xl md:text-2xl font-bold mb-12 tracking-[0.4em] uppercase drop-shadow-[0_0_10px_rgba(96,165,250,0.3)]">
          Front-End Developer
        </p>
        
        <button className="pointer-events-auto group relative px-14 py-5 overflow-hidden rounded-full transition-all duration-500">
          <div className="absolute inset-0 bg-gradient-to-r from-[#2563eb] to-[#3b82f6] transition-transform duration-500 group-hover:scale-110" />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.4)_0%,transparent_70%)]" />
          <span className="relative text-white font-black uppercase tracking-[0.2em] text-sm md:text-base">
            Hire Me
          </span>
          <div className="absolute -inset-1 bg-blue-500 rounded-full blur-xl opacity-40 group-hover:opacity-70 transition-opacity duration-500 -z-10" />
        </button>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-30 pointer-events-none">
        <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-white to-transparent" />
      </div>
    </div>
  );
}
