import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  Vector3,
} from "three";

import { infinityPoint } from "./glass-geometry";

type Light = {
  clock: { value: number };
  energy: { value: number };
  resolution: { value: number };
};

// Run the streaks along the swept surface so the foil stays attached as
// the band turns. Use the continuous path coordinates across the seam.
function silk(uniforms: Light) {
  return new ShaderMaterial({
    uniforms,
    transparent: true,
    vertexShader: `
      attribute vec2 pathCoord;
      varying vec2 vPath, vProfile;
      varying vec3 vNormal, vView;

      void main() {
        vec4 pos = modelViewMatrix * vec4(position, 1.);
        vView = -pos.xyz;
        vNormal = normalMatrix * normal;
        vProfile = uv;
        vPath = pathCoord;
        gl_Position = projectionMatrix * pos;
      }
    `,
    fragmentShader: `
      uniform float clock, energy;
      varying vec2 vPath, vProfile;
      varying vec3 vNormal, vView;

      float streak(float x, float width) {
        return exp(-x * x / (width * width));
      }

      void main() {
        vec2 path = normalize(vPath);
        float a = atan(path.y, path.x);
        float crosswise = vProfile.x;
        float u = crosswise + .11*sin(4.*a + 2.*crosswise + clock*.4);
        float edge = abs(crosswise);
        float turn = abs(path.y);
        float lobe = path.x + .08*u;
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vView);
        vec3 R = reflect(-V, N);
        float fresnel = pow(1. - clamp(dot(N,V),0.,1.), 3.);

        vec3 pearl = vec3(.87,.86,1.);
        vec3 violet = vec3(.55,.34,1.);
        vec3 rose = vec3(1.,.42,.8);
        vec3 ice = vec3(.4,.95,1.);
        vec3 gold = vec3(1.,.98,.26);
        vec3 left = mix(rose,ice,smoothstep(.68,.92,turn-.14*lobe));
        vec3 dusk = mix(rose,pearl,smoothstep(.55,.8,lobe));
        dusk = mix(dusk,vec3(1.,.91,.59),streak(lobe-.32,.17));
        left = mix(left,dusk,smoothstep(.06,.38,lobe));
        vec3 right = mix(gold,pearl,smoothstep(.21,.51,lobe)*(1.-smoothstep(.71,.91,lobe)));
        right = mix(right,vec3(1.,.76,.91),streak(lobe-.11,.26));
        vec3 tint = mix(left,right,smoothstep(-.12,.12,path.y));
        tint = mix(pearl,tint,smoothstep(.02,.26,turn));
        tint = mix(tint,violet,.42*smoothstep(.48,1.,edge));

        // Bright strands and narrow shadow lines bob independently.
        float strand = u + .16*sin(3.*a - .45*clock);
        float split = streak(strand-.54,.065) + .6*streak(strand-.4,.027)
                    + .75*streak(u+.52+.29*cos(5.*a),.06);
        float filament = streak(strand-.66,.037) + streak(u+.76,.035)
                       + .5*streak(u+.25+.3*cos(5.*a),.045);
        float groove = .052*sin(48.*u + 3.*sin(6.*a)) + .023*sin(87.*strand);
        float key = R.y + .34*R.x;
        float wave = .5+.5*cos(3.*a - 1.22*clock);
        float flare = pow(wave, 9.) * (.19 + energy*.26);
        float sheen = .63 + .19*wave + .135*key + .21*(1.-edge);
        vec3 color = tint * (sheen + groove) + vec3(.025,.012,.075);
        color = mix(color,vec3(.07,.035,.21),.78*split);
        float fold = streak(u - 5.*(lobe-.52),.5) * smoothstep(.2,.66,path.y);
        color = mix(color,vec3(.11,.08,.38),fold*.87);
        color += (.21*streak(key-.38,.24) + flare + .54*filament)*pearl;
        color += streak(edge-.94,.035)*vec3(.7,.68,1.) + fresnel*.53;
        color *= .97 + .06*smoothstep(-.32,.28,lobe);
        gl_FragColor = vec4(color,1.);
      }
    `,
  });
}

