// ==========================================
// BLUE FLAG TRAP
// 3 LEVELS
// Siamese Cat Platformer
// ==========================================

const canvas = document.getElementById("game") || document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 960;
canvas.height = 540;

const GRAVITY = 0.65;
const JUMP_POWER = -12.5;
const MOVE_SPEED = 4.5;

const GROUND_Y = 470;

let currentLevel = 1;
let WORLD_WIDTH = 3200;

let player = {
    x: 80,
    y: 420,
    width: 34,
    height: 42,
    vx: 0,
    vy: 0,
    grounded: false
};

let cameraX = 0;
let cameraLocked = false;

let keys = {};

let dead = false;
let won = false;

let levelTransition = 0;

let platforms = [];
let pits = [];
let flag = {};

let trapActivated = false;
let trapTimer = 0;
let pitOpened = false;

let wallActive = false;
let wallFullyRaised = false;
let wallX = 0;
let wallY = canvas.height;
let level3PillarPhase = "idle";
let level3EscapeComplete = false;

let level2TrapStarted = false;
let level2CeilingY = -120;
let level2CeilingActive = false;
let fakeFlagActive = false;

let crumbleTimers = new Map();
let crumbleRemoved = new Set();
let level3IslandCollapseStarted = false;

let WALL_WIDTH = 45;
let WALL_STOP_X = 0;
let WALL_STOP_Y = 180;
let WALL_RISE_SPEED = 5;
let WALL_WAIT_TIME = 240;
let WALL_MOVE_SPEED = 0.55;

let trapConfig = null;

// Hidden shortcuts
let shortcutTimer = 0;
let shortcutUsed = false;
let shortcutPlatform = null;
let shortcutDestination = 0;

// Hidden cursor secret: cheese -> mouse chase -> mouse cursor -> touch cat
let secretCursorMode = "normal";
let secretMouseX = 0;
let secretMouseY = 0;
let secretCursorX = 0;
let secretCursorY = 0;
let secretMouseChasing = false;
let secretMouseCaught = false;
let secretWinTriggered = false;

const SHORTCUT_REQUIRED = 180;

// ==========================================
// LEVEL DATA
// ==========================================

