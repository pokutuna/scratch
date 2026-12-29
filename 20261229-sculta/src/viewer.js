import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export function createViewer(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.7;

  const sun = new THREE.DirectionalLight(0xfff4e4, 2.2);
  sun.position.set(2, 4, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.01;
  sun.shadow.radius = 6;
  Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 10 });
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 0.8;
  controls.maxDistance = 12;

  const loader = new GLTFLoader();
  let model = null;
  let wireframe = false;

  const applyWireframe = () =>
    model?.traverse((o) => {
      if (o.isMesh) o.material.wireframe = wireframe;
    });

  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
  });

  return {
    /** view を渡すと、その向きにカメラを置き直す。描画する三角形の数を返す */
    async show(glb, view) {
      const { scene: next } = await loader.parseAsync(glb.buffer, "");
      if (model) {
        scene.remove(model);
        model.traverse((o) => {
          o.geometry?.dispose();
          o.material?.dispose();
        });
      }
      // 単位が mm でも m でも同じ見え方になるよう、外接球の半径を 1 に揃えて床に置く
      const box = new THREE.Box3().setFromObject(next);
      const center = box.getCenter(new THREE.Vector3());
      const scale = 1 / (box.getSize(new THREE.Vector3()).length() / 2);
      model = new THREE.Group();
      next.position.set(-center.x, -box.min.y, -center.z);
      model.add(next);
      model.scale.setScalar(scale);
      let triangles = 0;
      model.traverse((o) => {
        if (!o.isMesh) return;
        triangles += (o.geometry.index ?? o.geometry.attributes.position).count / 3;
        o.castShadow = !o.material.transparent;
        o.receiveShadow = true;
      });
      applyWireframe();
      scene.add(model);

      if (view) {
        const target = new THREE.Vector3(0, ((box.max.y - box.min.y) * scale) / 2, 0);
        const dir = new THREE.Vector3(...view).normalize();
        const right = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
        const up = dir.clone().cross(right);
        // 外接直方体の 8 つの角がすべて画面に収まる、いちばん近い距離を求める。上下は題名の分だけ余白を取る
        const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const half = box.getSize(new THREE.Vector3()).multiplyScalar(scale / 2);
        let distance = 0;
        for (let i = 0; i < 8; i++) {
          const corner = half.clone().multiply(new THREE.Vector3(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1));
          const width = Math.abs(corner.dot(right)) / (tan * camera.aspect * 0.94);
          const height = Math.abs(corner.dot(up)) / (tan * 0.82);
          distance = Math.max(distance, corner.dot(dir) + Math.max(width, height));
        }
        camera.position.copy(target).addScaledVector(dir, distance);
        controls.target.copy(target);
      }
      return { triangles };
    },
    setWireframe(on) {
      wireframe = on;
      applyWireframe();
    },
  };
}
