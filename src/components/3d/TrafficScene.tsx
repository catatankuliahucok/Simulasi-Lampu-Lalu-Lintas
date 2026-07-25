import React, { useEffect, useRef, useState } from 'react';
import {
  Engine,
  Scene,
  Vector2,
  Vector3,
  Color3,
  Color4,
  HemisphericLight,
  PointLight,
  SpotLight,
  MeshBuilder,
  StandardMaterial,
  ArcRotateCamera,
  Mesh,
  DirectionalLight,
  TransformNode,
  DynamicTexture,
} from '@babylonjs/core';
import { CameraPreset, LightState, PedestrianState, Vehicle, Pedestrian, VehicleDirection } from '../../types';

// --- PROCEDURAL TEXTURE GENERATORS ---
const createAsphaltTexture = (scene: Scene): DynamicTexture => {
  const dt = new DynamicTexture('asphaltDT', { width: 512, height: 512 }, scene, false);
  const ctx = dt.getContext();
  
  // Base asphalt slate
  ctx.fillStyle = '#22252a';
  ctx.fillRect(0, 0, 512, 512);

  // Aggregate stone noise particles
  for (let i = 0; i < 35000; i++) {
    const x = Math.floor(Math.random() * 512);
    const y = Math.floor(Math.random() * 512);
    const v = Math.floor(25 + Math.random() * 45);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Subtle tar & wear spots
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 2 + Math.random() * 10;
    ctx.fillStyle = 'rgba(15, 16, 18, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  dt.update();
  dt.uScale = 4;
  dt.vScale = 24;
  return dt;
};

const createGrassTexture = (scene: Scene): DynamicTexture => {
  const dt = new DynamicTexture('grassDT', { width: 512, height: 512 }, scene, false);
  const ctx = dt.getContext();
  ctx.fillStyle = '#2d5e2a';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 45000; i++) {
    const x = Math.floor(Math.random() * 512);
    const y = Math.floor(Math.random() * 512);
    const g = Math.floor(70 + Math.random() * 75);
    const r = Math.floor(25 + Math.random() * 35);
    const b = Math.floor(20 + Math.random() * 30);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, y, 2, 2);
  }

  dt.update();
  dt.uScale = 16;
  dt.vScale = 16;
  return dt;
};

const createConcreteTexture = (scene: Scene): DynamicTexture => {
  const dt = new DynamicTexture('concreteDT', { width: 512, height: 512 }, scene, false);
  const ctx = dt.getContext();
  ctx.fillStyle = '#9aa1a8';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 20000; i++) {
    const x = Math.floor(Math.random() * 512);
    const y = Math.floor(Math.random() * 512);
    const v = Math.floor(130 + Math.random() * 50);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Paving slab grid seams
  ctx.strokeStyle = '#6e747a';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  dt.update();
  dt.uScale = 8;
  dt.vScale = 8;
  return dt;
};

const createCurbTexture = (scene: Scene): DynamicTexture => {
  const dt = new DynamicTexture('curbDT', { width: 256, height: 64 }, scene, false);
  const ctx = dt.getContext();
  
  // Indonesian standard alternating Yellow & Black kerb stripes
  for (let x = 0; x < 256; x += 32) {
    const isYellow = (x / 32) % 2 === 0;
    ctx.fillStyle = isYellow ? '#f59e0b' : '#1e293b';
    ctx.fillRect(x, 0, 32, 64);
  }

  dt.update();
  dt.uScale = 16;
  dt.vScale = 1;
  return dt;
};

const createBuildingTexture = (scene: Scene, baseHex: string): DynamicTexture => {
  const dt = new DynamicTexture(`buildingDT_${baseHex}`, { width: 512, height: 512 }, scene, false);
  const ctx = dt.getContext();

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 15000; i++) {
    const x = Math.floor(Math.random() * 512);
    const y = Math.floor(Math.random() * 512);
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, 2, 2);
  }

  const windowCols = 8;
  const windowRows = 8;
  const colWidth = 512 / windowCols;
  const rowHeight = 512 / windowRows;

  for (let r = 0; r < windowRows; r++) {
    for (let c = 0; c < windowCols; c++) {
      const wx = c * colWidth + 12;
      const wy = r * rowHeight + 12;
      const ww = colWidth - 24;
      const wh = rowHeight - 24;

      ctx.fillStyle = '#334155';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);

      const isLit = (r + c) % 3 === 0;
      ctx.fillStyle = isLit ? '#fef08a' : '#1e293b';
      ctx.fillRect(wx, wy, ww, wh);

      if (!isLit) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + ww, wy);
        ctx.lineTo(wx, wy + wh);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  dt.update();
  dt.uScale = 1;
  dt.vScale = 2;
  return dt;
};

const createBarkTexture = (scene: Scene): DynamicTexture => {
  const dt = new DynamicTexture('barkDT', { width: 128, height: 256 }, scene, false);
  const ctx = dt.getContext();
  ctx.fillStyle = '#4a3525';
  ctx.fillRect(0, 0, 128, 256);

  for (let i = 0; i < 300; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 256;
    const h = 20 + Math.random() * 50;
    ctx.strokeStyle = Math.random() > 0.5 ? '#362417' : '#5c4331';
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y + h);
    ctx.stroke();
  }

  dt.update();
  dt.uScale = 1;
  dt.vScale = 3;
  return dt;
};
import { CameraPreset, LightState, PedestrianState, Vehicle, Pedestrian, VehicleDirection } from '../../types';

interface TrafficSceneProps {
  lightState: LightState;
  pedestrianState: PedestrianState;
  isNight: boolean;
  cameraPreset: CameraPreset;
  vehicles: Vehicle[];
  pedestrians: Pedestrian[];
  onPedestrianButtonPress?: () => void;
  onVehicleArrived?: () => void;
}