function loadLevel(levelNumber) {

    currentLevel = levelNumber;

    cameraX = 0;
    cameraLocked = false;

    dead = false;
    won = false;

    trapActivated = false;
    trapTimer = 0;
    pitOpened = false;

    wallActive = false;
    wallFullyRaised = false;
    wallX = 0;
    wallY = canvas.height;
    level3PillarPhase = "idle";
    level3EscapeComplete = false;

    level2TrapStarted = false;
    level2CeilingY = -120;
    level2CeilingActive = false;
    fakeFlagActive = false;

    crumbleTimers = new Map();
    crumbleRemoved = new Set();
    level3IslandCollapseStarted = false;

    shortcutTimer = 0;
    shortcutUsed = false;

    keys = {};

    player.vx = 0;
    player.vy = 0;
    player.grounded = false;

    // ======================================
    // LEVEL 1
    // ======================================

    if (levelNumber === 1) {

        WORLD_WIDTH = 3200;

        player.x = 80;
        player.y = 420;

        platforms = [
            { x: 0, y: 470, w: 280, h: 70 },

            { x: 340, y: 400, w: 130, h: 22 },
            { x: 510, y: 350, w: 130, h: 22 },
            { x: 680, y: 390, w: 130, h: 22 },
            { x: 850, y: 320, w: 130, h: 22 },
            { x: 1020, y: 370, w: 130, h: 22 },
            { x: 1190, y: 300, w: 130, h: 22 },
            { x: 1360, y: 350, w: 130, h: 22 },
            { x: 1530, y: 300, w: 150, h: 22 },

            { x: 1750, y: 470, w: 1450, h: 70 }
        ];

        pits = [
            { start: 2200, end: 2500 }
        ];

        flag = {
            x: 2920,
            y: 385,
            width: 40,
            height: 85
        };

        shortcutPlatform = platforms[1];
        shortcutDestination = 2840;

        trapConfig = {
            triggerX: 2480,
            wallStartX: 2760,
            wallStopX: 2500,
            pitStart: 2200,
            pitEnd: 2500,
            pitOpenTime: 100
        };
    }

    // ======================================
    // LEVEL 2
    // ======================================

    else if (levelNumber === 2) {

        WORLD_WIDTH = 3000;

        player.x = 80;
        player.y = 420;

        platforms = [

            // Starting ground
            { x: 0, y: 470, w: 350, h: 70 },

            // First jumps
            { x: 390, y: 400, w: 120, h: 22 },
            { x: 550, y: 340, w: 120, h: 22, crumble: true },
            { x: 720, y: 390, w: 120, h: 22, crumble: true },

            // Moving platform
            {
                x: 900,
                y: 330,
                w: 130,
                h: 22,
                moving: true,
                moveStart: 900,
                moveEnd: 1100,
                moveSpeed: 2
            },

            // Platforms after moving platform
            { x: 1160, y: 390, w: 120, h: 22, crumble: true },
            { x: 1330, y: 320, w: 130, h: 22, crumble: true },

            // Another moving platform
            {
                x: 1510,
                y: 370,
                w: 140,
                h: 22,
                moving: true,
                moveStart: 1510,
                moveEnd: 1710,
                moveSpeed: 2.5
            },

            // Final jumps
            { x: 1790, y: 310, w: 130, h: 22, crumble: true },
            { x: 1980, y: 380, w: 130, h: 22, crumble: true },

            // Finish ground
            { x: 2180, y: 470, w: 820, h: 70 }
        ];

        pits = [
            { start: 350, end: 390 },
            { start: 840, end: 900 },
            { start: 1100, end: 1160 },
            { start: 1650, end: 1790 },
            { start: 2100, end: 2180 }
        ];

        flag = {
            x: 2500,
            y: 385,
            width: 40,
            height: 85
        };

        // Secret platform
        shortcutPlatform = platforms[1];
        shortcutDestination = 2320;

        trapConfig = null;
    }

    // ======================================
    // LEVEL 3
    // ======================================

    else if (levelNumber === 3) {

        WORLD_WIDTH = 3200;

        player.x = 80;
        player.y = 420;

        platforms = [

            // Starting area
            { x: 0, y: 470, w: 300, h: 70 },

            // Difficult platforms
            { x: 360, y: 390, w: 100, h: 22 },
            { x: 500, y: 310, w: 100, h: 22 },
            { x: 650, y: 370, w: 100, h: 22 },
            { x: 810, y: 290, w: 110, h: 22 },

            // Moving platform
            {
                x: 990,
                y: 360,
                w: 120,
                h: 22,
                moving: true,
                moveStart: 990,
                moveEnd: 1190,
                moveSpeed: 3
            },

            { x: 1260, y: 300, w: 100, h: 22 },
            { x: 1410, y: 370, w: 110, h: 22 },

            // More moving platforms
            {
                x: 1580,
                y: 310,
                w: 130,
                h: 22,
                moving: true,
                moveStart: 1580,
                moveEnd: 1810,
                moveSpeed: 3
            },

            { x: 1870, y: 370, w: 100, h: 22 },
            { x: 2020, y: 290, w: 110, h: 22 },

            // Final area
            { x: 2210, y: 360, w: 120, h: 22 },
            { x: 2390, y: 300, w: 120, h: 22 },
            { x: 2570, y: 390, w: 120, h: 22 },

            // Final ground
            { x: 2750, y: 470, w: 450, h: 70 }
        ];

        pits = [
            { start: 300, end: 360 },
            { start: 750, end: 810 },
            { start: 920, end: 990 },
            { start: 1190, end: 1260 },
            { start: 1710, end: 1870 },
            { start: 2130, end: 2210 },
            { start: 2330, end: 2390 },
            { start: 2510, end: 2570 },
            { start: 2690, end: 2750 }
        ];

        flag = {
            x: 3060,
            y: 385,
            width: 40,
            height: 85
        };

        shortcutPlatform = platforms[1];
        shortcutDestination = 2940;

        trapConfig = {
            triggerX: 2780,
            wallStartX: 3100,
            wallStopX: 2690,
            pitStart: 2690,
            pitEnd: 2750,
            pitOpenTime: 1,
            pillarStopY: 350,
            pillarMoveSpeed: 12
        };
    }

    // ======================================
    // WALL SETTINGS
    // ======================================

    if (trapConfig) {

        wallX = trapConfig.wallStartX;

        WALL_STOP_X = trapConfig.wallStopX;

        wallY = canvas.height;

        wallActive = false;
    }
}

// ==========================================
// INPUT
// ==========================================

