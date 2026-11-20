# 03 · Main page: the city (`site/index.html`)

## 1. Scroll timeline

The page is made of tall, empty `<section>`s. Scrolling through them drives everything in the 3D scene.

```html
<section id="intro"   style="height:120vh"></section>
<section id="wp"      class="proj" style="height:360vh"></section>   <!-- one per building -->
…
<section id="contact" style="height:170vh"></section>
```

Every frame, the smoothed scroll position (`smooth`, eased with `1 - exp(-dt*7)`) becomes a local progress `t` (0 → 1) for each project section:

| `t` | Phase | What happens |
|-----|-------|--------------|
| 0 → **0.32** (`T1`) | Travel | Robot arcs from the previous building to this one, and the camera follows |
| 0.32 → **0.78** (`T2`) | Compile | Building rises from blueprint to clay, with particles and the robot's beam |
| 0.78 → 1 | Celebrate | Particle burst, ripple, glass pipe grows to the hub (0.78–0.92), card slides in at **t ≥ 0.80** |

Scrolling backwards plays it all in reverse. To change pacing, change the section heights (longer = slower) or `T1`/`T2`.

## 2. The "compile" effect (clipping planes)

`renderer.localClippingEnabled = true`, and every building gets **two planes**:

```js
solidPlane = new Plane(new Vector3(0, -1, 0), h)  // clay meshes: show only y ≤ h
wirePlane  = new Plane(new Vector3(0,  1, 0), -h) // blue edge lines: show only y ≥ h
```

`setH(b, h)` moves both planes together. As `h` rises, clay appears from the ground up while the blueprint lines above it disappear. A blue `ring` and translucent `glow` sheet sit at height `h` as the scan line. `clipShadows: true` keeps shadows in sync.

## 3. Buildings: the `PROJECTS` array

```js
{ id: 'wp', name: 'Business Websites', pos: [-12, -10], accent: COL.blue,
  build({ add, group }) {
    add(RB(7, .5, 5), COL.white, 0, .25, 0);                 // geometry, color, x, y, z
    add(RB(2.8, 9, 2.8, .2), COL.pale, -1.3, 5, -.3);
    add(Sph(.2), COL.blue, -1.3, 11.7, -.3, { noWire: true, anim: (m, t) => m.scale.setScalar(1 + Math.sin(t*4)*.15) });
  } }
```

`add()` options:

| Option | Effect |
|--------|--------|
| `rot: [x,y,z]` | Rotation in radians |
| `noWire: true` | No blueprint edges (use for tiny details) |
| `wa: 40` | Edge angle threshold (higher = fewer lines on curved parts) |
| `anim: (mesh, time, dt) => {}` | Per-frame animation |
| `parent: group` | Attach to a sub-group (for tilted boards etc.) |
| `glass: true` | Transparent glass material |

Order matters: the array order is the tour order, and it must match the `<section>` order and the cards' `data-i` (0–5).

## 4. Camera

All shots are computed, not keyframed, so they adapt to any screen:

- **`fitDist(b)`** works out how far the camera must be to fit the building plus the robot above it (`top + 5.5`), using the real vertical and horizontal FOV. Margin: ×1.3 on desktop, ×1.08 on portrait phones.
- **`poseCompile(b, v)`** circles the building (`heroAngle + v*0.9`) while rising from 0.24 to 0.5 rad elevation.
- **`poseCeleb(b, w, P, cardShift)`** pulls back to 1.5× distance. When the card appears it shifts the target so the building moves left (desktop) or up (phone).
- **Travel** blends from the previous building's end pose to the next start pose with a lift (`sin(π·e)·8`), so there are never cuts.
- Final damping: `camPos.lerp(desPos, 1 - exp(-dt*6))`.
- FOV: 32° landscape, 50° portrait.

## 5. Glass pipes

`ROUTES` lists L-shaped paths from each building to the hub at `(0,0)`. `pipePath()` adds rounded corners. The tube grows with `geometry.setDrawRange()` driven by scroll. Sleeves pop in as the tube passes them, and balls start flowing at the end.

## 6. Robot

- Built from primitives (head sphere, visor, eye bar, cheek, antenna) at scale 0.62.
- Hovers at `top + 4.5` over the active building and faces its direction of travel (or the camera when idle).
- **Tap or click** triggers `cheer()`: spin, hop, happy eyes, cube burst, speech bubble (`SAYS` array). It has an invisible, larger hit sphere so it's easy to tap on phones.

## 7. Drag to look around

- Mouse: drag in any direction. Touch: sideways only, because `touch-action: pan-y` leaves vertical swipes to normal scrolling.
- Adds a yaw offset (±1.05 rad) and pitch (mouse only) on top of the scripted camera, then springs back after 1.8 s.
- A tap (moved < 8 px) is treated as a click on the robot or a building.

## 8. Free play (end of page)

- `enterFree()`: adds `body.free`, locks page scroll (overflow plus wheel, touch and key blocking), and **freezes the world** at its finished state (`s = L.max`).
- Controls: joystick (`#joy`) and ▲/▼ buttons, or WASD/arrows plus Space/Shift. Speed 11 u/s horizontal, 7 u/s vertical, bounds ±28.
- The robot auto-climbs over buildings. Flying within 5 units of a building shows its card.
- `exitFree()` (button or Esc): restores scroll position and flies the robot back.

## 9. Particles (`Bits`)

One `InstancedMesh` of 1,400 small cubes, so it's a single draw call. `spawn(x,y,z, vx,vy,vz, life, color, gravity, size)`. They're used for scan-line sparks, the robot stream, finish bursts and robot cheers.

## 10. Tuning cheat sheet

| Want… | Change |
|-------|--------|
| Slower or faster tour | Section `height:360vh` |
| Longer travel between towers | `T1` |
| Camera closer or further | `fitDist` margins (`1.3` / `1.08`) |
| Snappier or floatier camera | `exp(-dt * 6)` in the camera lerp |
| Smaller robot | `robot.scale.setScalar(.62)` |
| Fewer particles (low-end phones) | `rate` and burst counts in `frame()` / `burst()` |
