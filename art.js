import * as THREE from "three";

import { GLTFLoader } from "./vendor/three/examples/jsm/loaders/GLTFLoader.js";

import { artworks } from "./gallery-art.js?v=1";

// Keep the site loading screen up until the gallery's models and artwork have loaded.
// (gallery-boot.js registers "gallery" with the loader.)
if (window.siteLoader) {
    THREE.DefaultLoadingManager.onProgress = (url, loaded, total) => {
        window.siteLoader.progress("gallery", total ? loaded / total : 0);
    };
    THREE.DefaultLoadingManager.onLoad = () => window.siteLoader.done("gallery");
    THREE.DefaultLoadingManager.onError = () => {};
}


// =====================================================
// BASIC SETUP
// =====================================================

const gallery =
    document.getElementById("gallery");

const scene =
    new THREE.Scene();

// the site's palette; the room follows the light / dark setting. The room is
// dim, so the walls are mixed lighter here to land on the site's navy, #1E2C43.
const NIGHT = document.documentElement.dataset.theme === "dark";
const PAL = NIGHT
    ? { wall: "#2C4163", accent: "#2C4163", ceiling: "#2A3B52", column: "#4A6076", mat: "#2A3B52", line: "#7FD1A3", frame: "#0F1826", mount: "#F3EFE8", trim: "#F8BCAB", bench: "#B0B8C1" }
    : { wall: "#2C4163", accent: "#2C4163", ceiling: "#F9FCFB", column: "#FFFFFF", mat: "#FFFFFF", line: "#F09A83", frame: "#1E2C43", mount: "#FFFFFF", trim: "#E28068", bench: "#C6CCD3" };

scene.background =
    new THREE.Color(PAL.ceiling);


const camera =
    new THREE.PerspectiveCamera(
        70,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );

camera.position.set(
    0,
    2,
    8
);


// =====================================================
// WEBGL RENDERER
// =====================================================

const renderer =
    new THREE.WebGLRenderer({
        antialias: true
    });

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.setPixelRatio(
    Math.min(
        window.devicePixelRatio,
        2
    )
);

renderer.outputColorSpace =
    THREE.SRGBColorSpace;

renderer.shadowMap.enabled = true;

renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;

renderer.domElement.style.position =
    "fixed";

renderer.domElement.style.top =
    "0";

renderer.domElement.style.left =
    "0";

renderer.domElement.style.zIndex =
    "1";

gallery.appendChild(
    renderer.domElement
);


// =====================================================
// GENERAL LIGHTING
// =====================================================

const ambientLight =
    new THREE.AmbientLight(
        0xfffaf5,
        (NIGHT ? 1.3 : 1.55)
    );

scene.add(
    ambientLight
);


const mainLight =
    new THREE.DirectionalLight(
        0xffffff,
        (NIGHT ? 0.35 : 0.5)
    );

mainLight.position.set(
    0,
    8,
    2
);

mainLight.position.set(2.5, 9, 3);
mainLight.castShadow = true;
mainLight.shadow.mapSize.set(2048, 2048);
Object.assign(mainLight.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 0.5, far: 60 });
mainLight.shadow.bias = -0.0008;
mainLight.shadow.normalBias = 0.05;

scene.add(
    mainLight
);


// =====================================================
// MATERIALS
// =====================================================

const wallMaterial =
    new THREE.MeshStandardMaterial({
        color: PAL.wall,
        roughness: 0.9,
        metalness: 0,
        transparent: false,
        opacity: 1,
        depthWrite: true,
        depthTest: true,
        side: THREE.FrontSide
    });


const accentMaterial = wallMaterial.clone();
accentMaterial.color.set(PAL.accent);

// FLOOR: the cutting mat from the home page. One drawn tile covers 2 x 2
// units: bold lines at the edges, light ones between.
function makeMatTexture() {
    const S = 1024, c = document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d");
    g.fillStyle = PAL.mat;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = PAL.line;
    const line = (p, w, o) => {
        g.globalAlpha = o; g.lineWidth = w;
        g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.moveTo(0, p); g.lineTo(S, p); g.stroke();
    };
    for (let i = 1; i < 8; i++) line(i * S / 8, i === 4 ? 6 : 3, i === 4 ? 0.7 : 0.34);
    line(0, 18, 0.95); line(S, 18, 0.95);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(7, 18);          // room is 14 x 36
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
}

const floorMaterial =
    new THREE.MeshStandardMaterial({
        map: makeMatTexture(),
        roughness: 0.95
    });


const ceilingMaterial =
    new THREE.MeshStandardMaterial({
        color: PAL.ceiling,
        roughness: 0.95
    });


const frameMaterial =
    new THREE.MeshStandardMaterial({
        color: PAL.frame,
        roughness: 0.6
    });

const mountMaterial = new THREE.MeshBasicMaterial({ color: PAL.mount });
const trimMaterial = new THREE.MeshStandardMaterial({ color: PAL.trim, roughness: 0.8 });


// =====================================================
// GALLERY DIMENSIONS
// =====================================================

const ROOM_WIDTH = 14;

const ROOM_LENGTH = 12;

const WALL_HEIGHT = 7;

const CAMERA_HEIGHT = 2;


// =====================================================
// COLLISION OBJECTS
// =====================================================

const collidableObjects = [];

// solid walls the player can't walk through (outer walls + partitions)
const wallColliders = [];

/* =====================================================
   3D FURNITURE
===================================================== */

const furnitureLoader = new GLTFLoader();

const BAMBOO_PATH = "RoomFurniture/Bamboo.glb";
const COLUMN_PATH = "RoomFurniture/Column (1).glb";

// Desired heights in gallery units.
const BAMBOO_HEIGHT = 3.5;
const COLUMN_HEIGHT = WALL_HEIGHT; // Full room height = 7


/*
    Scale a GLB to a specific height, rotate it upright,
    and place its bottom directly on the floor.
*/
function prepareFurnitureModel(model, targetHeight) {

    // The models were exported Z-up, while Three.js uses Y-up.
    model.rotation.x = -Math.PI / 2;

    model.updateMatrixWorld(true);

    const initialBox =
        new THREE.Box3().setFromObject(model);

    const initialSize =
        new THREE.Vector3();

    initialBox.getSize(initialSize);

    if (initialSize.y > 0) {

        const scale =
            targetHeight / initialSize.y;

        model.scale.set(
            scale,
            scale,
            scale
        );
    }

    model.updateMatrixWorld(true);

    // Recalculate after scaling.
    const finalBox =
        new THREE.Box3().setFromObject(model);

    // Put the bottom directly on the floor.
    model.position.y -= finalBox.min.y;

    model.updateMatrixWorld(true);

    // Enable shadows.
    model.traverse((child) => {

        if (child.isMesh) {

            child.castShadow = true;
            child.receiveShadow = true;

        }

    });

    return model;
}


