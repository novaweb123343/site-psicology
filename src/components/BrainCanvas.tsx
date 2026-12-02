import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader, GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {
  createParticleGlowTexture,
  createProceduralBrain,
  createSynapticFilaments,
} from '../three/brainBuilder';

interface BrainCanvasProps {
  modelUrl?: string;
  modelBuffer?: ArrayBuffer | null;
}

function createBlackAndGoldMaterial(sourceMat?: THREE.Material | null): THREE.MeshStandardMaterial {
  const std = sourceMat as THREE.MeshStandardMaterial | undefined;

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#070504'),
    metalness: 0.48,
    roughness: 0.26,
    envMapIntensity: 1.05,
    normalMap: std?.normalMap ?? null,
    normalScale: std?.normalScale
      ? std.normalScale.clone().multiplyScalar(1.25)
      : new THREE.Vector2(1, 1),
    bumpMap: std?.bumpMap ?? null,
    bumpScale: std?.bumpScale ?? 0.014,
    aoMap: std?.aoMap ?? null,
    aoMapIntensity: 1.5,
    roughnessMap: std?.roughnessMap ?? null,
  });

  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      #include <emissivemap_fragment>
      vec3 viewDirG = normalize(vViewPosition);
      vec3 normG = normalize(normal);
      float ndotvG = clamp(abs(dot(normG, viewDirG)), 0.0, 1.0);
      float rimGold = pow(1.0 - ndotvG, 1.62);
      vec3 obsidianTone = vec3(0.015, 0.011, 0.008);
      vec3 ivoryChampagneTone = vec3(0.98, 0.91, 0.80);
      diffuseColor.rgb = mix(obsidianTone, ivoryChampagneTone, smoothstep(0.14, 0.92, rimGold));
      totalEmissiveRadiance += vec3(0.90, 0.78, 0.62) * pow(1.0 - ndotvG, 1.85) * 1.15;
      `
    );
  };
  mat.customProgramCacheKey = () => 'black-and-gold-hologram-brain-v5';

  return mat;
}

export function BrainCanvas({ modelUrl, modelBuffer }: BrainCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const subjectRootRef = useRef<THREE.Group | null>(null);
  const isSoftwareGlRef = useRef<boolean>(false);
  const externalModelRef = useRef<THREE.Object3D | null>(null);
  const externalMaterialsRef = useRef<THREE.Material[]>([]);
  const proceduralRef = useRef<ReturnType<typeof createProceduralBrain> | null>(null);

  const [isInteracting, setIsInteracting] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();
    isSoftwareGlRef.current = isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 360;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.shadowMap.enabled = false;
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(2.85, 0.5, 3.42);

    let envTarget: THREE.WebGLRenderTarget | null = null;
    if (!isSoftwareGl) {
      try {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envTarget.texture;
        pmremGenerator.dispose();
      } catch {
        // Safe fallback to scene lights
      }
    }

    const ambientLight = new THREE.AmbientLight(0x4a341e, 0.32);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xd4b07a, 0x080504, 0.46);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe6c2, 1.85);
    keyLight.position.set(3.8, 4.2, 3.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe6be82, 2.55);
    rimLight.position.set(-4.2, 2.4, -3.6);
    scene.add(rimLight);

    const warmUnderLight = new THREE.PointLight(0xd4a462, 1.25, 8, 2);
    warmUnderLight.position.set(0.4, -2.2, 1.8);
    scene.add(warmUnderLight);

    // Subtle luminous champagne particles around the brain
    const particleCount = 150;
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2 * Math.PI;
      const phi = Math.acos(2 * v - 1);
      const radius = 1.38 + Math.random() * 1.55;
      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.cos(phi) * 0.85;
      particlePositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const glowTexture = createParticleGlowTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.068,
      map: glowTexture,
      color: new THREE.Color('#F2DEC0'),
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Organic ethereal neural filaments swirling around the brain
    const filaments = createSynapticFilaments();
    scene.add(filaments.group);

    const subjectRoot = new THREE.Group();
    subjectRootRef.current = subjectRoot;
    scene.add(subjectRoot);

    const procedural = createProceduralBrain();
    proceduralRef.current = procedural;
    subjectRoot.add(procedural.group);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = true;
    controls.zoomSpeed = 0.85;
    controls.minDistance = 2.2;
    controls.maxDistance = 6.5;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.9;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = Math.PI - 0.2;

    let userDragging = false;
    const onControlStart = () => {
      userDragging = true;
      setIsInteracting(true);
    };
    const onControlEnd = () => {
      userDragging = false;
      setIsInteracting(false);
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {
        // Ignore pre-compile errors
      }
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let isDisposed = false;
    const initialRect = container.getBoundingClientRect();
    let isInViewport =
      initialRect.top < window.innerHeight + 120 && initialRect.bottom > -120;
    let loopRunning = false;

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || gl.isContextLost?.() || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        gl.flush();
        const poll = () => {
          if (isDisposed || !isInViewport || document.hidden) {
            loopRunning = false;
            return;
          }
          const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (isDisposed || !isInViewport || document.hidden) {
        loopRunning = false;
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smooth continuous 3D rotation
      if (!userDragging) {
        subjectRoot.rotation.y += delta * 0.28;
        subjectRoot.rotation.x = Math.sin(elapsed * 0.6) * 0.055;
      }
      subjectRoot.position.y = Math.sin(elapsed * 0.95) * 0.06;

      // Counter-rotating swirling neural filaments & luminous particles
      filaments.group.rotation.y -= delta * 0.1;
      filaments.group.rotation.z = Math.sin(elapsed * 0.4) * 0.05;
      filaments.group.position.y = subjectRoot.position.y;

      particles.rotation.y -= delta * 0.045;
      particles.rotation.x = Math.sin(elapsed * 0.25) * 0.04;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const startLoop = () => {
      if (isDisposed || loopRunning || !isInViewport || document.hidden) return;
      loopRunning = true;
      clock.getDelta();
      tick();
    };

    const stopLoop = () => {
      loopRunning = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };

    // Initial pre-render so first frame is ready immediately, then run loop only when in viewport
    renderer.render(scene, camera);
    if (isInViewport && !document.hidden) {
      startLoop();
    }

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInViewport = Boolean(entry?.isIntersecting);
        if (isInViewport && !document.hidden) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );
    visibilityObserver.observe(container);

    const handleVisibilityChange = () => {
      if (!document.hidden && isInViewport) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      isDisposed = true;
      stopLoop();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();

      if (proceduralRef.current) {
        proceduralRef.current.dispose();
        proceduralRef.current = null;
      }
      externalMaterialsRef.current.forEach((m) => m.dispose());
      externalMaterialsRef.current = [];
      if (externalModelRef.current) {
        externalModelRef.current.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            (child as THREE.Mesh).geometry?.dispose();
          }
        });
        externalModelRef.current = null;
      }

      filaments.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      glowTexture.dispose();
      envTarget?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      subjectRootRef.current = null;
    };
  }, []);

  useEffect(() => {
    const subjectRoot = subjectRootRef.current;
    if (!subjectRoot) return;

    setLoadError(null);
    let cancelled = false;

    const cleanupExternal = () => {
      if (externalModelRef.current) {
        subjectRoot.remove(externalModelRef.current);
        externalModelRef.current.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            (child as THREE.Mesh).geometry?.dispose();
          }
        });
        externalModelRef.current = null;
      }
      externalMaterialsRef.current.forEach((m) => m.dispose());
      externalMaterialsRef.current = [];
    };

    const showProcedural = () => {
      cleanupExternal();
      if (!proceduralRef.current) {
        proceduralRef.current = createProceduralBrain();
      }
      if (!subjectRoot.children.includes(proceduralRef.current.group)) {
        subjectRoot.add(proceduralRef.current.group);
      }
    };

    if (!modelBuffer && !modelUrl) {
      showProcedural();
      return;
    }

    const mountGltf = (gltf: GLTF) => {
      if (cancelled || !subjectRootRef.current) return;

      cleanupExternal();
      if (proceduralRef.current) {
        subjectRoot.remove(proceduralRef.current.group);
      }

      const loaded = gltf.scene;
      loaded.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(loaded);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const targetScale = 2.1 / maxDim;

      loaded.position.sub(center).multiplyScalar(targetScale);
      loaded.scale.setScalar(targetScale);

      const newMats: THREE.Material[] = [];
      loaded.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = false;
          mesh.receiveShadow = false;
          if (!mesh.geometry.attributes.normal) {
            mesh.geometry.computeVertexNormals();
          }
          const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
          const blackAndGoldMat = createBlackAndGoldMaterial(origMat);
          newMats.push(blackAndGoldMat);
          mesh.material = blackAndGoldMat;
        }
      });

      externalMaterialsRef.current = newMats;
      externalModelRef.current = loaded;
      subjectRoot.add(loaded);
    };

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    loader.setDRACOLoader(dracoLoader);
    loader.setMeshoptDecoder(MeshoptDecoder);

    if (modelBuffer) {
      try {
        loader.parse(
          modelBuffer.slice(0),
          '',
          (gltf) => mountGltf(gltf),
          () => {
            if (!cancelled) {
              setLoadError('Não foi possível ler o arquivo .glb selecionado.');
              showProcedural();
            }
          }
        );
      } catch {
        setLoadError('Arquivo .glb inválido.');
        showProcedural();
      }
    } else if (modelUrl) {
      loader.load(
        modelUrl,
        (gltf) => mountGltf(gltf),
        undefined,
        () => {
          if (!cancelled) {
            setLoadError('Não foi possível carregar o modelo 3D.');
            showProcedural();
          }
        }
      );
    }

    return () => {
      cancelled = true;
      dracoLoader.dispose();
    };
  }, [modelUrl, modelBuffer]);

  return (
    <div className="relative w-full h-[360px] sm:h-[420px] md:h-[480px] lg:h-[520px] select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255, 240, 214, 0.14) 0%, rgba(164, 118, 62, 0.05) 42%, transparent 72%)',
        }}
      />

      {webglUnavailable ? (
        <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 rounded-2xl border border-[#D4B07A]/20 bg-[#140F0D]/70">
          <p className="font-editorial text-2xl text-[#E8D2B0]">
            Visualização 3D indisponível neste navegador
          </p>
          <p className="mt-2 text-xs text-[#9E8F82] max-w-xs">
            Ative a aceleração de hardware (WebGL) para interagir com o modelo tridimensional.
          </p>
        </div>
      ) : (
        <div
          ref={containerRef}
          aria-label="Ilustração tridimensional interativa de um cérebro humano com filamentos neurais"
          className={`w-full h-full ${isInteracting ? 'cursor-grabbing' : 'cursor-grab'}`}
        />
      )}

      {loadError && (
        <p className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-[#140F0D] border border-amber-400/50 text-xs text-amber-300 whitespace-nowrap">
          {loadError}
        </p>
      )}
      {!webglUnavailable && (
        <p className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 text-xs tracking-wide text-[#9E8F82]/85 whitespace-nowrap">
          Arraste para girar · Rodinha do mouse para zoom
        </p>
      )}
    </div>
  );
}
