import * as THREE from 'three';
import { phone as little } from '../machine';

// No surface is quite even. Houses, ground, cars and landmarks have drawn normals and roughness of their own, see materials.ts. Whatever has a plain material of three.js, such as lamp posts,
// rails, benches, signs, clothes and small models, gets them here: fine grain and shallow dents that turn the normal, and patches that are smoother where hands and rain have worn them.
// They are worked out from the place on the thing itself, in metres, so they need no pictures and stay where they are when it moves.
const chunk = THREE.ShaderChunk as Record<string, string>;
if (!little) {
  chunk.common += /* glsl */ `
#if defined( STANDARD ) && !defined( SHEET )
  varying vec3 vLxOn;
#endif`;
  chunk.begin_vertex += /* glsl */ `
#if defined( STANDARD ) && !defined( SHEET )
  { mat3 m_ = mat3(modelMatrix); vLxOn = position * vec3(length(m_[0]), length(m_[1]), length(m_[2])); }
  #ifdef USE_INSTANCING
    vLxOn *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  #endif
#endif`;
  chunk.normal_pars_fragment += /* glsl */ `
#if defined( STANDARD ) && !defined( SHEET )
float lxHash(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float lxBumps(vec3 p) { vec3 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); vec2 o = vec2(0., 1.); return mix(mix(mix(lxHash(i), lxHash(i + o.yxx), f.x), mix(lxHash(i + o.xyx), lxHash(i + o.yyx), f.x), f.y), mix(mix(lxHash(i + o.xxy), lxHash(i + o.yxy), f.x), mix(lxHash(i + o.xyy), lxHash(i + o.yyy), f.x), f.y), f.z); }
#endif`;
  chunk.normal_fragment_maps += /* glsl */ `
#if defined( STANDARD ) && !defined( SHEET )
  { // Gone where a pixel is wider than what it shows, or it would shimmer.
    float wide_ = max(length(fwidth(vLxOn)), 1e-5), far2_ = 1. - smoothstep(.03, .12, wide_);
    if (far2_ > 0.) {
      float fine_ = 1. - smoothstep(.0012, .005, wide_), dent_ = lxBumps(vLxOn * 9.), grain_ = fine_ > 0. ? lxBumps(vLxOn * 130.) : .5, worn_ = lxBumps(vLxOn * 1.9 + 7.);
      roughnessFactor = clamp(roughnessFactor * (1. + (.3 * (worn_ - .5) + .24 * (dent_ - .5) + .2 * fine_ * (grain_ - .5)) * far2_), .04, 1.);
      // Bumps without directions on the surface, after Mikkelsen. Heights in metres.
      float high_ = (dent_ * .0016 * (1. - smoothstep(.012, .05, wide_)) + grain_ * .00028 * fine_) * mix(.35, 1., roughnessFactor);
      vec3 px_ = dFdx(-vViewPosition), py_ = dFdy(-vViewPosition), a_ = cross(py_, normal), b_ = cross(normal, px_); float det_ = dot(px_, a_);
      vec3 to_ = abs(det_) * normal - sign(det_) * clamp(dFdx(high_), -wide_ * .35, wide_ * .35) * a_ - sign(det_) * clamp(dFdy(high_), -wide_ * .35, wide_ * .35) * b_; if (dot(to_, to_) > 0.) normal = normalize(to_);
    }
  }
#endif`;
}