/*
    Add a furniture model and create an invisible
    collision box around it.
*/
function addFurnitureClone(
    sourceModel,
    position,
    targetHeight
) {

    const model =
        sourceModel.clone(true);

    prepareFurnitureModel(
        model,
        targetHeight
    );

    model.position.x = position[0];
    model.position.z = position[1];

    scene.add(model);


    // -------------------------------------------------
    // COLLISION BOX
    // -------------------------------------------------

    model.updateMatrixWorld(true);

    const box =
        new THREE.Box3().setFromObject(model);

    // Slightly enlarge the collision area so the
    // player cannot visually clip through the object.
    const collisionPadding = 0.25;

    box.min.x -= collisionPadding;
    box.max.x += collisionPadding;

    box.min.z -= collisionPadding;
    box.max.z += collisionPadding;

    furnitureColliders.push({
        box: box
    });


    return model;
}


/* =====================================================
   FURNITURE COLLISION
===================================================== */

const furnitureColliders = [];


/*
    The outline of an object seen from above, as a grid of filled cells, for
    things too curved for a box. Call it while the object is still unturned.
*/
function makeFootprint(object, box) {
    const cell = 0.08;
    const nx = Math.ceil((box.max.x - box.min.x) / cell), nz = Math.ceil((box.max.z - box.min.z) / cell);
    const grid = new Uint8Array(nx * nz);
    const p = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    object.traverse((o) => {
        if (!o.isMesh || o.userData.ball) return;
        const pos = o.geometry.attributes.position, idx = o.geometry.index;
        const n = idx ? idx.count : pos.count;
        for (let i = 0; i < n; i += 3) {
            for (let k = 0; k < 3; k++) p[k].fromBufferAttribute(pos, idx ? idx.getX(i + k) : i + k).applyMatrix4(o.matrixWorld);
            const [a, b, c] = p;
            const area = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z);
            if (Math.abs(area) < 1e-7) continue;      // seen edge-on from above
            const cells = (v, lo) => Math.floor((v - lo) / cell);
            const x0 = Math.max(0, cells(Math.min(a.x, b.x, c.x), box.min.x)), x1 = Math.min(nx - 1, cells(Math.max(a.x, b.x, c.x), box.min.x));
            const z0 = Math.max(0, cells(Math.min(a.z, b.z, c.z), box.min.z)), z1 = Math.min(nz - 1, cells(Math.max(a.z, b.z, c.z), box.min.z));
            for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
                const px = box.min.x + (x + 0.5) * cell, pz = box.min.z + (z + 0.5) * cell;
                const u = ((b.x - px) * (c.z - pz) - (c.x - px) * (b.z - pz)) / area;
                const v = ((c.x - px) * (a.z - pz) - (a.x - px) * (c.z - pz)) / area;
                if (u >= 0 && v >= 0 && u + v <= 1) grid[z * nx + x] = 1;
            }
        }
    });
    return {
        touches(x, z, radius) {
            const gx = (x - box.min.x) / cell, gz = (z - box.min.z) / cell, r = radius / cell;
            for (let j = Math.max(0, Math.floor(gz - r)); j <= Math.min(nz - 1, Math.ceil(gz + r)); j++)
                for (let i = Math.max(0, Math.floor(gx - r)); i <= Math.min(nx - 1, Math.ceil(gx + r)); i++)
                    if (grid[j * nx + i] && Math.hypot(i + 0.5 - gx, j + 0.5 - gz) < r) return true;
            return false;
        }
    };
}


/*
    Returns true if the camera/player would intersect
    a piece of furniture at the proposed position.
*/
function furnitureCollision(newPosition) {

    // Radius of the player/camera.
    const playerRadius = 0.35;

    for (const box of wallColliders) {

        if (
            newPosition.x + playerRadius > box.min.x &&
            newPosition.x - playerRadius < box.max.x &&
            newPosition.z + playerRadius > box.min.z &&
            newPosition.z - playerRadius < box.max.z
        ) {

            return true;

        }

    }

    for (const collider of furnitureColliders) {

        const box = collider.box;

        if (collider.obb) {
            // angled collider: test the player's circle in the object's own frame
            const local = newPosition.clone().applyMatrix4(collider.obb);
            if (collider.outline) {
                if (collider.outline.touches(local.x, local.z, playerRadius)) return true;
                continue;
            }
            const cx = Math.max(box.min.x, Math.min(local.x, box.max.x));
            const cz = Math.max(box.min.z, Math.min(local.z, box.max.z));
            if (Math.hypot(local.x - cx, local.z - cz) < playerRadius) return true;
            continue;
        }

        if (
            newPosition.x + playerRadius > box.min.x &&
            newPosition.x - playerRadius < box.max.x &&
            newPosition.z + playerRadius > box.min.z &&
            newPosition.z - playerRadius < box.max.z
        ) {

            return true;

        }

    }

    return false;
}


/* =====================================================
   BAMBOO PLANTS
===================================================== */

const bambooPositions = [

    // -----------------------------------------
    // ROOM 1
    // -----------------------------------------

    [4.8, 7.6],


    // -----------------------------------------
    // ROOM 2
    // -----------------------------------------

    [5.0, -3.2],


    // -----------------------------------------
    // ROOM 3
    // -----------------------------------------

    [-5.0, -23.0]

];


furnitureLoader.load(

    BAMBOO_PATH,

    (gltf) => {

        const bamboo =
            gltf.scene;

        bambooPositions.forEach(
            (position) => {

                addFurnitureClone(
                    bamboo,
                    position,
                    BAMBOO_HEIGHT
                );

            }
        );

    },

    undefined,

    (error) => {

        console.error(
            "Could not load Bamboo.glb:",
            error
        );

    }

);


/* =====================================================
   COLUMNS
===================================================== */

/*
    Exactly four columns per room.

    One column is placed at each actual corner
    of each room.

    There are NO columns beside the doorways.
*/

const columnPositions = [

    // =========================================
    // ROOM 1
    // =========================================

    [-6.35,  9.35],   // back-left
    [ 6.35,  9.35],   // back-right
    [-6.35, -1.35],   // front-left
    [ 6.35, -1.35],   // front-right


    // =========================================
    // ROOM 2
    // =========================================

    [-6.35, -2.65],   // back-left
    [ 6.35, -2.65],   // back-right
    [-6.35, -13.35],  // front-left
    [ 6.35, -13.35],  // front-right


    // =========================================
    // ROOM 3
    // =========================================

    [-6.35, -14.65],  // back-left
    [ 6.35, -14.65],  // back-right
    [-6.35, -25.35],  // front-left
    [ 6.35, -25.35]   // front-right

];


