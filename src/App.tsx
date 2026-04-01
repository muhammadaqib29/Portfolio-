import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.05);
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(0xffffff, 30);
    keyLight.position.set(10, 10, 10);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x4da6ff, 40);
    rimLight.position.set(-10, -10, 5);
    scene.add(rimLight);

    const sphereMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x020202,
      metalness: 1,
      roughness: 0.05,
      reflectivity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });

    const spheres: THREE.Mesh[] = [];
    const sphereConfigs = [
      { size: 1.2, pos: [-4.5, -3.5, 2] },
      { size: 0.5, pos: [-4, 3.5, 0] },
      { size: 0.3, pos: [-1.5, -4.5, -1] },
      { size: 0.6, pos: [6, 4, 0] },
      { size: 0.2, pos: [7, 1, -2] },
    ];

    sphereConfigs.forEach(cfg => {
      const geometry = new THREE.SphereGeometry(cfg.size, 128, 128);
      const sphere = new THREE.Mesh(geometry, sphereMaterial);
      sphere.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      scene.add(sphere);
      spheres.push(sphere);
    });

    const createWispyTrail = (color: number, count: number) => {
      const group = new THREE.Group();
      for (let j = 0; j < count; j++) {
        const points = [];
        const radiusX = 10 + Math.random() * 2;
        const radiusY = 5 + Math.random() * 2;
        const offset = Math.random() * Math.PI * 2;
        const drift = (Math.random() - 0.5) * 0.5;

        for (let i = 0; i <= 100; i++) {
          const t = i / 100;
          const angle = t * Math.PI * 2 + offset;
          points.push(new THREE.Vector3(
            Math.cos(angle) * radiusX,
            Math.sin(angle * 0.5) * radiusY + drift,
            Math.sin(angle) * (radiusX * 0.3)
          ));
        }

        const curve = new THREE.CatmullRomCurve3(points);
        const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(100));
        const material = new THREE.LineBasicMaterial({
          color: color,
          transparent: true,
          opacity: 0.05 + Math.random() * 0.1,
          blending: THREE.AdditiveBlending,
        });
        const line = new THREE.Line(geometry, material);
        group.add(line);
      }
      return group;
    };

    const trailGroup1 = createWispyTrail(0x4da6ff, 40);
    scene.add(trailGroup1);

    const trailGroup2 = createWispyTrail(0x4da6ff, 20);
    trailGroup2.rotation.z = Math.PI * 0.2;
    trailGroup2.scale.set(1.2, 1.2, 1.2);
    scene.add(trailGroup2);

    const starsCount = 2000;
    const starPositions = new Float32Array(starsCount * 3);
    for (let i = 0; i < starsCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 40;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    const starsGeometry = new THREE.BufferGeometry();
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starsMaterial = new THREE.PointsMaterial({
      size: 0.02,
      color: 0xffffff,
      transparent: true,
      opacity: 0.5,
    });
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    camera.position.z = 15;

    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      requestAnimationFrame(animate);

      const targetX = mouseX * 1;
      const targetY = -mouseY * 1;
      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      spheres.forEach((sphere, i) => {
        sphere.position.y += Math.sin(Date.now() * 0.0005 + i) * 0.002;
        sphere.rotation.y += 0.002;
      });

      trailGroup1.rotation.y += 0.0005;
      trailGroup2.rotation.y -= 0.0003;
      stars.rotation.y += 0.0001;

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
    <div className="relative w-full h-screen bg-[#010103] overflow-hidden font-sans selection:bg-blue-500/30">
      <div ref={containerRef} className="absolute inset-0 z-0" />
      
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(77,166,255,0.03)_0%,transparent_80%)]" />

      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-center px-4 pointer-events-none">
        <h2 className="text-white/60 text-lg md:text-xl font-medium mb-2 tracking-[0.15em]">
          Hey, I'm
        </h2>
        <h1 className="text-white text-7xl md:text-9xl font-bold mb-4 tracking-tight">
          John Doe
        </h1>
        <p className="text-[#4da6ff] text-lg md:text-xl font-bold mb-12 tracking-[0.4em] uppercase">
          Front-End Developer
        </p>
        
        <button className="pointer-events-auto group relative px-16 py-4 overflow-hidden rounded-full transition-all duration-500">
          <div className="absolute inset-0 bg-gradient-to-r from-[#3b82f6] to-[#2563eb] transition-transform duration-500 group-hover:scale-110" />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.3)_0%,transparent_70%)]" />
          <span className="relative text-white font-bold uppercase tracking-[0.15em] text-base">
            Hire Me
          </span>
          <div className="absolute -inset-2 bg-blue-600 rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-500 -z-10" />
        </button>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-20 pointer-events-none">
        <div className="w-[1px] h-16 bg-gradient-to-b from-transparent via-white to-transparent" />
      </div>
    </div>
  );
}
