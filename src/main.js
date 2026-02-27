import './style.css'
import * as THREE from 'three';
import vertexShader from './shaders/smile2/smile.vert';
import fragmentShader from './shaders/smile2/smile.frag';
import Stats from 'stats.js';

const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const stats = new Stats();
stats.showPanel(0);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0xffffff, 1);
document.body.appendChild(stats.dom);
document.body.appendChild(renderer.domElement);

const texture = new THREE.TextureLoader().load('./smiles.jpg', () => {
    loadTime = performance.now() / 1000;
});
texture.wrapS = THREE.ClampToEdgeWrapping;
texture.wrapT = THREE.ClampToEdgeWrapping;

let smileTarget = 0.0;
let smileCurrent = 0.0;

let loadTime = -1.0;

window["fullscreen-btn"].addEventListener("click", ()=>{
  if(document.fullscreenElement) {
  document.exitFullscreen();
  } else {
  document.documentElement.requestFullscreen();
  }
})

const uniforms = {
  iTime: { value: 0 },
  iResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
  iMouse: { value: new THREE.Vector2(0, 0) },
  iTexture: { value: texture },
  iImageRes: { value: new THREE.Vector2(7000, 3800) },
  iWidth: { value: window.innerWidth },
  iSmile: { value: smileCurrent },
  iLoaded: { value: 0.0 },
};

const material = new THREE.ShaderMaterial({
  uniforms: uniforms,
  vertexShader,
  fragmentShader
});


const geometry = new THREE.PlaneGeometry(2, 2); 
const mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);


window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;

  renderer.setSize(width, height);
  material.uniforms.iWidth.value = window.innerWidth;
  material.uniforms.iResolution.value.set(width, height);
});



const canvas = renderer.domElement;

function updatePointer(event) {
  const rect = canvas.getBoundingClientRect();

  material.uniforms.iMouse.value.x = event.clientX - rect.left;
  material.uniforms.iMouse.value.y =
    rect.height - (event.clientY - rect.top);
}

// Prevent mobile scrolling interference
canvas.style.touchAction = "none";

// Pointer events (mouse + touch + pen)
canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture(event.pointerId);
  updatePointer(event);
});

canvas.addEventListener("pointermove", (event) => {
  if (event.pressure > 0 || event.buttons > 0 || event.pointerType === "mouse") {
    updatePointer(event);
  }
});

canvas.addEventListener("pointerup", (event) => {
  canvas.releasePointerCapture(event.pointerId);
});


function animate(time) {
  stats.begin();
  material.uniforms.iTime.value = time / 1000;

  const normalizedY = material.uniforms.iMouse.value.y / window.innerHeight;
  smileTarget = normalizedY < 0.3 ? 1.0 : 0.0;
  smileCurrent += (smileTarget - smileCurrent) * 0.05; // lerp speed
  material.uniforms.iSmile.value = smileCurrent;

  material.uniforms.iLoaded.value = loadTime < 0.0 ? 0.0 : Math.min((time - loadTime) / 1.0, 1.0); // 1s fade

  renderer.render(scene, camera);
  stats.end();
}

renderer.setAnimationLoop(animate);