furnitureLoader.load(

    COLUMN_PATH,

    (gltf) => {

        const column =
            gltf.scene;

        const columnMaterial = new THREE.MeshStandardMaterial({ color: PAL.column, roughness: 0.85 });
        column.traverse((o) => { if (o.isMesh) o.material = columnMaterial; });

        columnPositions.forEach(
            (position) => {

                addFurnitureClone(
                    column,
                    position,
                    COLUMN_HEIGHT
                );

            }
        );

    },

    undefined,

    (error) => {

        console.error(
            "Could not load Column (1).glb:",
            error
        );

    }

);





/* =====================================================
   SCROLL BENCH (third room)
   RoomFurniture/ScrollBench.glb is modelled as a flat slab;
   it is laid flat so its lower outer ledge is the seat, the
   taller scroll body behind it the back. It faces the
   corner between the third room's back and left walls.
   Walk up to it and look at the floating E, then press E to
   sit; E (or W A S D) to stand.
===================================================== */

const BENCH_PATH = "RoomFurniture/ScrollBench.glb";
// third room, angled to face the corner between the back wall
// ("Touch Grass") and the left wall ("Even Fish can Drown")
const BENCH_CENTER = new THREE.Vector3(1.1, 0, -20.2);
const BENCH_TURN = -Math.PI / 4;   // seat faces (-x, -z)
const BENCH_FACE_YAW = Math.PI / 2 + BENCH_TURN;
const BENCH_SEAT_SHIFT = 0.6;     // 0 = middle of the ledge, 1 = near its left end
const BENCH_LENGTH = 7.6;         // along the wall (uniform scale: the ledge lands at seat height)

const BENCH_TALLER = 1.18;        // height only; the balls are kept round

const SEATED_EYE = 1.05;

const bench = {
    ready: false,
    seat: new THREE.Vector3(),     // where the seated eye sits
    prompt: null,
    seated: false,
    anim: null,                    // { from, to, yawFrom, yawTo, pitchFrom, t }
    standPos: new THREE.Vector3(),
    standYaw: 0
};

// floating "E" key cap
(function makeBenchPrompt() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "rgba(0,0,0,.18)";
    g.beginPath(); g.roundRect(30, 38, 196, 196, 46); g.fill();
    g.fillStyle = "#fafafa";
    g.strokeStyle = "#1E2C43";
    g.lineWidth = 10;
    g.beginPath(); g.roundRect(28, 24, 196, 196, 46); g.fill(); g.stroke();
    g.fillStyle = "#1E2C43";
    g.font = "700 128px 'Work Sans', Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("E", 126, 126);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false }));
    sprite.scale.set(0.42, 0.42, 1);
    sprite.renderOrder = 10;
    sprite.visible = false;
    scene.add(sprite);
    bench.prompt = sprite;
})();

furnitureLoader.load(
    BENCH_PATH,
    (gltf) => {
        const model = gltf.scene;
        const benchGrey = new THREE.MeshStandardMaterial({ color: PAL.bench, roughness: 0.8 });
        const ballWhite = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.55, emissive: "#FFFFFF", emissiveIntensity: 0.14 });
        model.traverse((o) => {
            if (o.isMesh) {
                o.castShadow = true; o.receiveShadow = true;
                o.material = benchGrey;
            }
        });

        // the loose balls are separate parts (the bench itself is "Part 1"):
        // white, and squashed back so the extra height leaves them round, with
        // their tops still showing over the rim
        const balls = [];
        model.traverse((o) => { if (/^Part_?\s?[234]/.test(o.name)) balls.push(o); });
        balls.forEach((ball) => {
            let high = -Infinity;
            ball.traverse((o) => {
                if (!o.isMesh) return;
                o.material = ballWhite;
                o.userData.ball = true;
                o.geometry.computeBoundingBox();
                high = Math.max(high, o.geometry.boundingBox.max.z);
            });
            const flat = 1 / BENCH_TALLER;
            ball.scale.z = flat;
            ball.position.z = high * (1 - flat);
        });

        // lay the slab flat (file Z becomes up), seat ledge toward -x
        const holder = new THREE.Group();
        model.rotation.x = -Math.PI / 2;
        holder.add(model);
        holder.rotation.y = Math.PI;
        holder.updateMatrixWorld(true);

        let box = new THREE.Box3().setFromObject(holder);
        const size = box.getSize(new THREE.Vector3());
        const k = BENCH_LENGTH / Math.max(size.x, size.z);
        holder.scale.set(k, k * BENCH_TALLER, k);
        holder.updateMatrixWorld(true);

        box = new THREE.Box3().setFromObject(holder);
        const center = box.getCenter(new THREE.Vector3());
        // built centred on a pivot at the origin, then the pivot is moved
        // to BENCH_CENTER and turned
        const pivot = new THREE.Group();
        pivot.add(holder);
        holder.position.set(
            -center.x,
            -box.min.y + 0.1,               // floor top is at y = 0.1
            -center.z
        );
        pivot.updateMatrixWorld(true);
        box = new THREE.Box3().setFromObject(holder);

        // seat: the lowest broad top surface on the -x side (the ledge)
        const v = new THREE.Vector3();
        const width = box.max.x - box.min.x;
        let sumX = 0, sumZ = 0, n = 0, ledgeTop = 0;
        const tops = [];
        holder.traverse((o) => {
            if (!o.isMesh) return;
            const p = o.geometry.attributes.position;
            for (let i = 0; i < p.count; i += 2) {
                v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
                if (v.x < box.min.x + width * 0.3) tops.push([v.x, v.y, v.z]);
            }
        });
        // the ledge top is the most common height near the outer edge
        const hist = {};
        tops.forEach((t) => { const h = Math.round(t[1] * 20) / 20; hist[h] = (hist[h] || 0) + 1; });
        ledgeTop = +Object.keys(hist).filter((h) => h > 0.25).sort((a, b) => hist[b] - hist[a])[0] || 0.5;
        const ledge = tops.filter((t) => Math.abs(t[1] - ledgeTop) < 0.04);
        ledge.forEach((t) => { sumX += t[0]; sumZ += t[2]; n++; });
        // sit toward the left-hand end of the ledge (as seen when seated): +z here
        let seatZ = n ? sumZ / n : 0, seatX = n ? sumX / n : box.min.x + width * 0.15;
        if (n) {
            const zs = ledge.map((t) => t[2]).sort((a, b) => a - b);
            const target = seatZ + (zs[Math.floor(zs.length * 0.88)] - seatZ) * BENCH_SEAT_SHIFT;
            const near = ledge.filter((t) => Math.abs(t[2] - target) < 0.35);
            if (near.length) {
                seatZ = target;
                seatX = near.reduce((a, t) => a + t[0], 0) / near.length;
            }
        }
        // the real height of the ledge, measured just in front of the sitter
        const down = new THREE.Raycaster(new THREE.Vector3(seatX - 0.7, 6, seatZ), new THREE.Vector3(0, -1, 0));
        const onLedge = down.intersectObject(holder, true)[0];
        if (onLedge) ledgeTop = onLedge.point.y;
        bench.seat.set(seatX, ledgeTop + SEATED_EYE, seatZ);
        bench.prompt.position.set(bench.seat.x - 0.15, ledgeTop + 1.35, bench.seat.z);

        const outline = makeFootprint(holder, box);

        // place and turn it, then carry the seat and prompt along
        pivot.position.copy(BENCH_CENTER);
        pivot.rotation.y = BENCH_TURN;
        pivot.updateMatrixWorld(true);
        scene.add(pivot);
        bench.seat.applyMatrix4(pivot.matrixWorld);
        bench.prompt.position.applyMatrix4(pivot.matrixWorld);

        // solid: its real outline, so you can walk right up to the curves
        furnitureColliders.push({ object: pivot, box, outline, obb: new THREE.Matrix4().copy(pivot.matrixWorld).invert() });

        bench.ready = true;
    },
    undefined,
    (error) => console.error("Could not load ScrollBench.glb:", error)
);

