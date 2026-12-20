import {
  MathUtils,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

import { ribbonGeometry, type GlassShape } from "./glass-geometry";
import { createInfinityLight } from "./infinity-light";

// Analytic studio lighting keeps reflections sharp as the object rotates,
// without an HDR download or a second full-resolution rendering pass.
function glassMaterial() {
  return new ShaderMaterial({
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vPoint;
      varying vec2 vProfile;

      void main() {
        vec4 pos = modelViewMatrix * vec4(position, 1.);
        vView = -pos.xyz;
        vNormal = normalMatrix * normal;
        vPoint = position;
        vProfile = uv;
        gl_Position = projectionMatrix * pos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vPoint;
      varying vec2 vProfile;

      float strip(float d, float width) {
        return exp(-d*d / (width*width));
      }

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vView);
        vec3 R = reflect(-V,N);
        vec3 T = refract(-V,N,0.66);
        vec3 p = vPoint;
        float f = pow(1. - max(0.,dot(V,N)), 3.);
        float edge = smoothstep(0.59,1.,abs(vProfile.x));
        float bevel = smoothstep(0.31,0.92,abs(vProfile.y));
        float key = R.y + 0.36*R.x + 0.23*p.x - 0.24;
        float fill = R.x - R.y*0.45 + p.y*0.28 - 0.55;
        float caustic = T.x + 0.37*T.y + p.y*0.16 + 0.13*sin(p.x*3.);

        vec3 purple = vec3(0.38,0.06,0.94);
        vec3 body = vec3(0.035,0.026,0.078);
        body += vec3(0.09,0.075,0.105) * (0.5 + 0.5*R.y);
        body += vec3(0.64,0.64,0.72) * strip(key,0.30);
        body += vec3(0.29,0.25,0.32) * strip(fill,0.23);
        body += purple * (strip(caustic,0.12)*0.28 + 0.28*edge);
        vec3 rim = purple*(0.50 + 0.47*R.x + 0.42*strip(caustic,0.15));
        rim += vec3(0.42,0.13,0.55)*strip(R.y-0.16,0.36);
        vec3 color = mix(body,rim,edge*(1.-bevel*0.42));
        color += vec3(0.48,0.22,0.7)*strip(abs(vProfile.x)-0.9,0.047);
        color += vec3(0.93,0.78,1.) * (strip(key,0.055)*0.65 + strip(fill,0.045)*0.5);
        color += vec3(0.7,0.45,1.)*strip(R.y+0.83,0.065);
        color += vec3(0.82,0.62,1.)*f;
        color += edge * (vec3(0.43,0.1,0.8)*strip(abs(vProfile.y)-0.72,0.25)
                + vec3(0.39,0.18,0.46)*strip(caustic+0.15,0.06));
        color = min(color, vec3(0.84)) + 0.17 * (1. - exp(-max(color - 0.84, 0.) * 4.));
        color *= mix(0.55,1.,smoothstep(-0.8,0.25,p.z));
        gl_FragColor = vec4(color,1.);
      }
    `,
  });
}

export function startScene(canvas: HTMLCanvasElement, shape: GlassShape) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 20);
  camera.position.z = 8.55;
  const light = shape === "infinity" ? createInfinityLight() : null;
  const ribbon = new Mesh(
    ribbonGeometry(shape),
    light?.material ?? glassMaterial(),
  );
  if (light) {
    // Paint the diffuse glow behind the band and the central star above it.
    ribbon.renderOrder = 1;
    ribbon.add(light.dust, light.star);
  }
  scene.add(ribbon);
  let visible = false;
  let frame = 0;
  let last = 0;
  let time = 0;
  let hovered = false;
  let response = 0;
  let yaw = 0,
    pitch = 0;
  let drag: { id: number; x: number; yaw: number } | undefined;

  function requestFrame() {
    if (visible && !document.hidden && !frame)
      frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || renderer.getContext().isContextLost())
      return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!drag) time += dt;
    const rotation = ribbon.rotation;
    const x = pitch + Math.sin(time * 0.63) * 0.065;
    const y = yaw + Math.sin(time * 0.45) * 0.12;
    rotation.x = MathUtils.damp(rotation.x, x, 9, dt);
    rotation.y = MathUtils.damp(rotation.y, y, 9, dt);
    ribbon.position.y = Math.sin(time * 0.95) * 0.048;
    if (light) {
      response = MathUtils.damp(response, drag ? 1 : hovered ? 0.48 : 0, 6, dt);
      light.update(time, response, canvas.height);
      ribbon.scale.setScalar(1 - 0.025 * response);
    }
    renderer.render(scene, camera);
    if (!canvas.hasAttribute("data-ready"))
      canvas.setAttribute("data-ready", "");
    requestFrame();
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const scale = Math.min(
      Math.max(light ? 1.4 : 1, devicePixelRatio),
      1.75,
      1100 / Math.max(w, h),
    );
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
    camera.aspect = w / h;
    camera.zoom = Math.min(1, w / h);
    camera.updateProjectionMatrix();
    requestFrame();
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, yaw };
  }
  function move(e: PointerEvent) {
    if (drag?.id === e.pointerId) {
      yaw = drag.yaw + ((e.clientX - drag.x) / canvas.clientWidth) * 4;
    } else {
      if (e.pointerType !== "mouse" || drag) return;
      hovered = true;
      const rect = canvas.getBoundingClientRect();
      yaw = ((e.clientX - rect.left) / rect.width - 0.5) * 0.85;
      pitch = ((e.clientY - rect.top) / rect.height - 0.5) * 0.55;
    }
    requestFrame();
  }
  function reset() {
    if (drag) return;
    hovered = false;
    yaw = pitch = 0;
    requestFrame();
  }
  function up() {
    drag = undefined;
    ribbon.rotation.y %= Math.PI * 2;
    if (Math.abs(ribbon.rotation.y) > Math.PI)
      ribbon.rotation.y -= Math.sign(ribbon.rotation.y) * Math.PI * 2;
    reset();
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    requestFrame();
  });
  const size = new ResizeObserver(resize);
  viewport.observe(canvas);
  size.observe(canvas);
  resize();
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", reset);
  canvas.addEventListener("lostpointercapture", up);
  function showPoster() {
    canvas.removeAttribute("data-ready");
  }
  canvas.addEventListener("webglcontextlost", showPoster);
  canvas.addEventListener("webglcontextrestored", requestFrame);
  document.addEventListener("visibilitychange", requestFrame);
  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    viewport.disconnect();
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerleave", reset);
    canvas.removeEventListener("lostpointercapture", up);
    canvas.removeEventListener("webglcontextlost", showPoster);
    canvas.removeEventListener("webglcontextrestored", requestFrame);
    document.removeEventListener("visibilitychange", requestFrame);
    light?.dispose();
    ribbon.geometry.dispose();
    ribbon.material.dispose();
    canvas.removeAttribute("data-ready");
    renderer.dispose();
  };
}
