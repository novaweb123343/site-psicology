import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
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
import { SITE_TRANSLATIONS } from '../config/translations';
import { useLanguage } from '../context/LanguageContext';

interface BrainCanvasProps {
  modelUrl?: string;
  modelBuffer?: ArrayBuffer | null;
  onSelectBrainFile?: (file: File) => void;
  compact?: boolean;
  onModelStatusChange?: (status: 'idle' | 'loading' | 'loaded' | 'error') => void;
}

function createBlackAndGoldMaterial(sourceMat?: THREE.Material | null): THREE.MeshPhysicalMaterial {
  const std = sourceMat as THREE.MeshStandardMaterial | undefined;

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#040302'),
    metalness: 0.78,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.75,
    normalMap: std?.normalMap ?? null,
    normalScale: std?.normalScale
      ? std.normalScale.clone().multiplyScalar(1.35)
      : new THREE.Vector2(1, 1),
    bumpMap: std?.bumpMap ?? null,
    bumpScale: std?.bumpScale ?? 0.016,
    aoMap: std?.aoMap ?? null,
    aoMapIntensity: 1.85,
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
      float oneMinusG = max(1.0 - ndotvG, 0.0001);
      float broadRimG = pow(oneMinusG, 1.38);
      float sharpRimG = pow(oneMinusG, 2.75);
      float coreGlossG = pow(ndotvG, 5.2);

      vec3 obsidianDeep = vec3(0.012, 0.009, 0.007);
      vec3 smokedBronze = vec3(0.20, 0.155, 0.11);
      vec3 champagneGlow = vec3(0.96, 0.88, 0.73);
      vec3 ivoryHot = vec3(1.00, 0.97, 0.90);

      vec3 baseG = mix(obsidianDeep, smokedBronze, smoothstep(0.08, 0.78, broadRimG));
      diffuseColor.rgb = mix(baseG, champagneGlow, smoothstep(0.26, 0.88, broadRimG));
      diffuseColor.rgb = mix(diffuseColor.rgb, ivoryHot, smoothstep(0.45, 0.96, sharpRimG));

      totalEmissiveRadiance += champagneGlow * broadRimG * 0.68;
      totalEmissiveRadiance += ivoryHot * sharpRimG * 1.48;
      totalEmissiveRadiance += smokedBronze * coreGlossG * 0.12;
      `
    );
  };
  mat.customProgramCacheKey = () => 'liquid-obsidian-champagne-brain-v7';

  return mat;
}

function createTwinklingParticleSystem(
  count: number,
  radiusMin: number,
  radiusMax: number,
  sizeMin: number,
  sizeMax: number,
  colorHex: string,
  baseOpacity: number,
  texture: THREE.CanvasTexture,
  pixelRatio: number,
  verticalSquash: number
) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const alphas = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2 * Math.PI;
    const phi = Math.acos(2 * v - 1);
    const radius = radiusMin + Math.pow(Math.random(), 0.85) * (radiusMax - radiusMin);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi) * verticalSquash;
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

    sizes[i] = sizeMin + Math.random() * (sizeMax - sizeMin);
    phases[i] = Math.random() * Math.PI * 2;
    alphas[i] = 0.45 + Math.random() * 0.55;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: baseOpacity },
      uMap: { value: texture },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute float aAlpha;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float twinkle = 0.55 + 0.45 * sin(uTime * 1.45 + aPhase);
        vAlpha = aAlpha * twinkle;
        gl_PointSize = aSize * uPixelRatio * (260.0 / max(-mvPosition.z, 0.8));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlpha;

      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        float alpha = tex.a * vAlpha * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(uColor * tex.rgb, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  return { points, geo, mat };
}

export function BrainCanvas({
  modelUrl,
  modelBuffer,
  onSelectBrainFile,
  compact = false,
  onModelStatusChange,
}: BrainCanvasProps) {
  const { lang } = useLanguage();
  const canvasCopy = SITE_TRANSLATIONS[lang].brainCanvas;
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const subjectRootRef = useRef<THREE.Group | null>(null);
  const isSoftwareGlRef = useRef<boolean>(false);
  const externalModelRef = useRef<THREE.Object3D | null>(null);
  const externalMaterialsRef = useRef<THREE.Material[]>([]);
  const proceduralRef = useRef<ReturnType<typeof createProceduralBrain> | null>(null);

  const [isInteracting, setIsInteracting] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [isLoadingModel, setIsLoadingModel] = useState(false);
  const [loadErrorCode, setLoadErrorCode] = useState<'invalid' | 'load' | 'read' | null>(null);
  const onModelStatusChangeRef = useRef(onModelStatusChange);

  useEffect(() => {
    onModelStatusChangeRef.current = onModelStatusChange;
  }, [onModelStatusChange]);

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
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.shadowMap.enabled = false;
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(2.95, 0.38, 3.05);

    let envTarget: THREE.WebGLRenderTarget | null = null;
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envTarget.texture;
      pmremGenerator.dispose();
    } catch {
      // Safe fallback to scene lights
    }

    const ambientLight = new THREE.AmbientLight(0x2d2219, 0.28);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xf6ead6, 0x050403, 0.56);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.35);
    keyLight.position.set(3.8, 4.4, 3.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf4dfc0, 3.15);
    rimLight.position.set(-4.2, 2.6, -3.4);
    scene.add(rimLight);

    const warmUnderLight = new THREE.PointLight(0xd9b37c, 1.45, 9, 2);
    warmUnderLight.position.set(0.5, -2.2, 2.1);
    scene.add(warmUnderLight);

    // Dual-layer golden halo: crisp micro-sparks around the brain + soft floating bokeh motes
    const sparkTexture = createParticleGlowTexture('spark');
    const bokehTexture = createParticleGlowTexture('bokeh');

    const sparkCloud = createTwinklingParticleSystem(
      240,
      1.08,
      2.65,
      0.045,
      0.125,
      '#FFF1D6',
      0.86,
      sparkTexture,
      pixelRatio,
      0.92
    );
    scene.add(sparkCloud.points);

    const bokehCloud = createTwinklingParticleSystem(
      42,
      1.35,
      3.15,
      0.18,
      0.42,
      '#D9B47E',
      0.34,
      bokehTexture,
      pixelRatio,
      0.98
    );
    scene.add(bokehCloud.points);

    // Sweeping organic golden neural filaments swirling around the brain
    const filaments = createSynapticFilaments();
    scene.add(filaments.group);

    const subjectRoot = new THREE.Group();
    subjectRootRef.current = subjectRoot;
    scene.add(subjectRoot);

    const procedural = createProceduralBrain();
    proceduralRef.current = procedural;
    subjectRoot.add(procedural.group);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 6.0;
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

      // Counter-rotating sweeping neural filaments & twinkling layered particle halos
      filaments.group.rotation.y -= delta * 0.095;
      filaments.group.rotation.z = Math.sin(elapsed * 0.36) * 0.055;
      filaments.group.position.y = subjectRoot.position.y;

      sparkCloud.mat.uniforms.uTime.value = elapsed;
      sparkCloud.points.rotation.y -= delta * 0.05;
      sparkCloud.points.rotation.x = Math.sin(elapsed * 0.25) * 0.04;

      bokehCloud.mat.uniforms.uTime.value = elapsed * 0.85;
      bokehCloud.points.rotation.y += delta * 0.025;
      bokehCloud.points.rotation.x = Math.cos(elapsed * 0.2) * 0.03;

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
      sparkCloud.geo.dispose();
      sparkCloud.mat.dispose();
      bokehCloud.geo.dispose();
      bokehCloud.mat.dispose();
      sparkTexture.dispose();
      bokehTexture.dispose();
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

    setLoadErrorCode(null);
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
      setIsLoadingModel(false);
      onModelStatusChangeRef.current?.('idle');
      showProcedural();
      return;
    }

    setIsLoadingModel(true);
    onModelStatusChangeRef.current?.('loading');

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
      setIsLoadingModel(false);
      onModelStatusChangeRef.current?.('loaded');
    };

    const loader = new GLTFLoader();
    loader.setCrossOrigin('anonymous');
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
              setIsLoadingModel(false);
              setLoadErrorCode('read');
              onModelStatusChangeRef.current?.('error');
              showProcedural();
            }
          }
        );
      } catch {
        setIsLoadingModel(false);
        setLoadErrorCode('invalid');
        onModelStatusChangeRef.current?.('error');
        showProcedural();
      }
    } else if (modelUrl) {
      loader.load(
        modelUrl,
        (gltf) => mountGltf(gltf),
        undefined,
        () => {
          if (!cancelled) {
            setIsLoadingModel(false);
            setLoadErrorCode('load');
            onModelStatusChangeRef.current?.('error');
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

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onSelectBrainFile) {
      onSelectBrainFile(file);
    }
    e.target.value = '';
  };

  const hasCustomModel = Boolean(modelBuffer || modelUrl);

  return (
    <div
      className={`group relative w-full select-none ${
        compact ? 'h-[260px] sm:h-[300px]' : 'h-[360px] sm:h-[420px] md:h-[480px] lg:h-[520px]'
      }`}
    >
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
            {canvasCopy.webglTitle}
          </p>
          <p className="mt-2 text-xs text-[#9E8F82] max-w-xs">
            {canvasCopy.webglBody}
          </p>
        </div>
      ) : (
        <div
          ref={containerRef}
          aria-label={canvasCopy.ariaLabel}
          className={`w-full h-full ${isInteracting ? 'cursor-grabbing' : 'cursor-grab'}`}
        />
      )}

      {onSelectBrainFile && !webglUnavailable && (
        <>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#140F0D]/90 border border-[#D4B07A]/35 text-[11px] text-[#E8D2B0] hover:border-[#E8D2B0]/70 hover:text-white transition-opacity cursor-pointer ${
              hasCustomModel ? 'opacity-0 group-hover:opacity-100 focus:opacity-100' : 'opacity-65 hover:opacity-100'
            }`}
          >
            <Upload className="w-3 h-3 text-[#D4B07A]" />
            <span>{hasCustomModel ? canvasCopy.replaceLabel : canvasCopy.uploadLabel}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".glb,.gltf"
            onChange={handleFileChange}
            className="hidden"
            aria-label={canvasCopy.uploadAria}
          />
        </>
      )}

      {isLoadingModel && !webglUnavailable && (
        <div className="pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#140F0D]/85 border border-[#D4B07A]/25 text-[11px] text-[#E8D2B0]">
          <Loader2 className="w-3 h-3 animate-spin text-[#D4B07A]" />
          <span>{lang === 'en' ? 'Loading 3D model...' : 'Carregando modelo 3D...'}</span>
        </div>
      )}

      {loadErrorCode && (
        <p className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-[#140F0D] border border-amber-400/50 text-xs text-amber-300 whitespace-nowrap z-20">
          {loadErrorCode === 'invalid'
            ? canvasCopy.invalidFile
            : loadErrorCode === 'load'
              ? canvasCopy.loadFailed
              : canvasCopy.readFailed}
        </p>
      )}
      {!webglUnavailable && (
        <p className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 text-xs tracking-wide text-[#9E8F82]/85 whitespace-nowrap">
          {canvasCopy.dragHint}
        </p>
      )}
    </div>
  );
}
