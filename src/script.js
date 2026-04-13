import * as THREE from 'three';
import * as dat from 'dat.gui';
import { getProject, types as t } from '@theatre/core'
import studioModule from '@theatre/studio'

studioModule.default.initialize()

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { CustomPass } from './custom-pass';

import { RGBShiftShader } from 'three/examples/jsm/shaders/RGBShiftShader.js';
import { DotScreenShader } from 'three/examples/jsm/shaders/DotScreenShader.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import vertexShader from './assets/shaders/vertex.glsl';
import fragmentShader from './assets/shaders/fragment.glsl';

import t1 from './assets/img/t1.jpg';
import t2 from './assets/img/t2.jpg';
import t3 from './assets/img/t3.jpg';
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const controls = new OrbitControls(camera, renderer.domElement);
camera.position.set(0, 0, 1);
controls.update();

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const effect1 = new ShaderPass(CustomPass);
composer.addPass(effect1);

// const effect2 = new ShaderPass(RGBShiftShader);
// effect2.uniforms['amount'].value = 0.0015;
// composer.addPass(effect2);


const urls = [t1, t2, t3];

const textures = urls.map(url => new THREE.TextureLoader().load(url))

const planeGeometry = new THREE.PlaneGeometry(1.5 / 2, 1 / 2, 1, 1);
const planeMaterial = new THREE.ShaderMaterial({
  vertexShader: vertexShader,
  fragmentShader: fragmentShader,
  uniforms: {
    time: { value: 0 },
    uTexture: { value: textures[0] },
    resolution: { value: new THREE.Vector4() },
    pixels: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
  },
  side: THREE.DoubleSide,
});


const meshes = [];

textures.forEach((t, i) => {
  let m = planeMaterial.clone();
  m.uniforms.uTexture.value = t;
  const planeMesh = new THREE.Mesh(planeGeometry, m);
  scene.add(planeMesh);
  meshes.push(planeMesh);
  planeMesh.position.x = i - 1;
  // planeMesh.position.y = - 1;
  planeMesh.rotation.z = Math.PI / 2;
})

const project = getProject('THREE.js x Theatre.js')
const sheet = project.sheet('Scene')

const distortion = sheet.object(
  'Distortion',
  {
    progress: t.number(0,{range:[0,1]}),
    bar: true
  }
)

const gui = new dat.GUI();
const options = {
  progress: 0,
  scale: 0,
};

gui.add(options, 'progress', 0, 1, 0.01);
gui.add(options, 'scale', 0, 10, 0.01);
distortion.onValuesChange(newValues => {
  console.log(newValues);
  effect1.uniforms['progress'].value = newValues.progress;

})

function animate(time) {
  meshes.forEach((m, i) => {
    // m.position.y = -options.progress;
    m.rotation.z = options.progress * Math.PI / 2
  });
  const t = time * 0.001;
  planeMaterial.uniforms.time.value = t;
  effect1.uniforms['time'].value = t;
  effect1.uniforms['scale'].value = options.scale;

  composer.render();
}
renderer.setAnimationLoop(animate);

window.addEventListener('resize', function () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  planeMaterial.uniforms.pixels.value.set(window.innerWidth, window.innerHeight);
});