const benchHint = document.getElementById("bench-hint");
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const _toPrompt = new THREE.Vector3();
const _look = new THREE.Vector3();

function benchPromptVisible() {
    if (!bench.ready || bench.seated || bench.anim) return false;
    const dx = camera.position.x - bench.seat.x, dz = camera.position.z - bench.seat.z;
    if (Math.hypot(dx, dz) > 3.4) return false;
    _toPrompt.copy(bench.prompt.position).sub(camera.position).normalize();
    camera.getWorldDirection(_look);
    return _look.dot(_toPrompt) > Math.cos(THREE.MathUtils.degToRad(28));
}

function startBenchAnim(toPos, toYaw, toPitch) {
    // turn the short way round
    let dy = toYaw - yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    bench.anim = {
        from: camera.position.clone(), to: toPos.clone(),
        yawFrom: yaw, yawTo: yaw + dy, pitchFrom: pitch, pitchTo: toPitch, t: 0
    };
}

function sitOnBench() {
    bench.standPos.copy(camera.position);
    bench.standYaw = yaw;
    bench.seated = true;
    Object.keys(keys).forEach((k) => { keys[k] = false; });
    startBenchAnim(bench.seat, BENCH_FACE_YAW, -0.04);   // face the corner
    if (benchHint) benchHint.classList.add("is-on");
}

function standFromBench() {
    bench.seated = false;
    const back = bench.standPos.clone();
    back.y = CAMERA_HEIGHT;
    startBenchAnim(back, yaw, 0);
    if (benchHint) benchHint.classList.remove("is-on");
}

window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "e" || e.repeat) return;
    if (bench.anim) return;
    if (bench.seated) standFromBench();
    else if (benchPromptVisible()) sitOnBench();
});
window.addEventListener("keydown", (e) => {
    if (bench.seated && !bench.anim && ["w", "a", "s", "d"].includes(e.key.toLowerCase())) standFromBench();
});

function updateBench(delta, now) {
    if (!bench.prompt) return;
    const show = benchPromptVisible();
    const m = bench.prompt.material;
    m.opacity += ((show ? 1 : 0) - m.opacity) * Math.min(1, delta * 10);
    bench.prompt.visible = m.opacity > 0.02;
    if (bench.ready) bench.prompt.position.y = bench.seat.y - SEATED_EYE + 1.35 + Math.sin(now * 2.4) * 0.05;

    if (bench.anim) {
        const a = bench.anim;
        a.t = Math.min(1, a.t + delta / 0.8);
        const k = ease(a.t);
        camera.position.lerpVectors(a.from, a.to, k);
        yaw = a.yawFrom + (a.yawTo - a.yawFrom) * k;
        pitch = a.pitchFrom + (a.pitchTo - a.pitchFrom) * k;
        if (a.t >= 1) bench.anim = null;
    }
}

// =====================================================
// FLOOR
// =====================================================

const floor =
    new THREE.Mesh(

        new THREE.BoxGeometry(
            ROOM_WIDTH,
            0.2,
            ROOM_LENGTH * 3
        ),

        floorMaterial
    );

floor.position.set(
    0,
    -0.1,
    -8
);

floor.receiveShadow = true;

scene.add(
    floor
);


// =====================================================
// CEILING
// =====================================================

const ceiling =
    new THREE.Mesh(

        new THREE.BoxGeometry(
            ROOM_WIDTH,
            0.2,
            ROOM_LENGTH * 3
        ),

        ceilingMaterial
    );

ceiling.position.set(
    0,
    WALL_HEIGHT,
    -8
);

scene.add(
    ceiling
);


// =====================================================
// WALL CREATION
// =====================================================

function createWall(
    width,
    depth,
    x,
    z,
    material = wallMaterial
) {

    const wall =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                width,
                WALL_HEIGHT,
                depth
            ),

            material
        );

    wall.position.set(
        x,
        WALL_HEIGHT / 2,
        z
    );

    wall.receiveShadow = true;

    wall.castShadow = false;

    scene.add(
        wall
    );

    collidableObjects.push({
        type: "wall",
        object: wall
    });

    wall.updateMatrixWorld(true);
    wallColliders.push(new THREE.Box3().setFromObject(wall));

    return wall;
}


// =====================================================
// OUTER WALLS
// =====================================================

createWall(
    0.3,
    ROOM_LENGTH * 3,
    -ROOM_WIDTH / 2,
    -8
);

createWall(
    0.3,
    ROOM_LENGTH * 3,
    ROOM_WIDTH / 2,
    -8
);

createWall(
    ROOM_WIDTH,
    0.3,
    0,
    10
);

createWall(
    ROOM_WIDTH,
    0.3,
    0,
    -26
);


// =====================================================
// ROOM DIVIDER AT Z = -2
// =====================================================
//
// Two solid wall sections with a central doorway.
//
// LEFT SECTION:
// x = -4.5
//
// RIGHT SECTION:
// x = +4.5
//
// The center gap remains open.
//
// =====================================================

createWall(
    ROOM_WIDTH / 2 - 2,
    0.3,
    -4.5,
    -2,
    accentMaterial
);

createWall(
    ROOM_WIDTH / 2 - 2,
    0.3,
    4.5,
    -2,
    accentMaterial
);


// =====================================================
// ROOM DIVIDER AT Z = -14
// =====================================================
//
// Same doorway arrangement.
//
// LEFT PARTITION:
// x = -4.5
//
// RIGHT PARTITION:
// x = +4.5
//
// These are solid, opaque gallery walls.
// =====================================================

createWall(
    ROOM_WIDTH / 2 - 2,
    0.3,
    -4.5,
    -14,
    accentMaterial
);

createWall(
    ROOM_WIDTH / 2 - 2,
    0.3,
    4.5,
    -14,
    accentMaterial
);


// skirting: a thin coral line where the outer walls meet the mat
[[0.06, 36, -6.82, -8], [0.06, 36, 6.82, -8], [14, 0.06, 0, 9.82], [14, 0.06, 0, -25.82]].forEach(([w, d, x, z]) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), trimMaterial);
    strip.position.set(x, 0.08, z);
    scene.add(strip);
});


