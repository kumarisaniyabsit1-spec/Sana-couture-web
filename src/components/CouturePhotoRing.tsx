import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import * as THREE from 'three';
import type { Product } from '../types/store';
import { formatPKR, safeImageUrl } from '../utils/format';

interface CouturePhotoRingProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

const PANEL_COUNT = 8;
const CYLINDER_RADIUS = 3.15;
const CYLINDER_HEIGHT = 2.65;
const GAP_RADIANS = 0.065;

export default function CouturePhotoRing({
  products,
  onSelectProduct,
}: CouturePhotoRingProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelectProduct);
  onSelectRef.current = onSelectProduct;

  const [hoveredProduct, setHoveredProduct] = useState<Product | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const ringProducts = useMemo(() => {
    if (products.length === 0) return [];
    const list: Product[] = [];
    for (let i = 0; i < PANEL_COUNT; i += 1) {
      list.push(products[i % products.length]);
    }
    return list;
  }, [products]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || ringProducts.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    setWebglUnavailable(false);
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      40,
    );
    camera.position.set(0, 0.44, 6.3);
    camera.lookAt(0, -0.05, 0);

    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    const arcAngle = (Math.PI * 2) / PANEL_COUNT - GAP_RADIANS;
    const panelArcWidth = CYLINDER_RADIUS * arcAngle;
    const panelAspect = panelArcWidth / CYLINDER_HEIGHT;

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    const meshes: THREE.Mesh[] = [];
    const geometries: THREE.CylinderGeometry[] = [];
    const materials: THREE.MeshBasicMaterial[] = [];
    const textures: THREE.Texture[] = [];

    ringProducts.forEach((product, idx) => {
      const thetaStart = idx * ((Math.PI * 2) / PANEL_COUNT) + GAP_RADIANS * 0.5;
      const geometry = new THREE.CylinderGeometry(
        CYLINDER_RADIUS,
        CYLINDER_RADIUS,
        CYLINDER_HEIGHT,
        36,
        1,
        true,
        thetaStart,
        arcAngle,
      );
      geometries.push(geometry);

      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FFFFFF'),
        side: THREE.DoubleSide,
      });
      materials.push(material);

      const url = safeImageUrl(product.imageUrl);
      const texture = loader.load(url, (loadedTex) => {
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        loadedTex.minFilter = THREE.LinearFilter;
        loadedTex.magFilter = THREE.LinearFilter;
        loadedTex.wrapS = THREE.ClampToEdgeWrapping;
        loadedTex.wrapT = THREE.ClampToEdgeWrapping;

        const img = loadedTex.image as { width?: number; height?: number } | undefined;
        if (img && img.width && img.height) {
          const imgAspect = img.width / img.height;
          if (imgAspect > panelAspect) {
            const repeatX = panelAspect / imgAspect;
            loadedTex.repeat.set(repeatX, 1);
            loadedTex.offset.set((1 - repeatX) / 2, 0);
          } else {
            const repeatY = imgAspect / panelAspect;
            loadedTex.repeat.set(1, repeatY);
            // Bias slightly toward top so heads/necklines stay framed cleanly
            loadedTex.offset.set(0, Math.max(0, (1 - repeatY) * 0.85));
          }
        }
        material.needsUpdate = true;
      });
      textures.push(texture);
      material.map = texture;

      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData = { product };
      ringGroup.add(mesh);
      meshes.push(mesh);
    });

    // Interaction state
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let isDragging = false;
    let isHoveringCanvas = false;
    let lastX = 0;
    let dragDistance = 0;
    let velocity = 0;

    const updateHitTest = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData?.product as Product) ?? null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      dragDistance = 0;
      velocity = 0;
      renderer.domElement.setPointerCapture(e.pointerId);
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        dragDistance += Math.abs(dx);
        const deltaAngle = dx * 0.0052;
        ringGroup.rotation.y += deltaAngle;
        velocity = deltaAngle;
        return;
      }

      const hit = updateHitTest(e.clientX, e.clientY);
      setHoveredProduct((prev) => (prev?.id === hit?.id ? prev : hit));
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
      renderer.domElement.style.cursor = 'grab';

      if (dragDistance < 8) {
        const hit = updateHitTest(e.clientX, e.clientY);
        if (hit) {
          onSelectRef.current(hit);
        }
      }
    };

    const onPointerEnter = () => {
      isHoveringCanvas = true;
    };

    const onPointerLeave = () => {
      isHoveringCanvas = false;
      setHoveredProduct(null);
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointerenter', onPointerEnter);
    dom.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);

      if (!isDragging) {
        if (Math.abs(velocity) > 0.0002) {
          ringGroup.rotation.y += velocity;
          velocity *= 0.94;
        } else if (!prefersReducedMotion && !isHoveringCanvas) {
          ringGroup.rotation.y += 0.002;
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointerenter', onPointerEnter);
      dom.removeEventListener('pointerleave', onPointerLeave);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [ringProducts]);

  if (ringProducts.length === 0) {
    return (
      <div className="flex h-[440px] w-full items-center justify-center bg-[#FAF7F4] sm:h-[520px]">
        <div className="h-72 w-56 animate-pulse rounded-sm bg-[#E9DFF2]/60" />
      </div>
    );
  }

  if (webglUnavailable) {
    return (
      <div className="grid grid-cols-2 gap-4 py-4 sm:grid-cols-4">
        {ringProducts.slice(0, 4).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelectProduct(p)}
            className="group relative aspect-[3/4] overflow-hidden rounded-sm bg-[#F4EFE9] cursor-pointer"
          >
            <img
              src={safeImageUrl(p.imageUrl)}
              alt={p.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ))}
      </div>
    );
  }

  const displayProduct = hoveredProduct ?? ringProducts[0];

  return (
    <div className="relative w-full">
      <div
        ref={containerRef}
        role="region"
        aria-label="360-degree Sana Couture Panoramic Ring"
        className="h-[420px] w-full touch-pan-y select-none sm:h-[500px] lg:h-[540px]"
      />

      {/* Subtle Bottom Caption Bar */}
      <div className="mx-auto mt-1 flex max-w-3xl flex-wrap items-center justify-between gap-3 border-t border-[#29232B]/10 pt-3 text-xs text-[#29232B]/70">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-editorial text-base font-semibold text-[#29232B] truncate">
            {displayProduct.name}
          </span>
          <span aria-hidden="true" className="text-[#29232B]/30">
            ·
          </span>
          <span className="font-semibold text-[#6B233F] tabular-nums shrink-0">
            {formatPKR(displayProduct.price)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(displayProduct)}
          className="inline-flex items-center gap-1.5 font-semibold text-[#6B233F] hover:underline underline-offset-4 cursor-pointer shrink-0"
        >
          <span>View {displayProduct.categoryName} Piece</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
