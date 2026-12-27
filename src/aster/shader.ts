export const vertex = 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}'

/** Raymarched soft ball with a face projected on the front. */
export const fragment = `precision highp float;
varying vec2 v;
uniform float t, squish, roll;
uniform vec2 look, pull, lids; // pull: stretch towards a direction. lids: left and right eye
uniform vec3 body, ink;
uniform float face[7]; // eye open, eye arc, mouth curve, mouth open, brow tilt, brow shown, blush

mat3 turn(vec2 a) {
  float x = cos(a.x), y = sin(a.x), z = cos(a.y), w = -sin(a.y);
  return mat3(x, 0., -y, 0., 1., 0., y, 0., x) * mat3(1., 0., 0., 0., z, w, 0., -w, z);
}
vec2 tilt(vec2 p) { float c = cos(roll), s = sin(roll); return vec2(c * p.x + s * p.y, c * p.y - s * p.x); }
float ball(vec3 p) {
  float far = length(pull);
  if (far > .001) {
    vec2 way = pull / far;
    float along = dot(p.xy, way);
    p.xy = way * along / (1. + far) + (p.xy - way * along) * (1. + far * .45);
    p.z *= 1. + far * .45;
  }
  p.xy = tilt(p.xy);
  p.y /= 1. - squish * .3;
  p.xz /= 1. + squish * .16;
  float wobble = sin(p.x * 3.1 + t * 1.1) * sin(p.y * 2.7 - t * .9) * sin(p.z * 2.9 + t * .7);
  return (length(p * vec3(.95, 1.03, 1.)) - .76 - wobble * .028) * .7;
}
float arc(vec2 p, float w, float q) {
  float x = clamp(p.x, -w, w);
  return length(vec2(p.x - x, (p.y - q * (x * x - w * w * .5)) / sqrt(1. + 4. * q * q * x * x)));
}
float line(float d) { return 1. - smoothstep(-.007, .007, d); }

void main() {
  vec3 o = vec3(v * 1.15, 2.), d = vec3(0., 0., -1.);
  float z = .8, h, nearest = 9.;
  for (int i = 0; i < 52; i++) {
    h = ball(o + d * z);
    nearest = min(nearest, h);
    z += h;
    if (h < .0012 || z > 3.4) break;
  }
  float alpha = 1. - smoothstep(.002, .012, nearest);
  if (alpha < .01) { gl_FragColor = vec4(0.); return; }

  vec3 p = o + d * z;
  vec2 e = vec2(.004, 0.);
  vec3 n = normalize(vec3(ball(p + e.xyy) - ball(p - e.xyy), ball(p + e.yxy) - ball(p - e.yxy), ball(p + e.yyx) - ball(p - e.yyx)));
  vec3 r = reflect(d, n);
  float lit = dot(n, normalize(vec3(-.45, .8, .6))) * .5 + .5;
  float rim = pow(1. - max(n.z, 0.), 2.6);
  vec3 col = mix(body * body * .62, body * 1.06, smoothstep(.08, .85, lit));
  col = mix(col, mix(body, vec3(1.), .72), smoothstep(.72, 1., lit) * .6);
  col += body * rim * .5 * smoothstep(.2, -.9, n.y) + rim * .16;
  float window = smoothstep(.2, .13, abs(r.x + .42)) * smoothstep(.17, .1, abs(r.y - .72));
  col = mix(col, vec3(1.), window * .82);

  vec3 q = vec3(tilt(n.xy), n.z) * turn(look);
  if (q.z > .05) {
    vec2 f = q.xy;
    float side = sign(f.x), lid = f.x < 0. ? lids.x : lids.y, open = smoothstep(.25, .6, face[0]) * lid, drawn = 0.;
    vec2 eye = vec2(abs(f.x) - .3, f.y - .07);
    drawn = max(drawn, open * (1. - smoothstep(-.06, .08, length(eye / vec2(.112, .165 * max(face[0] * lid, .12))) - 1.)));
    drawn = max(drawn, (1. - open) * line(arc(eye, .115, -face[1] * 4.2) - .021));
    drawn = max(drawn, face[5] * line(arc(vec2(eye.x, eye.y - .27 + eye.x * face[4]), .1, -1.2) - .017));
    vec2 m = f - vec2(0., -.25);
    float wide = smoothstep(.3, .6, face[3]);
    drawn = max(drawn, (1. - wide) * line(arc(m, .12, face[2] * 4.) - .02));
    vec2 om = m / vec2(.13, .13 * max(face[3], .05));
    float lip = om.y > 0. ? mix(1., 3.2, clamp(face[2], 0., 1.)) : 1.;
    float mouth = wide * (1. - smoothstep(-.06, .08, length(om * vec2(1., lip)) - 1.));
    float blush = smoothstep(.15, .02, length(vec2(abs(f.x) - .47, f.y + .13) * vec2(1., 1.5)));
    col = mix(col, vec3(1., .36, .42), blush * face[6] * .6);
    col = mix(col, ink, max(drawn, mouth));
    col = mix(col, vec3(.95, .38, .42), mouth * smoothstep(.55, .3, length(om - vec2(0., -.75))));
    float glint = smoothstep(-.02, .02, .036 - length(vec2(f.x - side * .3 + .035, eye.y - .055 * face[0])));
    glint += .8 * smoothstep(-.015, .015, .017 - length(vec2(f.x - side * .3 - .035, eye.y + .055 * face[0])));
    col = mix(col, vec3(1.), clamp(glint, 0., 1.) * open);
  }
  gl_FragColor = vec4(clamp(col, 0., 1.) * alpha, alpha);
}`