// =====================================================
// ARTWORK DATA lives in gallery-art.js
// =====================================================




// =====================================================
// ARTWORK SYSTEM
// =====================================================

const clickableArt = [];

const textureLoader =
    new THREE.TextureLoader();


// =====================================================
// DETERMINE ARTWORK WALL
// =====================================================

function getArtworkWall(art) {

    const rotationY =
        art.rotation[1];


    if (
        Math.abs(rotationY - Math.PI) < 0.1 ||
        Math.abs(rotationY + Math.PI) < 0.1
    ) {

        return "front";
    }


    if (
        Math.abs(rotationY) < 0.1
    ) {

        return "back";
    }


    if (
        rotationY > 0
    ) {

        return "left";
    }


    return "right";
}


// =====================================================
// WALL SHADOW + LABEL
// A soft shadow behind each frame, and a paper card beside it with the
// title and medium. (These replaced one shadow-casting spotlight per work:
// lighter to draw, and some computers cannot run that many at once.)
// =====================================================

const softShadow = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    g.filter = "blur(9px)";
    g.fillStyle = "#000";
    g.fillRect(22, 22, 84, 84);
    return new THREE.CanvasTexture(c);
})();

// The light from a picture lamp, painted rather than calculated: a warm wash
// that starts at the lamp and widens down the wall, and a soft pool on the floor.
function paintGlow(size, fn) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d"), d = g.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const k = Math.max(0, Math.min(1, fn((x + 0.5) / size * 2 - 1, (y + 0.5) / size)));
        const i = (y * size + x) * 4;
        d.data[i] = 255 * k; d.data[i + 1] = 222 * k; d.data[i + 2] = 178 * k; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
const glowMaterial = (map, opacity) => new THREE.MeshBasicMaterial({
    map, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
});
const wallGlow = glowMaterial(paintGlow(256, (u, v) => {
    const w = 0.5 + 0.55 * v;
    return Math.exp(-Math.pow(u / w, 2) * 1.5) * Math.pow(1 - u * u, 0.8) * Math.pow(1 - v, 0.75) * Math.min(1, v * 9);
}), NIGHT ? 0.62 : 0.8);
const floorGlow = glowMaterial(paintGlow(128, (u, v) => {
    const q = u * u + Math.pow(v * 2 - 1, 2);
    return q > 1 ? 0 : Math.pow(1 - q, 1.6);
}), NIGHT ? 0.3 : 0.42);

const lampMetal = new THREE.MeshStandardMaterial({ color: "#C9CED4", roughness: 0.45 });
const lampBulb = new THREE.MeshBasicMaterial({ color: "#FFF0D2" });

function addLamp(group, art, width, height) {
    const top = height / 2 + 0.2, len = Math.max(0.7, Math.min(2.6, width * 0.42));
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.4), lampMetal);
    arm.position.set(0, top + 0.2, 0.2);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, len, 20), lampMetal);
    shade.rotation.z = Math.PI / 2;
    shade.position.set(0, top + 0.2, 0.42);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(len * 0.92, 0.03, 0.07), lampBulb);
    bulb.position.set(0, top + 0.13, 0.4);

    const drop = height + 1.7;
    // the divider walls end 2 units from the middle of the room, so trim the
    // wash there or it would hang in the doorway
    const half = (width + 3.6) / 2;
    let x0 = -half, x1 = half;
    if (Math.abs(Math.sin(art.rotation[1])) < 0.1 && Math.abs(art.position[0]) > 1) {
        const edge = Math.abs(art.position[0]) - 2;
        if (-Math.sign(art.position[0]) * Math.cos(art.rotation[1]) > 0) x1 = Math.min(x1, edge);
        else x0 = Math.max(x0, -edge);
    }
    const washShape = new THREE.PlaneGeometry(x1 - x0, drop);
    for (let i = 0; i < washShape.attributes.uv.count; i++) {
        const x = washShape.attributes.position.getX(i) + (x0 + x1) / 2;
        washShape.attributes.uv.setX(i, (x + half) / (half * 2));
    }
    const wash = new THREE.Mesh(washShape, wallGlow);
    wash.position.set((x0 + x1) / 2, top + 0.35 - drop / 2, 0.012);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(width + 1.8, 2.8), floorGlow);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.015 - art.position[1], 1.35);
    group.add(arm, shade, bulb, wash, pool);
}

function wrapText(g, text, width) {
    const lines = [];
    let line = "";
    text.split(" ").forEach((w) => {
        const t = line ? line + " " + w : w;
        if (line && g.measureText(t).width > width) { lines.push(line); line = w; }
        else line = t;
    });
    lines.push(line);
    return lines;
}

function makeLabel(art) {
    const W = 720, pad = 48, c = document.createElement("canvas");
    let g = c.getContext("2d");
    const titleFont = "600 58px Kodchasan, sans-serif", smallFont = "400 34px 'Work Sans', sans-serif";
    g.font = titleFont;
    const title = wrapText(g, art.title, W - pad * 2);
    g.font = smallFont;
    const small = wrapText(g, [art.year, art.medium].filter(Boolean).join(" · "), W - pad * 2);
    const H = pad * 2 + title.length * 66 + 16 + small.length * 44;
    c.width = W; c.height = H;
    g = c.getContext("2d");
    g.fillStyle = "#F8F6F2"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#E28068"; g.fillRect(0, 0, 14, H);
    g.textBaseline = "top";
    g.fillStyle = "#1E2C43"; g.font = titleFont;
    title.forEach((l, k) => g.fillText(l, pad, pad + k * 66));
    g.fillStyle = "#4A5468"; g.font = smallFont;
    small.forEach((l, k) => g.fillText(l, pad, pad + title.length * 66 + 16 + k * 44));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const w = 0.92;
    return { mesh: new THREE.Mesh(new THREE.PlaneGeometry(w, w * H / W), new THREE.MeshBasicMaterial({ map: t })), w, h: w * H / W };
}

const fontsReady = document.fonts
    ? Promise.all([document.fonts.load("600 58px Kodchasan"), document.fonts.load("400 34px 'Work Sans'")]).catch(() => {})
    : Promise.resolve();