export const TrafficScene: React.FC<TrafficSceneProps> = ({
  lightState,
  pedestrianState,
  isNight,
  cameraPreset,
  vehicles,
  pedestrians,
  onPedestrianButtonPress,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const cameraRef = useRef<ArcRotateCamera | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Main & Cross Road Traffic Light Materials
  const redMatRef = useRef<StandardMaterial | null>(null);
  const yellowMatRef = useRef<StandardMaterial | null>(null);
  const greenMatRef = useRef<StandardMaterial | null>(null);

  const crossRedMatRef = useRef<StandardMaterial | null>(null);
  const crossYellowMatRef = useRef<StandardMaterial | null>(null);
  const crossGreenMatRef = useRef<StandardMaterial | null>(null);

  const pedWalkMatRef = useRef<StandardMaterial | null>(null);
  const pedStopMatRef = useRef<StandardMaterial | null>(null);

  // Spotlights
  const redSpotRef = useRef<SpotLight | null>(null);
  const yellowSpotRef = useRef<SpotLight | null>(null);
  const greenSpotRef = useRef<SpotLight | null>(null);
  const hemiLightRef = useRef<HemisphericLight | null>(null);
  const dirLightRef = useRef<DirectionalLight | null>(null);

  // Emergency Sirens Ref for flashing animation
  const sirenLightsRef = useRef<Map<string, { red: PointLight; blue: PointLight }>>(new Map());

  // Dynamic Meshes
  const vehicleMeshesRef = useRef<Map<string, Mesh>>(new Map());
  const pedestrianMeshesRef = useRef<Map<string, Mesh>>(new Map());

  // Initialize Babylon.js Scene
  useEffect(() => {
    if (!canvasRef.current) return;

    if (!Engine.isSupported()) {
      setWebglError('WebGL tidak didukung atau dinonaktifkan di peramban ini.');
      return;
    }

    let engine: Engine;
    try {
      engine = new Engine(canvasRef.current, true, {
        preserveDrawingBuffer: true,
        stencil: true,
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      try {
        engine = new Engine(canvasRef.current, false, {
          disableWebGL2Support: true,
          failIfMajorPerformanceCaveat: false,
        });
      } catch (err) {
        console.error('Babylon.js WebGL initialization failed:', err);
        setWebglError('Gagal menginisialisasi akselerasi grafik WebGL 3D.');
        return;
      }
    }

    engineRef.current = engine;
    setWebglError(null);

    const scene = new Scene(engine);
    sceneRef.current = scene;
    scene.clearColor = new Color4(0.85, 0.9, 0.95, 1.0);

    // Camera setup
    const camera = new ArcRotateCamera(
      'mainCamera',
      -Math.PI / 3.5,
      Math.PI / 3,
      32,
      new Vector3(0, 1.5, 0),
      scene
    );
    camera.attachControl(canvasRef.current, true);
    camera.lowerRadiusLimit = 5;
    camera.upperRadiusLimit = 75;
    camera.lowerBetaLimit = 0.1;
    camera.upperBetaLimit = Math.PI / 2 - 0.05;
    cameraRef.current = camera;

    // Ambient Lighting
    const hemiLight = new HemisphericLight('hemi', new Vector3(0, 1, 0), scene);
    hemiLight.intensity = 0.8;
    hemiLightRef.current = hemiLight;

    const dirLight = new DirectionalLight('dirLight', new Vector3(-1, -2, -1), scene);
    dirLight.position = new Vector3(20, 40, 20);
    dirLight.intensity = 0.9;
    dirLightRef.current = dirLight;

    // --- ENVIRONMENT & HIGHWAY WITH REALISTIC TEXTURES ---
    // Grass Ground Texture
    const grassMat = new StandardMaterial('grassMat', scene);
    grassMat.diffuseTexture = createGrassTexture(scene);
    grassMat.specularColor = new Color3(0.02, 0.05, 0.02);

    const ground = MeshBuilder.CreateGround('ground', { width: 120, height: 120 }, scene);
    ground.position.y = -0.05;
    ground.material = grassMat;

    // Asphalt Highway Roads
    const roadMat = new StandardMaterial('roadMat', scene);
    roadMat.diffuseTexture = createAsphaltTexture(scene);
    roadMat.specularColor = new Color3(0.08, 0.08, 0.08);

    const mainRoad = MeshBuilder.CreateGround('mainRoad', { width: 14, height: 120 }, scene);
    mainRoad.material = roadMat;

    const crossRoad = MeshBuilder.CreateGround('crossRoad', { width: 120, height: 14 }, scene);
    crossRoad.material = roadMat;

    // Concrete Sidewalks
    const concreteMat = new StandardMaterial('concreteMat', scene);
    concreteMat.diffuseTexture = createConcreteTexture(scene);
    concreteMat.specularColor = new Color3(0.1, 0.1, 0.1);

    const buildSidewalkBlock = (x: number, z: number, w: number, h: number) => {
      const sw = MeshBuilder.CreateBox(`sw_${x}_${z}`, { width: w, height: 0.2, depth: h }, scene);
      sw.position = new Vector3(x, 0.1, z);
      sw.material = concreteMat;
    };

    buildSidewalkBlock(-34, -34, 54, 54);
    buildSidewalkBlock(34, -34, 54, 54);
    buildSidewalkBlock(-34, 34, 54, 54);
    buildSidewalkBlock(34, 34, 54, 54);

    // Indonesian Standard Curb Markings (Yellow & Black Kerb Stripes)
    const curbMat = new StandardMaterial('curbMat', scene);
    curbMat.diffuseTexture = createCurbTexture(scene);

    const addCurbLine = (x: number, z: number, w: number, d: number, rotY: number = 0) => {
      const curb = MeshBuilder.CreateBox(`curb_${x}_${z}`, { width: w, height: 0.25, depth: d }, scene);
      curb.position = new Vector3(x, 0.2, z);
      curb.rotation.y = rotY;
      curb.material = curbMat;
    };

    // Curbs along road edges
    addCurbLine(-7.15, -34, 0.3, 54);
    addCurbLine(7.15, -34, 0.3, 54);
    addCurbLine(-7.15, 34, 0.3, 54);
    addCurbLine(7.15, 34, 0.3, 54);

    addCurbLine(-34, -7.15, 54, 0.3);
    addCurbLine(34, -7.15, 54, 0.3);
    addCurbLine(-34, 7.15, 54, 0.3);
    addCurbLine(34, 7.15, 54, 0.3);

    // Realistic 3D Buildings on City Blocks
    const createBuilding = (x: number, z: number, w: number, h: number, d: number, colorHex: string) => {
      const bMat = new StandardMaterial(`bMat_${x}_${z}`, scene);
      bMat.diffuseTexture = createBuildingTexture(scene, colorHex);

      const b = MeshBuilder.CreateBox(`bldg_${x}_${z}`, { width: w, height: h, depth: d }, scene);
      b.position = new Vector3(x, h / 2 + 0.2, z);
      b.material = bMat;

      // Roof rim
      const roof = MeshBuilder.CreateBox(`roof_${x}_${z}`, { width: w + 0.4, height: 0.4, depth: d + 0.4 }, scene);
      roof.position = new Vector3(x, h + 0.3, z);
      const roofMat = new StandardMaterial('roofMat', scene);
      roofMat.diffuseColor = new Color3(0.2, 0.22, 0.25);
      roof.material = roofMat;
    };

    // City Intersection Buildings
    createBuilding(-22, -22, 18, 16, 18, '#3b82f6'); // Blue Commercial
    createBuilding(-40, -22, 16, 22, 18, '#475569'); // Slate Tower
    createBuilding(22, -22, 18, 18, 18, '#059669');  // Emerald Office
    createBuilding(-22, 22, 18, 14, 18, '#d97706');  // Amber Retail
    createBuilding(22, 22, 18, 20, 18, '#6366f1');   // Indigo Complex

    // Roadside 3D Trees
    const barkMat = new StandardMaterial('barkMat', scene);
    barkMat.diffuseTexture = createBarkTexture(scene);

    const leafMat = new StandardMaterial('leafMat', scene);
    leafMat.diffuseColor = new Color3(0.15, 0.48, 0.18);

    const createTree = (x: number, z: number) => {
      const trunk = MeshBuilder.CreateCylinder(`trunk_${x}_${z}`, { height: 4, diameterTop: 0.4, diameterBottom: 0.6 }, scene);
      trunk.position = new Vector3(x, 2, z);
      trunk.material = barkMat;

      const foliage1 = MeshBuilder.CreateSphere(`fol1_${x}_${z}`, { diameter: 3.2 }, scene);
      foliage1.position = new Vector3(x, 4.5, z);
      foliage1.material = leafMat;

      const foliage2 = MeshBuilder.CreateSphere(`fol2_${x}_${z}`, { diameter: 2.4 }, scene);
      foliage2.position = new Vector3(x, 5.8, z);
      foliage2.material = leafMat;
    };

    // Trees along sidewalk strips
    createTree(-11, -16);
    createTree(-11, -28);
    createTree(11, -16);
    createTree(11, -28);
    createTree(-11, 16);
    createTree(-11, 28);
    createTree(11, 16);
    createTree(11, 28);

    // Road Markings (Yellow dividers, lane dashes, and stop lines)
    const whiteMat = new StandardMaterial('whiteMat', scene);
    whiteMat.diffuseColor = new Color3(0.95, 0.95, 0.95);

    const yellowLineMat = new StandardMaterial('yellowLineMat', scene);
    yellowLineMat.diffuseColor = new Color3(0.95, 0.8, 0.1);

    // Yellow Center Dividers
    const divNS = MeshBuilder.CreatePlane('divNS', { width: 0.35, height: 100 }, scene);
    divNS.rotation.x = Math.PI / 2;
    divNS.position = new Vector3(0, 0.01, 0);
    divNS.material = yellowLineMat;

    const divEW = MeshBuilder.CreatePlane('divEW', { width: 100, height: 0.35 }, scene);
    divEW.rotation.x = Math.PI / 2;
    divEW.position = new Vector3(0, 0.01, 0);
    divEW.material = yellowLineMat;

    // 4 Stop Lines for each direction at the intersection
    const makeStopLine = (x: number, z: number, rotY: number) => {
      const line = MeshBuilder.CreatePlane('stopLine', { width: 6.2, height: 0.6 }, scene);
      line.rotation.x = Math.PI / 2;
      line.rotation.z = rotY;
      line.position = new Vector3(x, 0.02, z);
      line.material = whiteMat;
    };

    makeStopLine(-3.5, -9.0, 0);            // Southbound Stop
    makeStopLine(3.5, 9.0, 0);             // Northbound Stop
    makeStopLine(-9.0, 3.5, Math.PI / 2);  // Westbound Stop
    makeStopLine(9.0, -3.5, Math.PI / 2);  // Eastbound Stop

    // Crosswalk Zebra Lines on all 4 branches
    const makeZebraCrosswalk = (centerX: number, centerZ: number, isVertical: boolean) => {
      for (let i = -5.5; i <= 5.5; i += 1.3) {
        const stripe = MeshBuilder.CreatePlane('zebra', { width: 0.6, height: 5.0 }, scene);
        stripe.rotation.x = Math.PI / 2;
        stripe.rotation.z = isVertical ? 0 : Math.PI / 2;
        stripe.position = isVertical
          ? new Vector3(i, 0.02, centerZ)
          : new Vector3(centerX, 0.02, i);
        stripe.material = whiteMat;
      }
    };

    makeZebraCrosswalk(0, -7.2, true);  // South Zebra
    makeZebraCrosswalk(0, 7.2, true);   // North Zebra
    makeZebraCrosswalk(-7.2, 0, false); // West Zebra
    makeZebraCrosswalk(7.2, 0, false);  // East Zebra

    // --- TRAFFIC LIGHT MASTS & SIGNALS ---
    const poleMat = new StandardMaterial('poleMat', scene);
    poleMat.diffuseColor = new Color3(0.18, 0.2, 0.22);

    const housingMat = new StandardMaterial('housingMat', scene);
    housingMat.diffuseColor = new Color3(0.08, 0.08, 0.1);

    const createLensMat = (color: Color3) => {
      const mat = new StandardMaterial('lensMat', scene);
      mat.diffuseColor = color.scale(0.3);
      mat.emissiveColor = new Color3(0, 0, 0);
      return mat;
    };

    // Main Traffic Light (North-South Main Highway)
    redMatRef.current = createLensMat(new Color3(1, 0.1, 0.1));
    yellowMatRef.current = createLensMat(new Color3(1, 0.8, 0.1));
    greenMatRef.current = createLensMat(new Color3(0.1, 1, 0.3));

    // Cross Traffic Light (East-West Highway)
    crossRedMatRef.current = createLensMat(new Color3(1, 0.1, 0.1));
    crossYellowMatRef.current = createLensMat(new Color3(1, 0.8, 0.1));
    crossGreenMatRef.current = createLensMat(new Color3(0.1, 1, 0.3));

    // Clean & Exact 4-Way Traffic Light Mast Generator
    const createSignalLight = (
      poleX: number,
      poleZ: number,
      boxX: number,
      boxZ: number,
      facingAngleRad: number,
      rMat: StandardMaterial,
      yMat: StandardMaterial,
      gMat: StandardMaterial
    ) => {
      // 1. Vertical Pole on Sidewalk
      const pole = MeshBuilder.CreateCylinder('pole', { height: 7, diameter: 0.35 }, scene);
      pole.position = new Vector3(poleX, 3.5, poleZ);
      pole.material = poleMat;

      // 2. Horizontal Cantilever Arm extending over the Driving Lane
      const armLength = Vector2.Distance(new Vector2(poleX, poleZ), new Vector2(boxX, boxZ));
      const arm = MeshBuilder.CreateCylinder('arm', { height: armLength, diameter: 0.25 }, scene);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = -Math.atan2(boxZ - poleZ, boxX - poleX);
      arm.position = new Vector3((poleX + boxX) / 2, 6.8, (poleZ + boxZ) / 2);
      arm.material = poleMat;

      // 3. Signal Housing Box & Lenses centered over lane at (boxX, 0, boxZ)
      const boxNode = new TransformNode(`boxNode_${poleX}_${poleZ}`, scene);
      boxNode.position = new Vector3(boxX, 0, boxZ);
      boxNode.rotation.y = facingAngleRad;

      const lightBox = MeshBuilder.CreateBox('lightBox', { width: 1.2, height: 3.2, depth: 0.8 }, scene);
      lightBox.position = new Vector3(0, 5.8, 0);
      lightBox.material = housingMat;
      lightBox.parent = boxNode;

      const rLens = MeshBuilder.CreateSphere('rLens', { diameter: 0.75 }, scene);
      rLens.position = new Vector3(0, 6.75, -0.4);
      rLens.material = rMat;
      rLens.parent = boxNode;

      const yLens = MeshBuilder.CreateSphere('yLens', { diameter: 0.75 }, scene);
      yLens.position = new Vector3(0, 5.8, -0.4);
      yLens.material = yMat;
      yLens.parent = boxNode;

      const gLens = MeshBuilder.CreateSphere('gLens', { diameter: 0.75 }, scene);
      gLens.position = new Vector3(0, 4.85, -0.4);
      gLens.material = gMat;
      gLens.parent = boxNode;

      // Visors
      [6.75, 5.8, 4.85].forEach((yPos) => {
        const visor = MeshBuilder.CreateCylinder('visor', { height: 0.3, diameter: 0.85, tessellation: 12 }, scene);
        visor.rotation.x = Math.PI / 2;
        visor.position = new Vector3(0, yPos + 0.1, -0.4);
        visor.material = housingMat;
        visor.parent = boxNode;
      });
    };

    // 4 TRAFFIC LIGHT MASTS (Directly at each stop line, hanging centered over the lane)
    // 1. Southbound (Utara -> Selatan): Pole (-7.5, -9.0), Box (-3.5, -9.0), Lenses face -Z
    createSignalLight(-7.5, -9.0, -3.5, -9.0, 0, redMatRef.current, yellowMatRef.current, greenMatRef.current);

    // 2. Northbound (Selatan -> Utara): Pole (+7.5, +9.0), Box (+3.5, +9.0), Lenses face +Z
    createSignalLight(+7.5, +9.0, +3.5, +9.0, Math.PI, redMatRef.current, yellowMatRef.current, greenMatRef.current);

    // 3. Eastbound (Barat -> Timur): Pole (-9.0, -7.5), Box (-9.0, -3.5), Lenses face -X
    createSignalLight(-9.0, -7.5, -9.0, -3.5, Math.PI / 2, crossRedMatRef.current, crossYellowMatRef.current, crossGreenMatRef.current);

    // 4. Westbound (Timur -> Barat): Pole (+9.0, +7.5), Box (+9.0, +3.5), Lenses face +X
    createSignalLight(+9.0, +7.5, +9.0, +3.5, -Math.PI / 2, crossRedMatRef.current, crossYellowMatRef.current, crossGreenMatRef.current);

    // Spotlights for Main Signal
    redSpotRef.current = new SpotLight('redSpot', new Vector3(-3.5, 6.75, -9.0), new Vector3(0, -0.8, -0.6), Math.PI / 3, 2, scene);
    yellowSpotRef.current = new SpotLight('yellowSpot', new Vector3(-3.5, 5.8, -9.0), new Vector3(0, -0.8, -0.6), Math.PI / 3, 2, scene);
    greenSpotRef.current = new SpotLight('greenSpot', new Vector3(-3.5, 4.85, -9.0), new Vector3(0, -0.8, -0.6), Math.PI / 3, 2, scene);

    redSpotRef.current.diffuse = new Color3(1, 0.1, 0.1);
    yellowSpotRef.current.diffuse = new Color3(1, 0.8, 0.1);
    greenSpotRef.current.diffuse = new Color3(0.1, 1, 0.3);

    // --- PEDESTRIAN SIGNAL BOX ---
    const pedStopMat = createLensMat(new Color3(1, 0.2, 0.2));
    const pedWalkMat = createLensMat(new Color3(0.2, 1, 0.4));
    pedStopMatRef.current = pedStopMat;
    pedWalkMatRef.current = pedWalkMat;

    const pedBox = MeshBuilder.CreateBox('pedBox', { width: 0.8, height: 1.5, depth: 0.6 }, scene);
    pedBox.position = new Vector3(-7.5, 2.8, -9);
    pedBox.material = housingMat;

    const pedStopLens = MeshBuilder.CreateSphere('pedStopLens', { diameter: 0.5 }, scene);
    pedStopLens.position = new Vector3(-7.5, 3.2, -8.7);
    pedStopLens.material = pedStopMat;

    const pedWalkLens = MeshBuilder.CreateSphere('pedWalkLens', { diameter: 0.5 }, scene);
    pedWalkLens.position = new Vector3(-7.5, 2.4, -8.7);
    pedWalkLens.material = pedWalkMat;

    // Pedestrian Push Button
    const btnCap = MeshBuilder.CreateCylinder('btnCap', { height: 0.15, diameter: 0.25 }, scene);
    btnCap.rotation.x = Math.PI / 2;
    btnCap.position = new Vector3(-7.5, 1.4, -8.8);
    const btnMat = new StandardMaterial('btnMat', scene);
    btnMat.diffuseColor = new Color3(0.9, 0.7, 0.1);
    btnCap.material = btnMat;

    btnCap.isPickable = true;
    scene.onPointerDown = (evt, pickResult) => {
      if (pickResult.hit && pickResult.pickedMesh && pickResult.pickedMesh.name === 'btnCap') {
        if (onPedestrianButtonPress) {
          onPedestrianButtonPress();
        }
      }
    };

    // Street Lamps
    const buildStreetLamp = (x: number, z: number) => {
      const lampPole = MeshBuilder.CreateCylinder('lampPole', { height: 6, diameter: 0.2 }, scene);
      lampPole.position = new Vector3(x, 3, z);
      lampPole.material = poleMat;

      const lampHead = MeshBuilder.CreateBox('lampHead', { width: 0.6, height: 0.2, depth: 1.2 }, scene);
      lampHead.position = new Vector3(x, 5.9, z);
      lampHead.material = housingMat;

      const lampLight = new PointLight(`lampLight_${x}_${z}`, new Vector3(x, 5.6, z), scene);
      lampLight.diffuse = new Color3(1, 0.9, 0.7);
      lampLight.intensity = 0.5;
    };

    buildStreetLamp(8, -18);
    buildStreetLamp(-8, 18);
    buildStreetLamp(-18, -8);
    buildStreetLamp(18, 8);

    // Render Loop & Emergency Siren Flasher Animation
    let alpha = 0;
    engine.runRenderLoop(() => {
      scene.render();
      alpha += 0.15;

      // Flash emergency lightbars for police and ambulances
      sirenLightsRef.current.forEach(({ red, blue }) => {
        const val = Math.sin(alpha);
        red.intensity = val > 0 ? 3.0 : 0.1;
        blue.intensity = val <= 0 ? 3.0 : 0.1;
      });
    });

    const handleResize = () => engine.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      engine.dispose();
    };
  }, []);

  // Update Main & Cross Signal Lights
  useEffect(() => {
    if (!redMatRef.current || !yellowMatRef.current || !greenMatRef.current) return;
    if (!crossRedMatRef.current || !crossYellowMatRef.current || !crossGreenMatRef.current) return;

    // Reset all
    redMatRef.current.emissiveColor = new Color3(0, 0, 0);
    yellowMatRef.current.emissiveColor = new Color3(0, 0, 0);
    greenMatRef.current.emissiveColor = new Color3(0, 0, 0);

    crossRedMatRef.current.emissiveColor = new Color3(0, 0, 0);
    crossYellowMatRef.current.emissiveColor = new Color3(0, 0, 0);
    crossGreenMatRef.current.emissiveColor = new Color3(0, 0, 0);

    if (redSpotRef.current) redSpotRef.current.intensity = 0;
    if (yellowSpotRef.current) yellowSpotRef.current.intensity = 0;
    if (greenSpotRef.current) greenSpotRef.current.intensity = 0;

    switch (lightState) {
      case 'RED':
        redMatRef.current.emissiveColor = new Color3(1, 0.15, 0.15);
        if (redSpotRef.current) redSpotRef.current.intensity = 3.5;
        // Cross road gets GREEN signal when main is RED!
        crossGreenMatRef.current.emissiveColor = new Color3(0.2, 1, 0.4);
        break;
      case 'YELLOW':
        yellowMatRef.current.emissiveColor = new Color3(1, 0.85, 0.15);
        if (yellowSpotRef.current) yellowSpotRef.current.intensity = 3.5;
        crossRedMatRef.current.emissiveColor = new Color3(1, 0.15, 0.15);
        break;
      case 'FLASHING_YELLOW':
        yellowMatRef.current.emissiveColor = new Color3(1, 0.85, 0.15);
        crossYellowMatRef.current.emissiveColor = new Color3(1, 0.85, 0.15);
        break;
      case 'GREEN':
        greenMatRef.current.emissiveColor = new Color3(0.2, 1, 0.4);
        if (greenSpotRef.current) greenSpotRef.current.intensity = 3.5;
        // Cross road gets RED signal when main is GREEN!
        crossRedMatRef.current.emissiveColor = new Color3(1, 0.15, 0.15);
        break;
    }
  }, [lightState]);

  // Update Pedestrian Light
  useEffect(() => {
    if (!pedWalkMatRef.current || !pedStopMatRef.current) return;
    if (pedestrianState === 'WALK' || pedestrianState === 'FLASHING_WALK') {
      pedWalkMatRef.current.emissiveColor = new Color3(0.2, 1, 0.4);
      pedStopMatRef.current.emissiveColor = new Color3(0, 0, 0);
    } else {
      pedWalkMatRef.current.emissiveColor = new Color3(0, 0, 0);
      pedStopMatRef.current.emissiveColor = new Color3(1, 0.15, 0.15);
    }
  }, [pedestrianState]);

  // Day/Night atmosphere
  useEffect(() => {
    if (!sceneRef.current || !hemiLightRef.current || !dirLightRef.current) return;
    const scene = sceneRef.current;
    if (isNight) {
      scene.clearColor = new Color4(0.05, 0.07, 0.12, 1.0);
      hemiLightRef.current.intensity = 0.15;
      dirLightRef.current.intensity = 0.1;
    } else {
      scene.clearColor = new Color4(0.85, 0.9, 0.95, 1.0);
      hemiLightRef.current.intensity = 0.8;
      dirLightRef.current.intensity = 0.9;
    }
  }, [isNight]);

  // Camera Presets
  useEffect(() => {
    if (!cameraRef.current) return;
    const camera = cameraRef.current;
    switch (cameraPreset) {
      case 'ORBIT':
        camera.setPosition(new Vector3(-22, 18, -26));
        camera.setTarget(new Vector3(0, 1.5, 0));
        break;
      case 'TOP_DOWN':
        camera.setPosition(new Vector3(0, 48, 0.01));
        camera.setTarget(new Vector3(0, 0, 0));
        break;
      case 'DRIVER':
        camera.setPosition(new Vector3(-3.5, 1.8, -25));
        camera.setTarget(new Vector3(-3.5, 1.8, 5));
        break;
      case 'PEDESTRIAN':
        camera.setPosition(new Vector3(-7.5, 1.6, -11));
        camera.setTarget(new Vector3(2, 1.6, -7));
        break;
      case 'SIGNAL_CLOSEUP':
        camera.setPosition(new Vector3(-4.2, 5.8, -13));
        camera.setTarget(new Vector3(-4.2, 5.8, -8.5));
        break;
    }
  }, [cameraPreset]);

  // SYNCHRONIZE 3D VEHICLES
  useEffect(() => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    const currentMap = vehicleMeshesRef.current;
    const activeIds = new Set(vehicles.map((v) => v.id));

    // Remove old vehicle meshes & siren lights
    currentMap.forEach((mesh, id) => {
      if (!activeIds.has(id)) {
        mesh.dispose();
        currentMap.delete(id);
        sirenLightsRef.current.delete(id);
      }
    });

    // Create or update vehicle 3D meshes
    vehicles.forEach((v) => {
      let carMesh = currentMap.get(v.id);

      if (!carMesh) {
        carMesh = create3DVehicleMesh(v, scene, sirenLightsRef);
        currentMap.set(v.id, carMesh);
      }

      // Position and Rotate Mesh based on Direction
      applyVehicleTransform(carMesh, v.direction, v.position);
    });
  }, [vehicles]);

  // SYNCHRONIZE PEDESTRIAN MESHES
  useEffect(() => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    const currentMap = pedestrianMeshesRef.current;
    const activeIds = new Set(pedestrians.map((p) => p.id));

    currentMap.forEach((mesh, id) => {
      if (!activeIds.has(id)) {
        mesh.dispose();
        currentMap.delete(id);
      }
    });

    pedestrians.forEach((p) => {
      let pedMesh = currentMap.get(p.id);
      if (!pedMesh) {
        pedMesh = MeshBuilder.CreateCylinder(`ped_${p.id}`, { height: 1.6, diameter: 0.6 }, scene);
        const pedMat = new StandardMaterial(`pedMat_${p.id}`, scene);
        pedMat.diffuseColor = new Color3(0.2, 0.5, 0.8);
        pedMesh.material = pedMat;

        const head = MeshBuilder.CreateSphere(`pedHead_${p.id}`, { diameter: 0.5 }, scene);
        head.position = new Vector3(0, 1.1, 0);
        head.parent = pedMesh;

        currentMap.set(p.id, pedMesh);
      }
      pedMesh.position = new Vector3(p.positionX, 0.8, p.positionZ);
    });
  }, [pedestrians]);

  if (webglError) {
    return (
      <div className="relative w-full h-full min-h-[420px] rounded-2xl overflow-hidden border border-slate-700/60 shadow-2xl bg-slate-900 flex flex-col items-center justify-center p-6 text-center text-slate-300">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mb-4 text-2xl shadow-lg">
          ⚠️
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Simulasi 3D Membutuhkan WebGL</h3>
        <p className="max-w-md text-sm text-slate-400 mb-4">{webglError}</p>
        <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl text-xs text-slate-400 max-w-lg text-left space-y-1">
          <p className="font-semibold text-slate-300">Cara Mengaktifkan WebGL:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Buka pengaturan browser Anda (Chrome / Edge / Firefox / Safari).</li>
            <li>Cari "Hardware Acceleration" (Akselerasi Perangkat Keras) dan pastikan AKTIF.</li>
            <li>Muat ulang halaman ini.</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-slate-700/60 shadow-2xl bg-slate-900">
      <canvas ref={canvasRef} className="w-full h-full outline-none cursor-grab active:cursor-grabbing" />

      {/* Floating 3D Overlay Badge */}
      <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-slate-900/80 backdrop-blur-md rounded-lg border border-slate-700/80 text-xs font-mono text-slate-300 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        Babylon.js 3D Multi-Lane Highway Simulation
      </div>

      {/* Helper Tooltip */}
      <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-700 text-xs text-slate-300 shadow-xl flex items-center gap-2">
        <span className="bg-amber-500/20 text-amber-300 p-1 rounded font-mono font-semibold">Simulasi Mobil</span>
        Seret tetikus untuk kamera 3D. Kendaraan berhenti otomatis saat lampu Merah.
      </div>
    </div>
  );
};

// Helper: Transform 3D Vehicle Position and Rotation based on direction
function applyVehicleTransform(mesh: Mesh, direction: VehicleDirection, position: number) {
  switch (direction) {
    case 'SOUTHBOUND': // Main Road Lane 1 (driving -Z -> +Z)
      mesh.position = new Vector3(-3.5, 0.75, position);
      mesh.rotation.y = 0;
      break;
    case 'NORTHBOUND': // Main Road Lane 2 (driving +Z -> -Z)
      mesh.position = new Vector3(3.5, 0.75, -position);
      mesh.rotation.y = Math.PI;
      break;
    case 'EASTBOUND': // Cross Highway Lane 1 (driving -X -> +X)
      mesh.position = new Vector3(position, 0.75, -3.5);
      mesh.rotation.y = Math.PI / 2;
      break;
    case 'WESTBOUND': // Cross Highway Lane 2 (driving +X -> -X)
      mesh.position = new Vector3(-position, 0.75, 3.5);
      mesh.rotation.y = -Math.PI / 2;
      break;
  }
}

// Helper: Factory for 3D Vehicles (Sedan, SUV, Bus, Truck, Police, Ambulance, Motorcycle)
function create3DVehicleMesh(
  v: Vehicle,
  scene: Scene,
  sirenLightsRef: React.MutableRefObject<Map<string, { red: PointLight; blue: PointLight }>>
): Mesh {
  const rootMesh = new Mesh(`v_root_${v.id}`, scene);

  // Shiny Metallic Glossy Body Paint
  const bodyMat = new StandardMaterial(`vMat_${v.id}`, scene);
  bodyMat.diffuseColor = Color3.FromHexString(v.color);
  bodyMat.specularColor = new Color3(0.8, 0.8, 0.85);
  bodyMat.specularPower = 64;

  const glassMat = new StandardMaterial('glassMat', scene);
  glassMat.diffuseColor = new Color3(0.05, 0.1, 0.18);
  glassMat.specularColor = new Color3(1, 1, 1);
  glassMat.specularPower = 128;

  const hlMat = new StandardMaterial('hlMat', scene);
  hlMat.emissiveColor = new Color3(1, 0.98, 0.85);

  const tlMat = new StandardMaterial('tlMat', scene);
  tlMat.emissiveColor = new Color3(1, 0.1, 0.1);

  const wheelMat = new StandardMaterial('wheelMat', scene);
  wheelMat.diffuseColor = new Color3(0.1, 0.11, 0.13);
  wheelMat.specularColor = new Color3(0.1, 0.1, 0.1);

  const rimMat = new StandardMaterial('rimMat', scene);
  rimMat.diffuseColor = new Color3(0.8, 0.85, 0.9);
  rimMat.specularColor = new Color3(1, 1, 1);
  rimMat.specularPower = 64;

  const addWheels = (width: number, length: number, yOffset: number = -0.3, diameter: number = 0.8) => {
    const positions = [
      new Vector3(-width / 2 - 0.05, yOffset, length / 2 - 0.8),
      new Vector3(width / 2 + 0.05, yOffset, length / 2 - 0.8),
      new Vector3(-width / 2 - 0.05, yOffset, -length / 2 + 0.8),
      new Vector3(width / 2 + 0.05, yOffset, -length / 2 + 0.8),
    ];
    positions.forEach((pos, idx) => {
      const tire = MeshBuilder.CreateCylinder(`tire_${v.id}_${idx}`, { height: 0.28, diameter }, scene);
      tire.rotation.z = Math.PI / 2;
      tire.position = pos;
      tire.material = wheelMat;
      tire.parent = rootMesh;

      const rim = MeshBuilder.CreateCylinder(`rim_${v.id}_${idx}`, { height: 0.3, diameter: diameter * 0.55 }, scene);
      rim.rotation.z = Math.PI / 2;
      rim.position = pos;
      rim.material = rimMat;
      rim.parent = rootMesh;
    });
  };

  if (v.type === 'bus') {
    // City Bus
    const busBody = MeshBuilder.CreateBox(`bus_${v.id}`, { width: 2.6, height: 2.6, depth: 9.0 }, scene);
    busBody.position.y = 0.55;
    busBody.material = bodyMat;
    busBody.parent = rootMesh;

    const windows = MeshBuilder.CreateBox(`windows_${v.id}`, { width: 2.65, height: 1.0, depth: 7.5 }, scene);
    windows.position = new Vector3(0, 0.95, 0.2);
    windows.material = glassMat;
    windows.parent = rootMesh;

    addWheels(2.6, 9.0, -0.4, 0.9);

  } else if (v.type === 'truck') {
    // Heavy Semi Truck with Trailer
    const cabin = MeshBuilder.CreateBox(`cab_${v.id}`, { width: 2.6, height: 2.5, depth: 3.2 }, scene);
    cabin.position = new Vector3(0, 0.5, 2.8);
    cabin.material = bodyMat;
    cabin.parent = rootMesh;

    const containerMat = new StandardMaterial('contMat', scene);
    containerMat.diffuseColor = new Color3(0.85, 0.88, 0.9);
    containerMat.specularColor = new Color3(0.4, 0.4, 0.4);
    const container = MeshBuilder.CreateBox(`cont_${v.id}`, { width: 2.8, height: 3.0, depth: 6.5 }, scene);
    container.position = new Vector3(0, 0.75, -2.2);
    container.material = containerMat;
    container.parent = rootMesh;

    addWheels(2.6, 9.5, -0.4, 0.95);

  } else if (v.type === 'police' || v.type === 'ambulance') {
    // Emergency Vehicle
    const isAmbulance = v.type === 'ambulance';
    const bodyWidth = isAmbulance ? 2.4 : 2.2;
    const bodyHeight = isAmbulance ? 2.2 : 1.3;
    const bodyDepth = isAmbulance ? 5.2 : 4.4;

    const body = MeshBuilder.CreateBox(`emboy_${v.id}`, { width: bodyWidth, height: bodyHeight, depth: bodyDepth }, scene);
    body.material = bodyMat;
    body.parent = rootMesh;

    // Siren Lightbar
    const sirenBox = MeshBuilder.CreateBox(`siren_${v.id}`, { width: 1.2, height: 0.3, depth: 0.4 }, scene);
    sirenBox.position = new Vector3(0, bodyHeight / 2 + 0.2, 0);
    sirenBox.parent = rootMesh;

    const redSirenLight = new PointLight(`sirenR_${v.id}`, new Vector3(-0.4, bodyHeight / 2 + 0.4, 0), scene);
    redSirenLight.diffuse = new Color3(1, 0, 0);
    redSirenLight.intensity = 2.0;

    const blueSirenLight = new PointLight(`sirenB_${v.id}`, new Vector3(0.4, bodyHeight / 2 + 0.4, 0), scene);
    blueSirenLight.diffuse = new Color3(0, 0.5, 1);
    blueSirenLight.intensity = 2.0;

    sirenLightsRef.current.set(v.id, { red: redSirenLight, blue: blueSirenLight });
    addWheels(bodyWidth, bodyDepth, -bodyHeight / 2 + 0.2, 0.8);

  } else if (v.type === 'motorcycle') {
    // Motorcycle & Rider
    const frame = MeshBuilder.CreateBox(`mc_${v.id}`, { width: 0.8, height: 0.9, depth: 2.2 }, scene);
    frame.material = bodyMat;
    frame.parent = rootMesh;

    const riderHead = MeshBuilder.CreateSphere(`rider_${v.id}`, { diameter: 0.55 }, scene);
    riderHead.position = new Vector3(0, 0.85, -0.2);
    riderHead.parent = rootMesh;

    // Front & Rear Motorcycle Tires
    [0.9, -0.9].forEach((zPos, idx) => {
      const tire = MeshBuilder.CreateCylinder(`mctire_${v.id}_${idx}`, { height: 0.2, diameter: 0.75 }, scene);
      tire.rotation.z = Math.PI / 2;
      tire.position = new Vector3(0, -0.3, zPos);
      tire.material = wheelMat;
      tire.parent = rootMesh;
    });

  } else {
    // Standard Sedan / SUV
    const isSUV = v.type === 'suv';
    const bodyHeight = isSUV ? 1.6 : 1.3;
    const body = MeshBuilder.CreateBox(`carBody_${v.id}`, { width: 2.2, height: bodyHeight, depth: 4.4 }, scene);
    body.material = bodyMat;
    body.parent = rootMesh;

    const cabin = MeshBuilder.CreateBox(`carCabin_${v.id}`, { width: 1.9, height: 1.0, depth: 2.4 }, scene);
    cabin.position = new Vector3(0, isSUV ? 1.1 : 0.95, -0.2);
    cabin.material = glassMat;
    cabin.parent = rootMesh;

    // Headlights
    const hlL = MeshBuilder.CreateSphere(`hlL_${v.id}`, { diameter: 0.35 }, scene);
    hlL.position = new Vector3(-0.8, 0, 2.22);
    hlL.material = hlMat;
    hlL.parent = rootMesh;

    const hlR = hlL.clone(`hlR_${v.id}`);
    hlR.position.x = 0.8;
    hlR.parent = rootMesh;

    // Rear Taillights
    const tlL = MeshBuilder.CreateBox(`tlL_${v.id}`, { width: 0.35, height: 0.2, depth: 0.1 }, scene);
    tlL.position = new Vector3(-0.8, 0, -2.22);
    tlL.material = tlMat;
    tlL.parent = rootMesh;

    const tlR = tlL.clone(`tlR_${v.id}`);
    tlR.position.x = 0.8;
    tlR.parent = rootMesh;

    addWheels(2.2, 4.4, -bodyHeight / 2 + 0.1, 0.75);
  }

  return rootMesh;
}

