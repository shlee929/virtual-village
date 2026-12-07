// A 3D object inside the word card (pilot stage: the no-parking sign, opened from its pin in the scene).
// Drawn by the main PlayCanvas app, not a second one: phones allow few WebGL contexts, and a second app would
// replace PlayCanvas's "current app" that new entities attach to. The model has its own layer, light and camera;
// every frame the camera's viewport is set to the card's window (a transparent box in the card).
// Loaded when the window opens, unloaded when it closes. Drag turns it, pinch / wheel zooms, idle turns slowly.
import * as pc from 'playcanvas';

const IDLE_S = 2.5;          // after this long without a touch the model turns by itself again
const SPIN = 24;             // deg per second
const TAN = Math.tan(15 * Math.PI / 180);   // half the camera's 30 deg vertical fov
const ZOOM = [0.55, 1.8];    // pinch / wheel range around the fitted distance

export function createModelView(app) {
  const layer = new pc.Layer({ name: 'CardModel' });
  app.scene.layers.push(layer);
  const BASE = new pc.Vec3(0, 500, 0);        // far from the village; only this camera draws the layer anyway
  const cam = new pc.Entity('card-model-cam');
  cam.addComponent('camera', {
    layers: [layer.id], priority: 10, fov: 30, nearClip: 0.05, farClip: 50,
    clearColor: new pc.Color(0.96, 0.93, 0.88), clearColorBuffer: true, clearDepthBuffer: true,
    gammaCorrection: pc.GAMMA_SRGB, toneMapping: pc.TONEMAP_ACES,
  });
  cam.enabled = false;
  app.root.addChild(cam);
  for (const [x, y, i] of [[45, 35, 1.6], [-30, -150, 0.7]]) {
    const l = new pc.Entity('card-model-light');
    l.addComponent('light', { type: 'directional', layers: [layer.id], intensity: i, castShadows: false });
    l.setEulerAngles(x, y, 0);
    app.root.addChild(l);
  }
  app.scene.ambientLight = new pc.Color(0.42, 0.4, 0.38);   // the village is drawn unlit, so this only reaches the model

  let cur = null;
  const r = new pc.Vec4();
  app.on('update', (dt) => {
    if (!cur) return;
    const b = cur.el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    if (!b.width || !b.height) { cam.enabled = false; return; }
    cam.enabled = !!cur.holder;
    r.set(b.left / W, 1 - b.bottom / H, b.width / W, b.height / H);
    cam.camera.rect = r; cam.camera.scissorRect = r;
    if (!cur.holder) return;
    cur.idle += dt;
    if (cur.idle > IDLE_S && !cur.ptr.size) cur.yaw += SPIN * dt;
    cur.holder.setLocalEulerAngles(cur.pitch, cur.yaw, 0);
    // fit: far enough that the model's height and the width it can turn to both fill ~80% of the window
    const fit = Math.max(cur.half[1] / TAN, cur.half[0] / (TAN * b.width / b.height)) / 0.8 + cur.half[0];
    cam.setPosition(BASE.x, BASE.y + 0.1, BASE.z + fit * cur.zoom);
    cam.lookAt(BASE);
  });

  function close() {
    if (!cur) return;
    cur.off.abort();
    cur.holder?.destroy();
    if (cur.asset) { app.assets.remove(cur.asset); cur.asset.unload(); }
    cur = null;
    cam.enabled = false;
  }

  /** @returns {Promise<boolean>} true once the model is on screen, false if it could not be loaded */
  function open(el, url) {
    close();
    const me = cur = { el, half: [0.5, 0.5], yaw: -25, pitch: 12, zoom: 1, idle: IDLE_S, ptr: new Map(), pinch: 0, holder: null, asset: null, off: new AbortController() };
    const opt = { signal: me.off.signal };
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); me.ptr.set(e.pointerId, [e.clientX, e.clientY]); me.idle = 0; me.pinch = 0; }, opt);
    el.addEventListener('pointermove', (e) => {
      const p = me.ptr.get(e.pointerId);
      if (!p) return;
      me.idle = 0;
      if (me.ptr.size === 2) {
        p[0] = e.clientX; p[1] = e.clientY;
        const [a, b] = [...me.ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (me.pinch) me.zoom = pc.math.clamp(me.zoom * me.pinch / d, ZOOM[0], ZOOM[1]);
        me.pinch = d;
        return;
      }
      me.yaw += (e.clientX - p[0]) * 0.5;
      me.pitch = pc.math.clamp(me.pitch + (e.clientY - p[1]) * 0.3, -35, 60);
      p[0] = e.clientX; p[1] = e.clientY;
    }, opt);
    const up = (e) => { me.ptr.delete(e.pointerId); me.pinch = 0; };
    el.addEventListener('pointerup', up, opt);
    el.addEventListener('pointercancel', up, opt);
    el.addEventListener('wheel', (e) => { e.preventDefault(); me.idle = 0; me.zoom = pc.math.clamp(me.zoom * Math.exp(e.deltaY * 0.001), ZOOM[0], ZOOM[1]); }, { ...opt, passive: false });

    return new Promise((resolve) => {
      app.assets.loadFromUrl(url, 'container', (err, asset) => {
        if (cur !== me) { if (asset) { app.assets.remove(asset); asset.unload(); } return resolve(false); }
        if (err || !asset) { console.warn('3D model', url, err); return resolve(false); }
        me.asset = asset;
        const model = asset.resource.instantiateRenderEntity();
        const renders = model.findComponents('render');
        renders.forEach((rc) => { rc.layers = [layer.id]; });
        // fit: centre it and scale it to about 1 m
        const box = new pc.BoundingBox();
        renders.flatMap((rc) => rc.meshInstances).forEach((mi, i) => (i ? box.add(mi.aabb) : box.copy(mi.aabb)));
        const h = box.halfExtents, s = 0.5 / Math.max(h.x, h.y, h.z, 1e-6);
        me.half = [Math.hypot(h.x, h.z) * s, h.y * s];   // half the width it can turn to, half its height
        model.setLocalScale(s, s, s);
        model.setLocalPosition(-box.center.x * s, -box.center.y * s, -box.center.z * s);
        me.holder = new pc.Entity('card-model');
        me.holder.addChild(model);
        me.holder.setPosition(BASE);
        app.root.addChild(me.holder);
        resolve(true);
      });
    });
  }
  return { open, close };
}