function dressWall(art, width, height) {
    const group = new THREE.Group();
    group.position.set(...art.position);
    group.rotation.set(...art.rotation);
    const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry((width + 0.5) * 1.5, (height + 0.5) * 1.5),
        new THREE.MeshBasicMaterial({ map: softShadow, transparent: true, opacity: NIGHT ? 0.55 : 0.34, depthWrite: false })
    );
    shadow.position.set(0.05, -0.12, 0.014);
    group.add(shadow);
    addLamp(group, art, width, height);
    scene.add(group);
    if (!art.title || art.title === "Untitled") return;
    fontsReady.then(() => {
        const l = makeLabel(art);
        // under the frame's left corner when there is wall below it, otherwise
        // beside the frame
        const floorGap = art.position[1] - height / 2 - 0.32 - l.h;
        if (art.label !== "left" && floorGap > 0.22) l.mesh.position.set(-width / 2 - 0.2 + l.w / 2, -height / 2 - 0.32 - l.h / 2, 0.03);
        else l.mesh.position.set((art.label === "left" ? -1 : 1) * (width / 2 + 0.36 + l.w / 2), -height / 2 + l.h / 2 + 0.15, 0.03);
        l.mesh.userData = art;
        group.add(l.mesh);
        clickableArt.push(l.mesh);
    });
}


// =====================================================
// CREATE ARTWORK
// =====================================================

function createArtwork(art) {

    textureLoader.load(

        art.image,

        (loadedTexture) => {

            loadedTexture.colorSpace =
                THREE.SRGBColorSpace;

            loadedTexture.anisotropy =
                renderer.capabilities
                    .getMaxAnisotropy();


            const image =
                loadedTexture.image;


            const imageWidth =
                image.naturalWidth ||
                image.width;


            const imageHeight =
                image.naturalHeight ||
                image.height;


            if (
                !imageWidth ||
                !imageHeight
            ) {

                console.error(
                    "Could not determine image dimensions:",
                    art.image
                );

                return;
            }


            const aspectRatio =
                imageWidth /
                imageHeight;


            let maxWidth =
                art.maxWidth || 4;

            let maxHeight =
                art.maxHeight || 4;


            if (
                art.largeArtwork
            ) {

                maxWidth = 10.8;

                maxHeight = 6.3;

            }


            if (art.maxWidth) {

                maxWidth = art.maxWidth;

            }


            if (art.maxHeight) {

                maxHeight = art.maxHeight;

            }


            const sizeScale =
                art.sizeScale || 1;

            maxWidth *= sizeScale;

            maxHeight *= sizeScale;


            let artworkWidth;

            let artworkHeight;


            if (
                aspectRatio >= 1
            ) {

                artworkWidth =
                    Math.min(
                        maxWidth,
                        maxHeight * aspectRatio
                    );

                artworkHeight =
                    artworkWidth /
                    aspectRatio;

            }

            else {

                artworkHeight =
                    Math.min(
                        maxHeight,
                        maxWidth / aspectRatio
                    );

                artworkWidth =
                    artworkHeight *
                    aspectRatio;

            }


            // =========================================
            // ARTWORK MATERIAL
            // =========================================

            const material =
                new THREE.MeshBasicMaterial({
            
                    map: loadedTexture,
            
                    side:
                        THREE.DoubleSide
                });

            // =========================================
            // FRAME
            // =========================================

            const frame =
                new THREE.Mesh(

                    new THREE.BoxGeometry(

                        artworkWidth + 0.4,

                        artworkHeight + 0.4,

                        0.12

                    ),

                    frameMaterial
                );


            frame.receiveShadow = true;


            // =========================================
            // IMAGE
            // =========================================

            const artwork =
                new THREE.Mesh(

                    new THREE.PlaneGeometry(
                        artworkWidth,
                        artworkHeight
                    ),

                    material
                );


            // =========================================
            // POSITION
            // =========================================

            frame.position.set(
                art.position[0],
                art.position[1],
                art.position[2]
            );

            artwork.position.copy(
                frame.position
            );


            // =========================================
            // MOVE IMAGE SLIGHTLY IN FRONT OF FRAME
            // =========================================
            
            const imageOffset = 0.08;
            
            const rotationY =
                art.rotation[1];
            
            
            // Front-facing wall
            if (
                Math.abs(rotationY - Math.PI) < 0.1
            ) {
            
                artwork.position.z -= imageOffset;
            
            }
            
            
            // Back-facing wall
            else if (
                Math.abs(rotationY) < 0.1
            ) {
            
                artwork.position.z += imageOffset;
            
            }
            
            
            // Left wall
            else if (
                rotationY > 0 &&
                Math.abs(rotationY - Math.PI) > 0.1
            ) {
            
                artwork.position.x += imageOffset;
            
            }
            
            
            // Right wall
            else {
            
                artwork.position.x -= imageOffset;
            
            }


            // =========================================
            // ROTATION
            // =========================================

            frame.rotation.set(
                art.rotation[0],
                art.rotation[1],
                art.rotation[2]
            );

            artwork.rotation.set(
                art.rotation[0],
                art.rotation[1],
                art.rotation[2]
            );


            scene.add(
                frame
            );

            scene.add(
                artwork
            );


            artwork.userData =
                art;

            clickableArt.push(
                artwork
            );


            // white mount between the painting and its navy frame
            const mount = new THREE.Mesh(new THREE.PlaneGeometry(artworkWidth + 0.24, artworkHeight + 0.24), mountMaterial);
            mount.position.copy(frame.position).lerp(artwork.position, 0.86);
            mount.rotation.copy(frame.rotation);
            scene.add(mount);

            dressWall(art, artworkWidth, artworkHeight);

        },

        undefined,

        (error) => {

            console.error(
                "FAILED TO LOAD ARTWORK:",
                art.image,
                error
            );

        }
    );
}


artworks.forEach(
    (art) => {

        createArtwork(
            art
        );

    }
);


// =====================================================
// CAMERA
// =====================================================

let yaw = 0;

let pitch = 0;

let mouseDown = false;

let dragged = 0;      // how far the pointer moved while held down

let lastMouseX = 0;

let lastMouseY = 0;


const keys = {

    w: false,
    a: false,
    s: false,
    d: false

};


// =====================================================
// KEYBOARD
// =====================================================

window.addEventListener(
    "keydown",
    (event) => {

        const key =
            event.key.toLowerCase();


        if (
            key in keys
        ) {

            keys[key] = true;

            event.preventDefault();

        }

    }
);


window.addEventListener(
    "keyup",
    (event) => {

        const key =
            event.key.toLowerCase();


        if (
            key in keys
        ) {

            keys[key] = false;

        }

    }
);


// =====================================================
// MOUSE
// =====================================================

renderer.domElement.addEventListener(
    "mousedown",
    (event) => {

        mouseDown = true;
        dragged = 0;

        lastMouseX =
            event.clientX;

        lastMouseY =
            event.clientY;

    }
);


window.addEventListener(
    "mouseup",
    () => {

        mouseDown = false;

    }
);


window.addEventListener(
    "mousemove",
    (event) => {

        if (
            !mouseDown
        ) {

            return;

        }


        const movementX =
            event.clientX -
            lastMouseX;


        const movementY =
            event.clientY -
            lastMouseY;


        dragged += Math.abs(movementX) + Math.abs(movementY);

        yaw -=
            movementX *
            0.003;


        pitch -=
            movementY *
            0.003;


        const maxPitch =
            Math.PI / 2.5;


        pitch =
            Math.max(
                -maxPitch,
                Math.min(
                    maxPitch,
                    pitch
                )
            );


        lastMouseX =
            event.clientX;

        lastMouseY =
            event.clientY;

    }
);


