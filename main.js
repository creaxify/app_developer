// import * as THREE from 'three'; // Removed for global script usage

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({
    canvas: document.querySelector('#bg'),
    alpha: true,
    antialias: true
});

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
camera.position.setZ(30);

// Geometry: Abstract Tech Shape (TorusKnot)
const geometry = new THREE.TorusKnotGeometry(10, 3, 100, 16);
const material = new THREE.MeshBasicMaterial({
    color: 0x00f3ff, // Neon Cyan
    wireframe: true,
    transparent: true,
    opacity: 0.1
});
const torusKnot = new THREE.Mesh(geometry, material);
scene.add(torusKnot);

// Particles / Stars
function addStar() {
    const geometry = new THREE.SphereGeometry(0.1, 24, 24);
    const material = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const star = new THREE.Mesh(geometry, material);

    const [x, y, z] = Array(3).fill().map(() => THREE.MathUtils.randFloatSpread(100));

    star.position.set(x, y, z);
    scene.add(star);
}

Array(200).fill().forEach(addStar);

// Lights
const pointLight = new THREE.PointLight(0xffffff, 20, 100);
pointLight.position.set(5, 5, 5);

const ambientLight = new THREE.AmbientLight(0x404040, 2);

const blueLight = new THREE.PointLight(0x00f3ff, 10, 50);
blueLight.position.set(-10, 10, 10);

const purpleLight = new THREE.PointLight(0xbd00ff, 10, 50);
purpleLight.position.set(10, -10, 10);

scene.add(pointLight, ambientLight, blueLight, purpleLight);

// Interaction Data
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

// Scroll Animation
function moveCamera() {
    const t = document.body.getBoundingClientRect().top;

    torusKnot.rotation.x += 0.005;
    torusKnot.rotation.y += 0.0075;
    torusKnot.rotation.z += 0.005;

    camera.position.z = t * -0.01 + 30;
    camera.position.y = t * -0.002;
    camera.rotation.x = t * -0.0002;
}

document.body.onscroll = moveCamera;

function animate() {
    requestAnimationFrame(animate);

    // Smooth Mouse Parallax
    targetX = mouseX * 0.001;
    targetY = mouseY * 0.001;

    torusKnot.rotation.x += 0.001;
    torusKnot.rotation.y += 0.002;
    torusKnot.rotation.z += 0.002;

    // Gentle rotation for stars/scene
    scene.rotation.y += 0.0005;

    renderer.render(scene, camera);
}

// Handle Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();

// ---------------------------------------------------------
// Mobile Menu Logic
// ---------------------------------------------------------
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close menu when link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });
}

// ---------------------------------------------------------
// 3D Tech Icon Spiral Logic (Smoothed)
// ---------------------------------------------------------

const techSection = document.getElementById('technologies');
const techIcons = document.querySelectorAll('.tech-icon');

// Config
let spiralRadius = window.innerWidth < 768 ? 150 : 350; // Responsive Radius
const iconSpacingZ = 250;
const speedZ = 3.5;
const speedRot = 0.002;

// Update Radius on Resize
window.addEventListener('resize', () => {
    spiralRadius = window.innerWidth < 768 ? 150 : 350;
    initSpiralPositions();
});

// State
let targetScroll = 0;
let currentScroll = 0;

// Initialize initial positions
function initSpiralPositions() {
    techIcons.forEach((icon, index) => {
        const angle = index * 0.6; // ~34 degrees
        const x = Math.cos(angle) * spiralRadius;
        const y = Math.sin(angle) * spiralRadius;
        const z = index * -iconSpacingZ - 1000;

        icon.dataset.x = x;
        icon.dataset.y = y;
        icon.dataset.z = z;
        icon.dataset.angle = angle;
    });
}

initSpiralPositions();

// Update target scroll on actual scroll event
window.addEventListener('scroll', () => {
    if (!techSection) return;
    const rect = techSection.getBoundingClientRect();
    let offset = -rect.top + (window.innerHeight / 2);
    if (offset < 0) offset = 0;
    targetScroll = offset;
});

// Animation Loop for Smoothness
function animateSpiral() {
    requestAnimationFrame(animateSpiral);

    // Lerp: Move current towards target by 5% each frame
    currentScroll += (targetScroll - currentScroll) * 0.05;

    const currentZ = currentScroll * speedZ;
    const currentRot = currentScroll * speedRot;

    techIcons.forEach(icon => {
        const originalX = parseFloat(icon.dataset.x);
        const originalY = parseFloat(icon.dataset.y);
        const originalZ = parseFloat(icon.dataset.z);

        // Calculate dynamic Z
        let z = originalZ + currentZ;

        let opacity = 0;

        if (z > 200) {
            opacity = 0; // Too close / behind
        } else if (z > -500) {
            opacity = 1; // Sweet spot
        } else if (z > -2500) {
            // Fade in from distance
            opacity = (2500 + z) / 2000;
        } else {
            opacity = 0; // Too far
        }

        icon.style.opacity = opacity;

        // Only transform if visible (Performance)
        if (opacity > 0.01) {
            const rotatedX = originalX * Math.cos(currentRot) - originalY * Math.sin(currentRot);
            const rotatedY = originalX * Math.sin(currentRot) + originalY * Math.cos(currentRot);

            // Add slight scale effect based on depth
            const scale = Math.max(0.5, 1 + (z / 2000));

            icon.style.transform = `translate3d(${rotatedX}px, ${rotatedY}px, ${z}px) scale(${scale})`;
        }
    });
}