document.addEventListener("keydown", (e) => {

    keys[e.key.toLowerCase()] = true;

    if (e.key.toLowerCase() === "r" && (dead || won)) {
        loadLevel(1);
        secretCursorMode = "normal";
        secretMouseX = 0;
        secretMouseY = 0;
        secretMouseChasing = false;
        secretMouseCaught = false;
        secretWinTriggered = false;
        canvas.style.cursor = "default";
    }

    if (
        e.key === " " ||
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight"
    ) {
        e.preventDefault();
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

canvas.style.cursor = "default";

canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    secretCursorX = (e.clientX - rect.left) * scaleX;
    secretCursorY = (e.clientY - rect.top) * scaleY;
});

canvas.addEventListener("mouseleave", () => {
    secretCursorX = -100;
    secretCursorY = -100;
});

// ==========================================
// LEVEL TRANSITION
// ==========================================

function nextLevel() {

    if (currentLevel < 3) {

        currentLevel++;

        loadLevel(currentLevel);

        levelTransition = 100;

    } else {

        won = true;

        player.vx = 0;
        player.vy = 0;
    }
}

// ==========================================
// PLATFORM UPDATE
// ==========================================

function updateMovingPlatforms() {

    for (const platform of platforms) {

        if (!platform.moving) continue;

        platform.x += platform.moveSpeed;

        if (platform.x >= platform.moveEnd) {
            platform.x = platform.moveEnd;
            platform.moveSpeed *= -1;
        }

        if (platform.x <= platform.moveStart) {
            platform.x = platform.moveStart;
            platform.moveSpeed *= -1;
        }
    }
}

// ==========================================
// PLATFORM COLLISION
// ==========================================

function updatePlatformCollision(previousBottom, previousY) {

    player.grounded = false;

    const collisionPlatforms = platforms.slice();

    if (currentLevel === 3 && wallActive && wallY < GROUND_Y) {
        collisionPlatforms.push({ x: wallX, y: wallY, w: WALL_WIDTH, h: GROUND_Y - wallY });
    }

    for (const platform of collisionPlatforms) {
        if (crumbleRemoved.has(platform)) continue;

        const currentBottom = player.y + player.height;

        const crossedTop =
            previousBottom <= platform.y &&
            currentBottom >= platform.y;

        const overlaps =
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.w;

        if (
            crossedTop &&
            overlaps &&
            player.vy >= 0
        ) {

            player.y = platform.y - player.height;

            player.vy = 0;

            player.grounded = true;
            if (platform.crumble && currentLevel === 2 && !crumbleTimers.has(platform)) crumbleTimers.set(platform, 32);
            if (currentLevel === 3 && platform.x === 2570 && trapActivated && !level3IslandCollapseStarted) { level3IslandCollapseStarted = true; crumbleTimers.set(platform, 50); }
        }
    }
}

// ==========================================
// WALL COLLISION
// ==========================================

function wallOverlapsVertically() {

    if (!wallActive) return false;

    return (
        player.y + player.height > wallY &&
        player.y < GROUND_Y
    );
}

function resolveWallCollision() {

    if (!wallActive || !wallOverlapsVertically()) {
        return;
    }

    const playerRight = player.x + player.width;
    const wallRight = wallX + WALL_WIDTH;

    if (
        playerRight > wallX &&
        player.x < wallX
    ) {
        player.x = wallX - player.width;
    }

    else if (
        player.x < wallRight &&
        playerRight > wallRight
    ) {
        player.x = wallRight;
    }
}
// ==========================================
// PLAYER UPDATE
// ==========================================

function updatePlayer() {

    if (dead || won) return;

    // Movement
    player.vx = 0;

    if (keys["a"] || keys["arrowleft"]) {
        player.vx = -MOVE_SPEED;
    }

    if (keys["d"] || keys["arrowright"]) {
        player.vx = MOVE_SPEED;
    }

    // Jump
    if (
        (keys["w"] || keys["arrowup"] || keys[" "]) &&
        player.grounded
    ) {
        player.vy = JUMP_POWER;
        player.grounded = false;
    }

    const previousBottom = player.y + player.height;

    // Horizontal movement
    player.x += player.vx;

    player.x = Math.max(
        0,
        Math.min(player.x, WORLD_WIDTH - player.width)
    );

    resolveWallCollision();

    // Vertical movement
    player.vy += GRAVITY;
    player.y += player.vy;

    updatePlatformCollision(previousBottom, player.y);

    // LEVEL 2: RED SPIKED CEILING CONTACT IS LETHAL
    if (
        currentLevel === 2 &&
        level2TrapStarted &&
        level2CeilingActive &&
        player.x + player.width > 1820 &&
        player.x < 2500 &&
        player.y + player.height > level2CeilingY + 28 &&
        player.y < level2CeilingY + 54
    ) {
        die();
        return;
    }

// LEVEL 1: SPIKES ARE LETHAL WHEN TOUCHED
if (currentLevel === 1 && pitOpened) {
    for (const pit of pits) {
        const touchingSpikes =
            player.x + player.width > pit.start &&
            player.x < pit.end &&
            player.y + player.height > GROUND_Y - 30 &&
            player.y < GROUND_Y;

        if (touchingSpikes) {
            die();
            return;
        }
    }
}

    resolveWallCollision();

    // ======================================
    // SECRET SHORTCUT
    // ======================================

    if (shortcutPlatform && !shortcutUsed) {

        const standingOnSecretPlatform =
            player.grounded &&
            Math.abs(
                player.y + player.height - shortcutPlatform.y
            ) < 2 &&
            player.x + player.width > shortcutPlatform.x &&
            player.x < shortcutPlatform.x + shortcutPlatform.w;

        if (standingOnSecretPlatform) {

            shortcutTimer++;

            if (shortcutTimer >= SHORTCUT_REQUIRED) {

                shortcutUsed = true;
                shortcutTimer = 0;

                player.x = shortcutDestination;
                player.y = GROUND_Y - player.height;

                player.vx = 0;
                player.vy = 0;

                player.grounded = true;
            }

        } else {

            shortcutTimer = 0;
        }
    }

    // LEVEL 2 FAKE FINISH
    // Approaching the fake flag activates the trap.
    if (
        currentLevel === 2 &&
        !level2TrapStarted &&
        player.x + player.width > 2460
    ) {
        level2TrapStarted = true;
        fakeFlagActive = true;
        level2CeilingActive = true;
        level2CeilingY = -100;

        // The real finish moves farther ahead.
        flag.x = 2850;
    }

    // Crumbling platform timers
    for (const [platform, timer] of crumbleTimers.entries()) {

        if (crumbleRemoved.has(platform)) continue;

        const next = timer - 1;

        crumbleTimers.set(platform, next);

        if (next <= 0) {
            crumbleRemoved.add(platform);
        }
    }

    // ======================================
    // TRAP ACTIVATION
    // ======================================

    if (
        trapConfig &&
        !shortcutUsed &&
        !trapActivated &&
        (
            (currentLevel === 3 &&
             player.grounded &&
             player.x + player.width > 2750) ||

            (currentLevel !== 3 &&
             player.x > trapConfig.triggerX)
        )
    ) {
        activateTrap();
    }

    // LEVEL 3 ESCAPE PLATFORM
    if (
        currentLevel === 3 &&
        trapActivated &&
        !level3EscapeComplete
    ) {

        const onEscapePlatform =
            player.grounded &&
            player.x + player.width > 2570 &&
            player.x < 2690 &&
            Math.abs(
                player.y + player.height - 390
            ) < 3;

        if (onEscapePlatform) {
            level3EscapeComplete = true;
        }
    }

    // ======================================
    // FLAG CHECK
    // ======================================

    if (
        player.x + player.width > flag.x &&
        player.x < flag.x + flag.width &&
        player.y + player.height > flag.y &&
        (currentLevel !== 3 ||
         !trapActivated ||
         level3EscapeComplete) &&
        (currentLevel !== 2 ||
         !level2TrapStarted ||
         player.x > 2490)
    ) {

        nextLevel();
        return;
    }

    // ======================================
    // FALLING
    // ======================================

    if (player.y > canvas.height + 100) {
        die();
    }
}

// ==========================================
// TRAP ACTIVATION
// ==========================================

function activateTrap() {

    trapActivated = true;
    trapTimer = 0;

    wallActive = true;

    wallX = trapConfig.wallStartX;
    wallY = GROUND_Y;

    level3PillarPhase =
        currentLevel === 3 ? "rising" : "idle";

    pitOpened = false;

    // Lock camera
    cameraX =
        player.x -
        canvas.width / 2 +
        player.width / 2;

    cameraX = Math.max(
        0,
        Math.min(
            cameraX,
            WORLD_WIDTH - canvas.width
        )
    );

    cameraLocked = true;
}

// ==========================================
// TRAP UPDATE
// ==========================================

function updateTrap() {

    if (
        (!trapActivated &&
         !(currentLevel === 2 && level2TrapStarted)) ||
        dead ||
        won
    ) {
        return;
    }

    trapTimer++;

    // ======================================
    // LEVEL 2: DESCENDING CEILING
    // ======================================

    if (
        currentLevel === 2 &&
        level2TrapStarted &&
        level2CeilingActive
    ) {

        level2CeilingY += 12;

        if (level2CeilingY > 285) {
            level2CeilingY = 285;
        }

        return;
    }

    // ======================================
    // LEVEL 3 FINAL TRAP:
    // THE MOVING PILLAR
    // ======================================

    if (currentLevel === 3) {

        const riseTarget =
            trapConfig.pillarStopY || 350;

        const riseFrames = 6;

        const riseAmount =
            (GROUND_Y - riseTarget) / riseFrames;

        if (level3PillarPhase === "rising") {

            wallY =
                GROUND_Y -
                riseAmount * trapTimer;

            if (trapTimer >= riseFrames) {

                wallY = riseTarget;

                level3PillarPhase = "moving";
            }
        }

        else if (level3PillarPhase === "moving") {

            const speed =
                trapConfig.pillarMoveSpeed || 12;

            const oldWallX = wallX;

            wallX -= speed;

            if (wallX <= WALL_STOP_X) {

                wallX = WALL_STOP_X;

                level3PillarPhase = "stopped";
            }

            const standingOnPillar =
                player.grounded &&
                Math.abs(
                    player.y + player.height - wallY
                ) < 3 &&
                player.x + player.width > oldWallX &&
                player.x < oldWallX + WALL_WIDTH;

            if (standingOnPillar) {

                player.x += wallX - oldWallX;

            } else {

                resolveWallCollision();
            }
        }

        else if (level3PillarPhase === "stopped") {

            resolveWallCollision();
        }

        if (trapTimer >= trapConfig.pitOpenTime) {
            pitOpened = true;
        }

        return;
    }

    // ======================================
    // ORIGINAL TRAP BEHAVIOR FOR LEVEL 1
    // ======================================

    if (!wallFullyRaised) {

        wallY -= WALL_RISE_SPEED;

        if (wallY <= WALL_STOP_Y) {

            wallY = WALL_STOP_Y;

            wallFullyRaised = true;
        }

        resolveWallCollision();
    }

    if (trapTimer >= trapConfig.pitOpenTime) {
        pitOpened = true;
    }

    if (trapTimer < WALL_WAIT_TIME) {
        return;
    }

    if (wallX > WALL_STOP_X) {

        wallX -= WALL_MOVE_SPEED;

        if (wallX < WALL_STOP_X) {
            wallX = WALL_STOP_X;
        }
    }

    resolveWallCollision();

    if (
        wallOverlapsVertically() &&
        player.x + player.width >= wallX &&
        player.x < wallX
    ) {
        player.x = wallX - player.width;
    }
}

// ==========================================
// DEATH
// ==========================================

function die() {

    dead = true;

    player.vx = 0;
    player.vy = 0;
}

// ==========================================
// CAMERA
// ==========================================

function updateCamera() {

    if (cameraLocked) return;

    cameraX =
        player.x -
        canvas.width / 2 +
        player.width / 2;

    cameraX = Math.max(
        0,
        Math.min(
            cameraX,
            WORLD_WIDTH - canvas.width
        )
    );
}

// ==========================================
// BACKGROUND
// ==========================================

function drawBackground() {

    ctx.fillStyle = "#87CEEB";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    drawCloud(150 - cameraX * 0.2, 100);
    drawCloud(500 - cameraX * 0.2, 160);
    drawCloud(850 - cameraX * 0.2, 90);
    drawCloud(1200 - cameraX * 0.2, 130);
    drawCloud(1800 - cameraX * 0.2, 90);
    drawCloud(2400 - cameraX * 0.2, 150);
    drawCloud(3000 - cameraX * 0.2, 100);
}

function drawCloud(x, y) {

    ctx.fillStyle = "white";

    ctx.beginPath();

    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.arc(x + 25, y - 10, 30, 0, Math.PI * 2);
    ctx.arc(x + 55, y, 25, 0, Math.PI * 2);

    ctx.fill();
}

// ==========================================
// PLATFORMS
// ==========================================

function drawPlatforms() {

    for (const platform of platforms) {

        if (crumbleRemoved.has(platform)) {
            continue;
        }

        const screenX = platform.x - cameraX;

        if (
            screenX + platform.w < 0 ||
            screenX > canvas.width
        ) {
            continue;
        }

        ctx.fillStyle =
            platform.crumble &&
            crumbleTimers.has(platform)
                ? "#a34b36"
                : "#795548";

        ctx.fillRect(
            screenX,
            platform.y,
            platform.w,
            platform.h
        );

        // Grass
        ctx.fillStyle = "#36b34a";

        ctx.fillRect(
            screenX,
            platform.y,
            platform.w,
            8
        );

        ctx.fillStyle = "#248536";

        ctx.fillRect(
            screenX,
            platform.y + 8,
            platform.w,
            3
        );
    }
}

// ==========================================
// PITS
// ==========================================

function drawPits() {

    for (const pit of pits) {

        // Level 1 / 3 trap pit only appears after trap
        if (
            trapConfig &&
            pit.start === trapConfig.pitStart &&
            !pitOpened
        ) {
            continue;
        }

        const screenStart = pit.start - cameraX;
        const screenEnd = pit.end - cameraX;

        ctx.fillStyle = "#202030";

        ctx.fillRect(
            screenStart,
            GROUND_Y,
            screenEnd - screenStart,
            canvas.height - GROUND_Y
        );

        // Spikes
        ctx.fillStyle = "#dddddd";

        const spikeWidth = 30;

        for (
            let x = screenStart;
            x < screenEnd;
            x += spikeWidth
        ) {

            ctx.beginPath();

            ctx.moveTo(x, GROUND_Y);
            ctx.lineTo(
                x + spikeWidth / 2,
                GROUND_Y - 30
            );
            ctx.lineTo(x + spikeWidth, GROUND_Y);

            ctx.closePath();

            ctx.fill();
        }
    }
}
// ==========================================
// FLAG
// ==========================================

function drawFlag() {

    const screenX = flag.x - cameraX;

    // Level 2 fake flag
    if (currentLevel === 2 && fakeFlagActive) {

        const fakeX = 2500 - cameraX;

        ctx.fillStyle = "#777";

        ctx.fillRect(
            fakeX,
            flag.y,
            6,
            flag.height
        );

        ctx.fillStyle = "#888";

        ctx.beginPath();

        ctx.moveTo(fakeX + 6, flag.y);
        ctx.lineTo(fakeX + 45, flag.y + 20);
        ctx.lineTo(fakeX + 6, flag.y + 40);

        ctx.closePath();
        ctx.fill();
    }

    // Pole
    ctx.fillStyle = "#555555";

    ctx.fillRect(
        screenX,
        flag.y,
        6,
        flag.height
    );

    // Blue flag
    ctx.fillStyle = "#00aaff";

    ctx.beginPath();

    ctx.moveTo(screenX + 6, flag.y);
    ctx.lineTo(screenX + 45, flag.y + 20);
    ctx.lineTo(screenX + 6, flag.y + 40);

    ctx.closePath();

    ctx.fill();

    // Base
    ctx.fillStyle = "#555555";

    ctx.fillRect(
        screenX - 10,
        flag.y + flag.height,
        26,
        8
    );
}

// ==========================================
// WALL
// ==========================================

function drawWall() {

    if (!wallActive) return;

    const screenX = wallX - cameraX;

    // Main wall
    ctx.fillStyle = "#aa3333";

    ctx.fillRect(
        screenX,
        wallY,
        WALL_WIDTH,
        GROUND_Y - wallY
    );

    // Dark side
    ctx.fillStyle = "#772222";

    ctx.fillRect(
        screenX + 35,
        wallY,
        10,
        GROUND_Y - wallY
    );

    // Top
    ctx.fillStyle = "#cc5555";

    ctx.fillRect(
        screenX,
        wallY,
        WALL_WIDTH,
        8
    );
}

// ==========================================
// SIAMESE CAT
// ==========================================

function drawPlayer() {

    const x = player.x - cameraX;
    const y = player.y;

    const walking =
        player.grounded &&
        (keys["a"] || keys["d"] ||
         keys["arrowleft"] || keys["arrowright"]);

    const bob = walking ? Math.sin(Date.now() / 90) * 1.5 : 0;

    ctx.save();

    ctx.translate(x, y + bob);

    // Tail
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#4b3028";
    ctx.lineWidth = 6;

    ctx.beginPath();

    ctx.moveTo(8, 30);

    ctx.bezierCurveTo(
        -3, 33,
        -8, 18,
        0, 12
    );

    ctx.stroke();

    // Body
    ctx.fillStyle = "#ead9bd";

    ctx.beginPath();

    ctx.ellipse(
        17,
        27,
        12,
        14,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Legs
    ctx.fillStyle = "#4b3028";

    ctx.fillRect(6, 33, 7, 8);
    ctx.fillRect(21, 33, 7, 8);

    // Paws
    ctx.beginPath();

    ctx.ellipse(9.5, 40, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(24.5, 40, 5, 3, 0, 0, Math.PI * 2);

    ctx.fill();

    // Head
    ctx.fillStyle = "#ead9bd";

    ctx.beginPath();

    ctx.ellipse(
        17,
        13,
        15,
        14,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Ears
    ctx.fillStyle = "#4b3028";

    ctx.beginPath();

    ctx.moveTo(3, 11);
    ctx.lineTo(4, 0);
    ctx.lineTo(13, 6);

    ctx.closePath();

    ctx.fill();

    ctx.beginPath();

    ctx.moveTo(21, 6);
    ctx.lineTo(30, 0);
    ctx.lineTo(31, 11);

    ctx.closePath();

    ctx.fill();

    // Inner ears
    ctx.fillStyle = "#c58b83";

    ctx.beginPath();

    ctx.moveTo(6, 8);
    ctx.lineTo(6, 3);
    ctx.lineTo(11, 7);

    ctx.closePath();

    ctx.fill();

    ctx.beginPath();

    ctx.moveTo(23, 7);
    ctx.lineTo(28, 3);
    ctx.lineTo(28, 8);

    ctx.closePath();

    ctx.fill();

    // Face mask
    ctx.fillStyle = "#5a382d";

    ctx.beginPath();

    ctx.ellipse(
        17,
        15,
        10,
        9,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Blue eyes
    ctx.fillStyle = "#55cfff";

    ctx.beginPath();

    ctx.ellipse(11, 13, 3, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(23, 13, 3, 4, 0, 0, Math.PI * 2);

    ctx.fill();

    // Pupils
    ctx.fillStyle = "#142633";

    ctx.beginPath();

    ctx.ellipse(11, 13, 1.3, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(23, 13, 1.3, 2.5, 0, 0, Math.PI * 2);

    ctx.fill();

    // Nose
    ctx.fillStyle = "#e9a5a5";

    ctx.beginPath();

    ctx.moveTo(15, 20);
    ctx.lineTo(19, 20);
    ctx.lineTo(17, 22);

    ctx.closePath();

    ctx.fill();

    // Mouth
    ctx.strokeStyle = "#38241f";
    ctx.lineWidth = 1;

    ctx.beginPath();

    ctx.moveTo(17, 22);
    ctx.lineTo(17, 24);
    ctx.lineTo(14, 25);

    ctx.moveTo(17, 24);
    ctx.lineTo(20, 25);

    ctx.stroke();

    // Whiskers
    ctx.strokeStyle = "#f4eee5";
    ctx.lineWidth = 1;

    ctx.beginPath();

    ctx.moveTo(7, 21);
    ctx.lineTo(1, 19);

    ctx.moveTo(7, 23);
    ctx.lineTo(1, 24);

    ctx.moveTo(27, 21);
    ctx.lineTo(33, 19);

    ctx.moveTo(27, 23);
    ctx.lineTo(33, 24);

    ctx.stroke();

    ctx.restore();
}

// ==========================================
// HUD
// ==========================================

function drawHUD() {

    ctx.fillStyle = "black";
    ctx.font = "18px Arial";

    ctx.fillText("A / D or arrows = Move", 20, 30);
    ctx.fillText("SPACE / W / UP = Jump", 20, 55);

    ctx.fillText(
        "LEVEL " + currentLevel + " / 3",
        canvas.width - 125,
        30
    );
}

// ==========================================
// LEVEL TRANSITION SCREEN
// ==========================================

function drawLevelTransition() {

    if (levelTransition <= 0) return;

    ctx.fillStyle = "rgba(0,0,0,0.5)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.textAlign = "center";

    ctx.fillStyle = "#00aaff";
    ctx.font = "bold 48px Arial";

    ctx.fillText(
        "LEVEL " + currentLevel,
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.textAlign = "left";
}

// ==========================================
// DEATH SCREEN
// ==========================================

function drawDeathScreen() {

    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.textAlign = "center";

    ctx.fillStyle = "#168cff";
    ctx.font = "bold 48px Arial";

    ctx.fillText(
        "YOU DIED, NOOB.",
        canvas.width / 2,
        canvas.height / 2 - 15
    );

    ctx.fillStyle = "white";
    ctx.font = "24px Arial";

    ctx.fillText(
        "Press R to restart level",
        canvas.width / 2,
        canvas.height / 2 + 40
    );

    ctx.textAlign = "left";
}

// ==========================================
// FINAL WIN SCREEN
// ==========================================

function drawWinScreen() {

    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.textAlign = "center";

    ctx.fillStyle = "#00aaff";
    ctx.font = "bold 64px Arial";

    ctx.fillText(
        "YOU WIN!",
        canvas.width / 2,
        canvas.height / 2 - 25
    );

    ctx.fillStyle = "white";
    ctx.font = "26px Arial";

    ctx.fillText(
        "You completed all 3 levels!",
        canvas.width / 2,
        canvas.height / 2 + 30
    );

    ctx.fillText(
        "Press R to play again",
        canvas.width / 2,
        canvas.height / 2 + 75
    );

    ctx.textAlign = "left";
}

// ==========================================
// HIDDEN CURSOR SECRET
// ==========================================

function updateCursorSecret() {
    if (secretCursorMode === "normal") {
        if (secretCursorX <= 18 && secretCursorY <= 18) {
            secretCursorMode = "cheese";
            canvas.style.cursor = "none";
        }
        return;
    }

    if (secretCursorMode === "cheese") {
        // Cheese must reach the top-right corner to summon the mouse.
        if (secretCursorX >= canvas.width - 18 && secretCursorY <= 18) {
            secretCursorMode = "mouse-chasing";
            secretMouseX = canvas.width - 100;
            secretMouseY = 70;
            secretMouseChasing = true;
        }
        return;
    }

    if (secretCursorMode === "mouse-chasing") {
        const dx = secretCursorX - secretMouseX;
        const dy = secretCursorY - secretMouseY;
        const distance = Math.hypot(dx, dy);
        const speed = 3.4;

        if (distance > 0) {
            secretMouseX += dx / distance * Math.min(speed, distance);
            secretMouseY += dy / distance * Math.min(speed, distance);
        }

        if (distance < 18) {
            secretCursorMode = "mouse";
            secretMouseCaught = true;
            secretMouseChasing = false;
        }
        return;
    }

    if (secretCursorMode === "mouse") {
        // Touching the on-screen cat with the mouse cursor instantly wins.
        const catX = player.x - cameraX;
        const catY = player.y;
        if (
            secretCursorX + 12 > catX &&
            secretCursorX < catX + player.width &&
            secretCursorY + 10 > catY &&
            secretCursorY < catY + player.height
        ) {
            secretWinTriggered = true;
            won = true;
        }
    }
}

function drawSecretCursor() {
    if (secretCursorX < 0 || secretCursorY < 0) return;

    if (secretCursorMode === "normal") return;

    if (secretCursorMode === "cheese" || secretCursorMode === "mouse-chasing") {
        drawCheeseIcon(secretCursorX, secretCursorY);
    } else {
        drawMouseIcon(secretCursorX, secretCursorY);
    }

    if (secretCursorMode === "mouse-chasing") {
        drawMouseIcon(secretMouseX, secretMouseY);
    }
}

function drawCheeseIcon(x, y) {
    x -= 12;
    y -= 12;
    ctx.fillStyle = "#ffd84d";
    ctx.fillRect(x, y, 24, 20);
    ctx.fillStyle = "#e6a91b";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 24, y + 4);
    ctx.lineTo(x + 24, y + 20);
    ctx.lineTo(x, y + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff0a0";
    ctx.beginPath();
    ctx.arc(x + 6, y + 6, 3, 0, Math.PI * 2);
    ctx.arc(x + 17, y + 12, 3.5, 0, Math.PI * 2);
    ctx.arc(x + 9, y + 15, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawMouseIcon(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#777777";
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#aaaaaa";
    ctx.beginPath();
    ctx.arc(-6, -7, 5, 0, Math.PI * 2);
    ctx.arc(5, -7, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffb6c1";
    ctx.beginPath();
    ctx.arc(-6, -7, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -7, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#222222";
    ctx.beginPath();
    ctx.arc(8, -1, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#bbbbbb";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.quadraticCurveTo(-22, 8, -18, 16);
    ctx.stroke();
    ctx.restore();
}

// ==========================================
// UPDATE
// ==========================================

function update() {

    if (secretCursorMode !== "normal" && !secretWinTriggered) {
        updateCursorSecret();
    }

    if (dead || won) return;

    if (levelTransition > 0) {
        levelTransition--;
    }

    updateMovingPlatforms();

    updatePlayer();

    updateTrap();

    updateCamera();
}

// ==========================================
// DRAW
// ==========================================

function draw() {

    drawBackground();

    drawPits();

    drawPlatforms();

    drawFlag();

    drawWall();

    // LEVEL 2 MOVING CEILING
    if (
        currentLevel === 2 &&
        level2TrapStarted &&
        level2CeilingActive
    ) {

        const ceilingScreenX = 1820 - cameraX;

        // Red ceiling wall with dark trim
        ctx.fillStyle = "#c52222";
        ctx.fillRect(ceilingScreenX, level2CeilingY, 680, 28);
        ctx.fillStyle = "#8d1111";
        ctx.fillRect(ceilingScreenX, level2CeilingY + 22, 680, 6);

        // Spikes hanging from the bottom
        ctx.fillStyle = "#222222";
        for (let x = ceilingScreenX; x < ceilingScreenX + 680; x += 32) {
            ctx.beginPath();
            ctx.moveTo(x, level2CeilingY + 28);
            ctx.lineTo(x + 16, level2CeilingY + 54);
            ctx.lineTo(x + 32, level2CeilingY + 28);
            ctx.closePath();
            ctx.fill();
        }
        ctx.fillStyle = "#dddddd";
        for (let x = ceilingScreenX + 4; x < ceilingScreenX + 680; x += 32) {
            ctx.beginPath();
            ctx.moveTo(x, level2CeilingY + 28);
            ctx.lineTo(x + 16, level2CeilingY + 48);
            ctx.lineTo(x + 28, level2CeilingY + 28);
            ctx.closePath();
            ctx.fill();
        }
    }

    drawPlayer();

    drawHUD();

    drawLevelTransition();

    if (dead) {
        drawDeathScreen();
    }

    if (won) {
        drawWinScreen();
    }

    drawSecretCursor();
}

// ==========================================
// GAME LOOP
// ==========================================

function gameLoop() {

    update();

    draw();

    requestAnimationFrame(gameLoop);
}

// ==========================================
// START GAME
// ==========================================

loadLevel(1);

gameLoop();