// =====================================================
// CAMERA BOUNDS
// =====================================================

function keepCameraInside() {

    const margin = 1;


    camera.position.x =
        Math.max(
            -ROOM_WIDTH / 2 + margin,
            Math.min(
                ROOM_WIDTH / 2 - margin,
                camera.position.x
            )
        );


    camera.position.z =
        Math.max(
            -26 + margin,
            Math.min(
                10 - margin,
                camera.position.z
            )
        );


    camera.position.y =
        CAMERA_HEIGHT;
}


// =====================================================
// MOVEMENT
// =====================================================

function moveCamera(delta) {

    if (bench.seated || bench.anim) return;

    const speed = 4;


    const forward =
        new THREE.Vector3(
            Math.sin(yaw),
            0,
            Math.cos(yaw)
        );


    const right =
        new THREE.Vector3(
            Math.cos(yaw),
            0,
            -Math.sin(yaw)
        );


    const movement =
        new THREE.Vector3();


    if (
        keys.w
    ) {

        movement.sub(
            forward
        );

    }


    if (
        keys.s
    ) {

        movement.add(
            forward
        );

    }


    if (
        keys.d
    ) {

        movement.add(
            right
        );

    }


    if (
        keys.a
    ) {

        movement.sub(
            right
        );

    }


    if (
        movement.lengthSq() > 0
    ) {

        movement.normalize();


        const newPosition =
            camera.position.clone();


        newPosition.addScaledVector(
            movement,
            speed * delta
        );


        // Only move if the new position is not inside a wall,
        // plant or column. If the full step is blocked, try each
        // axis on its own so the player slides along the wall.
        if (!furnitureCollision(newPosition)) {

            camera.position.copy(newPosition);

        } else {

            const slideX = camera.position.clone();
            slideX.x = newPosition.x;

            const slideZ = camera.position.clone();
            slideZ.z = newPosition.z;

            if (!furnitureCollision(slideX)) camera.position.copy(slideX);
            else if (!furnitureCollision(slideZ)) camera.position.copy(slideZ);

        }

    }


    keepCameraInside();
}


// =====================================================
// CAMERA ROTATION
// =====================================================

function updateCameraRotation() {

    camera.rotation.order =
        "YXZ";

    camera.rotation.y =
        yaw;

    camera.rotation.x =
        pitch;
}


// =====================================================
// ARTWORK CLICKING
// =====================================================

const raycaster =
    new THREE.Raycaster();

const mouse =
    new THREE.Vector2();


renderer.domElement.addEventListener(
    "click",
    (event) => {

        if (dragged > 6) return;

        mouse.x =
            (
                event.clientX /
                window.innerWidth
            ) *
            2 -
            1;


        mouse.y =
            -(
                event.clientY /
                window.innerHeight
            ) *
            2 +
            1;


        raycaster.setFromCamera(
            mouse,
            camera
        );


        const intersections =
            raycaster.intersectObjects(
                clickableArt
            );


        if (
            intersections.length > 0
        ) {

            showArtworkInfo(
                intersections[0]
                    .object
                    .userData
            );

        }

    }
);


// =====================================================
// ARTWORK INFORMATION
// =====================================================

const infoPanel =
    document.getElementById(
        "artwork-info"
    );


function showArtworkInfo(data) {

    if (!data.title || data.title === "Untitled") return;

    const year =
        document.getElementById(
            "artwork-year"
        );


    const title =
        document.getElementById(
            "artwork-title"
        );


    const medium =
        document.getElementById(
            "artwork-medium"
        );


    const description =
        document.getElementById(
            "artwork-description"
        );


    if (year) {

        year.textContent =
            data.year || "";

    }


    if (title) {

        title.textContent =
            data.title || "";

    }


    if (medium) {

        medium.textContent =
            [data.year, data.medium].filter(Boolean).join(" · ");

    }


    if (description) {

        description.textContent =
            data.description || "";

    }


    if (infoPanel) {

        infoPanel.classList.remove(
            "hidden"
        );

    }

}


// =====================================================
// CLOSE ARTWORK INFO
// =====================================================

const closeInfo =
    document.getElementById(
        "close-info"
    );


if (closeInfo) {

    closeInfo.addEventListener(
        "click",
        () => {

            if (infoPanel) {

                infoPanel.classList.add(
                    "hidden"
                );

            }

        }
    );

}


// =====================================================
// MUSIC / IPOD
// =====================================================

const albums = {

    "Game Music": [

        {
            title: "BG Music (SS)",
            artist: "Jianna Shao",
            file: "ArtFiles/SSBGMusic.m4a"
        },

        {
            title: "Ella's Room (SS)",
            artist: "Jianna Shao",
            file: "ArtFiles/EllasRoomSS.m4a"
        },

        {
            title: "Ella's Castle (SS)",
            artist: "Jianna Shao",
            file: "ArtFiles/EllasCastleSS.m4a"
        },

        {
            title: "Insult Battle (SS)",
            artist: "Jianna Shao",
            file: "web/audio/InsultBattleSS.m4a"
        }

    ]

};


let currentAlbum =
    Object.keys(
        albums
    )[0];


let currentSong = 0;


const audio =
    new Audio();

audio.preload = "metadata";


let isPlaying = false;


const albumName =
    document.getElementById(
        "album-name"
    );


const songTitle =
    document.getElementById(
        "song-title"
    );


const artistName =
    document.getElementById(
        "artist-name"
    );


const playButton =
    document.getElementById(
        "play"
    );


const nextButton =
    document.getElementById(
        "next"
    );


const previousButton =
    document.getElementById(
        "previous"
    );


const albumButton =
    document.getElementById(
        "album-button"
    );


const albumMenu =
    document.getElementById(
        "album-menu"
    );


const albumList =
    document.getElementById(
        "album-list"
    );


// =====================================================
// LOAD SONG
// =====================================================

function loadSong(
    shouldPlay = false
) {

    const song =
        albums[
            currentAlbum
        ][
            currentSong
        ];


    if (!song) {

        return;

    }


    if (albumName) {

        albumName.textContent =
            currentAlbum;

    }


    if (songTitle) {

        songTitle.textContent =
            song.title;

    }


    if (artistName) {

        artistName.textContent =
            song.artist;

    }


    audio.pause();

    audio.currentTime = 0;

    audio.src =
        song.file;

    audio.load();

    isPlaying = false;

    updatePlayButton();


    if (shouldPlay) {

        playAudio();

    }

}


// =====================================================
// UPDATE PLAY BUTTON
// =====================================================

