console.clear();

function init() {
  const path = document.querySelector('svg path');
  if (!path) {
    console.error('No SVG path found.');
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    5000
  );
  camera.position.z = 520;

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio > 1 ? 2 : 1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x0d0710);
  document.body.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.3;
  controls.enablePan = false;
  controls.minDistance = 260;
  controls.maxDistance = 1200;

  const pathLength = Math.floor(path.getTotalLength());
  const step = Math.max(1, Math.floor(pathLength / 1000));
  const vertices = [];
  const timeline = gsap.timeline({ repeat: -1, yoyo: true });

  function createTextTargets() {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 552;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 110px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TE AMO', canvas.width / 2, canvas.height / 2);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const textTargets = [];
    const sample = 8;

    for (let y = 0; y < canvas.height; y += sample) {
      for (let x = 0; x < canvas.width; x += sample) {
        const index = (y * canvas.width + x) * 4;
        const red = imageData[index];
        const green = imageData[index + 1];
        const blue = imageData[index + 2];
        if (red + green + blue > 600) {
          textTargets.push(new THREE.Vector3(x - 300, -y + 276, 0));
        }
      }
    }

    return textTargets;
  }

  const textTargets = createTextTargets();

  for (let i = 0; i <= pathLength; i += step) {
    const point = path.getPointAtLength(i);
    const target = new THREE.Vector3(point.x - 300, -point.y + 276, 0);
    const start = new THREE.Vector3(
      (Math.random() - 0.5) * 1200,
      (Math.random() - 0.5) * 1200,
      (Math.random() - 0.5) * 800
    );

    vertices.push(start);

    timeline.to(start, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration: gsap.utils.random(2, 5),
      ease: 'power2.inOut'
    }, i * 0.003);
  }

  textTargets.forEach((target, index) => {
    const start = new THREE.Vector3(
      (Math.random() - 0.5) * 1200,
      (Math.random() - 0.5) * 1200,
      (Math.random() - 0.5) * 800
    );
    vertices.push(start);

    timeline.to(start, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration: gsap.utils.random(2, 5),
      ease: 'power2.inOut'
    }, 0);
  });

  const geometry = new THREE.BufferGeometry().setFromPoints(vertices);
  const material = new THREE.PointsMaterial({
    color: 0xee5282,
    blending: THREE.AdditiveBlending,
    size: 3,
    transparent: true,
    opacity: 0.95
  });
  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  gsap.to(scene.rotation, {
    y: 0.2,
    duration: 5,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
  });

  function render() {
    requestAnimationFrame(render);
    geometry.setFromPoints(vertices);
    controls.update();
    renderer.render(scene, camera);
  }

  render();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

window.addEventListener('DOMContentLoaded', init);