// One draw call for the soft halo and the fine grains around the loop.
// Seed the scatter so the motion-free poster matches the first frame.
function stardust(uniforms: Light) {
  const positions: number[] = [];
  const sizes: number[] = [];
  let seed = 337;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const scatter = () => random() + random() + random() - 1.5;
  const offset = new Vector3();
  const haloCount = 224;
  for (let i = 0; i < 8400; i++) {
    const glow = i < haloCount;
    const a = 2 * Math.PI * (glow ? i / haloCount : random());
    const p = infinityPoint(a);
    const spread = glow ? 0.12 : 0.116 + 0.5 * random() ** 4;
    offset.set(scatter(), scatter(), scatter());
    p.addScaledVector(offset, spread);
    if (i % 4 === 0) {
      // Two faint streams of dust curl around the central flare.
      const side = i % 8 === 0 ? 1 : -1;
      const orbit = a * 0.83;
      p.set(0.8 * Math.sin(orbit) + 0.18, 0.53 * Math.cos(orbit), -0.22);
      p.multiplyScalar(side * (0.52 + 0.35 * Math.sin(orbit + 1.1)));
      p.addScaledVector(offset, spread * 0.57);
    }
    if (p.lengthSq() > 4) continue;
    positions.push(p.x, p.y, p.z);
    sizes.push(glow ? 80 + 89 * random() : 1.12 + 4.3 * random() ** 9);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("size", new Float32BufferAttribute(sizes, 1));
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    premultipliedAlpha: true,
    vertexShader: `
      attribute float size;
      uniform float clock, resolution, energy;
      varying vec4 vColor;
      void main() {
        bool glow = size > 8.;
        vec3 p = position;
        float phase = p.x*3. + p.y*5. - clock*.75;
        float twinkle = .5 + .5*sin(clock*1.6 + size*316.);
        if (!glow) p.y += .025*sin(phase + size*17.);
        vec4 pos = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix * pos;
        float pixels = size * resolution / 620. * 8.55 / -pos.z;
        gl_PointSize = max(1.,pixels);
        vec3 hue = mix(vec3(.36,.14,1.),vec3(.12,.45,1.),smoothstep(1.,1.8,-p.x));
        float alpha = (.092 + .027*cos(phase)) * (1.+.2*energy);
        if (!glow) {
          hue = mix(hue,vec3(.91,.85,1.),twinkle);
          alpha = (.15+.75*twinkle) * min(1.,pixels);
        }
        vColor = vec4(hue,1.) * alpha;
      }
    `,
    fragmentShader: `
      varying vec4 vColor;
      uniform float resolution;
      void main() {
        vec2 q = 2.*gl_PointCoord - 1.;
        float d = dot(q,q);
        float margin = min(gl_FragCoord.x, resolution - gl_FragCoord.x);
        float fade = smoothstep(0.,.05*resolution,margin);
        gl_FragColor = vColor * max(0.,exp(-4.8*d) - .009) * fade;
      }
    `,
  });
  return new Points(geometry, material);
}

// A camera-facing flare at the projected intersection of the two strokes.
function crossingStar(uniforms: Light) {
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    premultipliedAlpha: true,
    vertexShader: `
      varying vec2 vPoint;
      varying float vFace;
      void main() {
        // Approximate the crossing shift from its depth and slope.
        vPoint = position.xy;
        vec4 center = modelViewMatrix[3];
        vec3 normal = modelViewMatrix[2].xyz;
        vFace = smoothstep(.18,.86,abs(normal.z));
        center.xy -= vFace*.24*vec2(normal.y/.6,normal.x*.6);
        center.xy += vPoint;
        gl_Position = projectionMatrix * center;
      }
    `,
    fragmentShader: `
      uniform float clock, energy;
      varying vec2 vPoint;
      varying float vFace;
      void main() {
        vec2 p = vPoint / (1.+.04*sin(2.*clock)+.09*energy);
        float r = length(p);
        float a = atan(p.y,p.x);
        float cloud = .77 + .23*sin(3.*a + 7.*r - .32*clock);
        vec3 color = vec3(.24,.085,.8)*exp(-4.*r*r)*cloud;
        color += vec3(.57,.28,.75) * exp(-16.*r*r);
        color += vec3(1.,.65,.39) * exp(-80.*r*r);
        float rays = pow(abs(cos(9.*a + sin(5.*a) + .23)),210.);
        color += vec3(.45,.39,.8) * rays * exp(-3.*r);
        float streaks = pow(abs(cos(9.*a + 1.25*sin(3.*a) + .93)),430.);
        float dist = r - .72 - .25*sin(5.*a + clock*.35);
        float sparks = exp(-50.*dist*dist);
        color += vec3(.65,.58,.97) * streaks * sparks * .54;
        float spikes = exp(-abs(p.x*p.y)*200. - 3.6*r);
        float fine = exp(-min(abs(p.x),abs(p.y))*130. - 3.9*r);
        color += vec3(1.,.93,.8)*(spikes*2.5+fine*1.86);
        color *= (.045+.955*vFace) * (1.-smoothstep(.83,1.16,r));
        float opacity = min(1.,max(.78*color.r,.42*color.b));
        gl_FragColor = vec4(color,opacity);
      }
    `,
  });
  const star = new Mesh(new PlaneGeometry(2.7, 2.7), material);
  star.renderOrder = 2;
  return star;
}

export function createInfinityLight() {
  const uniforms = {
    clock: { value: 0 },
    energy: { value: 0 },
    resolution: { value: 0 },
  };
  const dust = stardust(uniforms);
  const star = crossingStar(uniforms);
  return {
    material: silk(uniforms),
    dust,
    star,
    update(time: number, response: number, height: number) {
      uniforms.clock.value = time;
      uniforms.energy.value = response;
      uniforms.resolution.value = height;
    },
    dispose() {
      dust.geometry.dispose();
      dust.material.dispose();
      star.geometry.dispose();
      star.material.dispose();
    },
  };
}