function updatePlayButton() {

    if (!playButton) {

        return;

    }


    playButton.classList.toggle("is-playing", isPlaying);
    playButton.setAttribute("aria-label", isPlaying ? "Pause" : "Play");

}


// =====================================================
// PLAY AUDIO
// =====================================================

function playAudio() {

    const promise =
        audio.play();


    if (promise !== undefined) {

        promise
            .then(
                () => {

                    isPlaying = true;

                    updatePlayButton();

                }
            )
            .catch(
                (error) => {

                    console.error(
                        "Audio could not play:",
                        error
                    );

                    isPlaying = false;

                    updatePlayButton();

                }
            );

    }

}


// =====================================================
// PAUSE AUDIO
// =====================================================

function pauseAudio() {

    audio.pause();

    isPlaying = false;

    updatePlayButton();

}


loadSong(false);


// =====================================================
// PLAY / PAUSE
// =====================================================

if (playButton) {

    playButton.addEventListener(
        "click",
        (event) => {

            event.preventDefault();

            event.stopPropagation();


            if (audio.paused) {

                playAudio();

            }

            else {

                pauseAudio();

            }

        }
    );

}


// =====================================================
// AUDIO EVENTS
// =====================================================

audio.addEventListener(
    "play",
    () => {

        isPlaying = true;

        updatePlayButton();

    }
);


audio.addEventListener(
    "pause",
    () => {

        isPlaying = false;

        updatePlayButton();

    }
);


audio.addEventListener(
    "ended",
    () => {

        currentSong++;


        if (
            currentSong >=
            albums[
                currentAlbum
            ].length
        ) {

            currentSong = 0;

        }


        loadSong(true);

    }
);


// =====================================================
// NEXT SONG
// =====================================================

if (nextButton) {

    nextButton.addEventListener(
        "click",
        (event) => {

            event.preventDefault();

            event.stopPropagation();


            currentSong++;


            if (
                currentSong >=
                albums[
                    currentAlbum
                ].length
            ) {

                currentSong = 0;

            }


            loadSong(true);

        }
    );

}


// =====================================================
// PREVIOUS SONG
// =====================================================

if (previousButton) {

    previousButton.addEventListener(
        "click",
        (event) => {

            event.preventDefault();

            event.stopPropagation();


            currentSong--;


            if (currentSong < 0) {

                currentSong =
                    albums[
                        currentAlbum
                    ].length - 1;

            }


            loadSong(true);

        }
    );

}


// =====================================================
// ALBUM MENU
// =====================================================

if (
    albumButton &&
    albumMenu
) {

    albumButton.addEventListener(
        "click",
        (event) => {

            event.preventDefault();

            event.stopPropagation();


            const open = albumMenu.classList.toggle("hidden") === false;
            albumButton.setAttribute("aria-expanded", String(open));

        }
    );

}


// =====================================================
// CREATE ALBUM BUTTONS
// =====================================================

if (albumList) {

    Object.keys(
        albums
    ).forEach(
        (album) => {

            const button =
                document.createElement(
                    "button"
                );


            button.className =
                "album-option";


            button.textContent =
                album;


            button.addEventListener(
                "click",
                (event) => {

                    event.preventDefault();

                    event.stopPropagation();


                    currentAlbum =
                        album;

                    currentSong = 0;


                    loadSong(false);


                    if (albumMenu) {

                        albumMenu.classList.add(
                            "hidden"
                        );

                        if (albumButton) albumButton.setAttribute("aria-expanded", "false");

                    }

                    markCurrentAlbum();

                }
            );


            albumList.appendChild(
                button
            );

        }
    );

}


// =====================================================
// PROGRESS + VOLUME SLIDERS
// =====================================================

const progressInput = document.getElementById("mp-progress");
const volumeInput = document.getElementById("mp-volume");
const timeNow = document.getElementById("mp-current");
const timeTotal = document.getElementById("mp-duration");
let seeking = false;

const fmtTime = (t) => {
    if (!isFinite(t) || t < 0) t = 0;
    const m = Math.floor(t / 60), sec = Math.floor(t % 60);
    return m + ":" + String(sec).padStart(2, "0");
};
const setFill = (input) => {
    if (!input) return;
    const pct = (input.value - input.min) / (input.max - input.min) * 100;
    input.style.setProperty("--fill", pct + "%");
};
const syncProgress = () => {
    if (!progressInput || seeking) return;
    const d = audio.duration;
    progressInput.value = isFinite(d) && d > 0 ? Math.round(audio.currentTime / d * 1000) : 0;
    setFill(progressInput);
    if (timeNow) timeNow.textContent = fmtTime(audio.currentTime);
    if (timeTotal) timeTotal.textContent = fmtTime(d);
};
["timeupdate", "loadedmetadata", "durationchange", "emptied"].forEach((ev) => audio.addEventListener(ev, syncProgress));

if (progressInput) {
    progressInput.addEventListener("input", () => {
        seeking = true;
        setFill(progressInput);
        if (isFinite(audio.duration) && timeNow) timeNow.textContent = fmtTime(progressInput.value / 1000 * audio.duration);
    });
    progressInput.addEventListener("change", () => {
        if (isFinite(audio.duration)) audio.currentTime = progressInput.value / 1000 * audio.duration;
        seeking = false;
        syncProgress();
    });
    setFill(progressInput);
}
if (volumeInput) {
    const applyVolume = () => { audio.volume = volumeInput.value / 100; setFill(volumeInput); };
    volumeInput.addEventListener("input", applyVolume);
    applyVolume();
}
// keep keyboard focus on the sliders from also walking around the room
[progressInput, volumeInput].forEach((el) => el && el.addEventListener("keydown", (e) => e.stopPropagation()));

function markCurrentAlbum() {
    if (!albumList) return;
    albumList.querySelectorAll(".album-option").forEach((b) => b.classList.toggle("is-current", b.textContent === currentAlbum));
}
markCurrentAlbum();

// close the album menu when clicking anywhere else
document.addEventListener("click", (e) => {
    if (!albumMenu || albumMenu.classList.contains("hidden")) return;
    if (albumMenu.contains(e.target) || (albumButton && albumButton.contains(e.target))) return;
    albumMenu.classList.add("hidden");
    if (albumButton) albumButton.setAttribute("aria-expanded", "false");
});


// =====================================================
// ANIMATION
// =====================================================

const clock =
    new THREE.Clock();


function animate() {

    requestAnimationFrame(
        animate
    );


    const delta =
        Math.min(
            clock.getDelta(),
            0.05
        );


    moveCamera(
        delta
    );


    updateBench(delta, clock.elapsedTime);

    updateCameraRotation();

    renderer.render(
        scene,
        camera
    );

}


animate();


// =====================================================
// RESIZE
// =====================================================

window.addEventListener(
    "resize",
    () => {

        camera.aspect =
            window.innerWidth /
            window.innerHeight;


        camera.updateProjectionMatrix();


        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

    }
);