animateSpiral();

// ---------------------------------------------------------
// Process Section Animation (Staggered Fade-Up)
// ---------------------------------------------------------
const observerOptions = {
    threshold: 0.2, // Trigger when 20% visible
    rootMargin: '0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Add visible class
            entry.target.classList.add('visible');
            // Stop observing once visible to avoid re-triggering
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

const processSteps = document.querySelectorAll('.step');
processSteps.forEach((step, index) => {
    // Add delay based on index for stagger effect
    step.style.transitionDelay = `${index * 150}ms`;
    observer.observe(step);
});

// ---------------------------------------------------------
// Services Slider Initialization (Swiper)
// ---------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    const swiper = new Swiper('.swiper-container', {
        slidesPerView: 1,
        spaceBetween: 20,
        loop: true,
        autoplay: {
            delay: 3000,
            disableOnInteraction: false,
        },
        breakpoints: {
            640: {
                slidesPerView: 2,
                spaceBetween: 20,
            },
            1024: {
                slidesPerView: 3,
                spaceBetween: 30,
            },
        }
    });
});

// ---------------------------------------------------------
// Developer Section 3D Constellation
// ---------------------------------------------------------

const developerGroup = new THREE.Group();
developerGroup.position.set(10, 0, 85); // Position deep in Z
scene.add(developerGroup);

// 1. Central Glossy Cube (The Core)
const coreGeo = new THREE.BoxGeometry(4, 4, 4);
const coreMat = new THREE.MeshStandardMaterial({
    color: 0x2a004d, // Dark Purple
    roughness: 0.1,
    metalness: 0.8,
    emissive: 0x1a0033,
    emissiveIntensity: 0.2
});
const coreCube = new THREE.Mesh(coreGeo, coreMat);
developerGroup.add(coreCube);



// 3. Satellites (Floating Shapes)
const satellites = [];

function createSatellite(geometry, material, x, y, z, speedX, speedY) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    developerGroup.add(mesh);
    satellites.push({ mesh, speedX, speedY });
}

// Materials
const cyanWireMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff, wireframe: true });
const purpleGlassMat = new THREE.MeshStandardMaterial({ color: 0xbd00ff, roughness: 0.2, metalness: 0.9 });
const silverMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.1, metalness: 1.0 });

// Add Shapes
// Icosahedrons
createSatellite(new THREE.IcosahedronGeometry(1.5, 0), cyanWireMat, 6, 4, 2, 0.01, 0.01);
createSatellite(new THREE.IcosahedronGeometry(1, 0), purpleGlassMat, -6, -3, 4, 0.02, 0.01);

// Octahedrons
createSatellite(new THREE.OctahedronGeometry(1.2, 0), silverMat, 4, -5, -3, 0.01, 0.03);
createSatellite(new THREE.OctahedronGeometry(0.8, 0), cyanWireMat, -4, 5, -2, 0.02, 0.02);

// Torus
createSatellite(new THREE.TorusGeometry(2.5, 0.1, 16, 50), cyanWireMat, 0, 0, 0, 0.005, 0.005);

// Animation Loop
function animateDeveloperConstellation() {
    requestAnimationFrame(animateDeveloperConstellation);

    // Rotate entire group slowly
    developerGroup.rotation.y += 0.002;
    developerGroup.rotation.z += 0.001;

    // Rotate Core
    coreCube.rotation.x += 0.005;
    coreCube.rotation.y += 0.005;



    // Rotate Satellites locally
    satellites.forEach(sat => {
        sat.mesh.rotation.x += sat.speedX;
        sat.mesh.rotation.y += sat.speedY;
    });

    // Float gently (Sine wave on Y position of Group)
    const time = Date.now() * 0.001;
    developerGroup.position.y = Math.sin(time * 0.5) * 1.5; // Gentle bobbing
}

animateDeveloperConstellation();

// ---------------------------------------------------------
// Developer Stats Count-Up Animation
// ---------------------------------------------------------
const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const counter = entry.target;
            const target = +counter.getAttribute('data-target');
            const duration = 2000; // ms
            const increment = target / (duration / 16); // 60fps

            let current = 0;
            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    counter.innerText = Math.ceil(current) + "+";
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.innerText = target + "+";
                }
            };

            updateCounter();
            observer.unobserve(counter);
        }
    });
}, { threshold: 0.5 });

const statNumbers = document.querySelectorAll('.stat-item h4');
statNumbers.forEach(num => statsObserver.observe(num));
