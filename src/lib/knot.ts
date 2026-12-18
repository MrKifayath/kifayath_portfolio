// A trefoil swept with a circular section. Arc length keeps the machined
// grooves equally spaced, even where the centre line bends sharply.
type V = [number, number, number];
const tau = Math.PI * 2;
function center(t: number): V {
  return [Math.sin(t) + 2 * Math.sin(2*t), Math.cos(t) - 2 * Math.cos(2*t), -1.06 * Math.sin(3*t)];
}
function unit(v: V): V {
  const length = Math.hypot(...v);
  return [v[0]/length, v[1]/length, v[2]/length];
}
function cross(a: V, b: V): V {
  return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
}

function mesh() {
  const steps = 440, sides = 64;
  const vertices: number[] = [], indices: number[] = [];
  let length = 0;
  let previous = center(0);
  for (let i = 0; i <= steps; i++) {
    const t = i * tau / steps;
    const p = center(t);
    length += Math.hypot(p[0]-previous[0], p[1]-previous[1], p[2]-previous[2]);
    previous = p;
    const tangent = unit([Math.cos(t)+4*Math.cos(2*t), -Math.sin(t)+4*Math.sin(2*t), -3.18*Math.cos(3*t)]);
    const u = unit(cross(tangent, [0,0,1]));
    const v = cross(tangent, u);
    for (let j = 0; j < sides; j++) {
      const a = j * tau / sides;
      const n = u.map((x,k) => x*Math.cos(a) + v[k]*Math.sin(a));
      vertices.push(...p, ...n, ...tangent, length);
      if (i < steps) {
        const k = i*sides+j, next = i*sides+(j+1)%sides;
        indices.push(k, next, k+sides, k+sides, next, next+sides);
      }
    }
  }
  for (let i = 9; i < vertices.length; i += 10) vertices[i] /= length;
  return { data: new Float32Array(vertices), indices: new Uint16Array(indices) };
}

const vertex = `
  attribute vec3 point, normal, tangent;
  attribute float travel;
  uniform vec3 angle;
  uniform float intro;
  varying vec3 N, T, P;
  varying float s;
  mat2 rot(float t) {
    return mat2(cos(t),sin(t),-sin(t),cos(t));
  }
  vec3 turn(vec3 v) {
    v.xy = rot(angle.z)*v.xy;
    v.yz = rot(angle.x)*v.yz;
    v.xz = rot(angle.y)*v.xz;
    return v;
  }
  void main(){
    s = travel;
    N = turn(normal);
    T = turn(tangent);
    P = turn(point) + .78*N;
    gl_Position = vec4(P.xy*.253*(1.-.15*intro), -P.z*.18, 1.);
  }
`;
const fragment = `
  #extension GL_OES_standard_derivatives : enable
  precision highp float;
  varying vec3 N, T, P;
  varying float s;
  uniform float time;

  float band(float d, float w) {
    return exp(-d*d/(w*w));
  }
  void main(){
    vec3 n = normalize(N);
    float rings = s*158. + 6.*sin(time*.24);
    float f = fract(rings);
    float aa = smoothstep(.16,.63,fwidth(rings));
    float wave = sin(6.283185*f);
    float groove = smoothstep(.04,.35,f)*(1.-smoothstep(.63,1.,f));
    vec3 m = normalize(n+normalize(T)*wave*.56*(1.-aa));
    vec3 r = reflect(vec3(0.,0.,-1.),m);
    float grazing = pow(1.-abs(n.z),2.);
    float key = max(0.,dot(n,vec3(-.44,.74,.48)));
    float shade = .055+.23*key + .16*grazing;
    float spec = .85*band(r.y-.62+.24*r.x,.24)
               + .82*band(r.x+.72,.16)
               + .38*band(r.x-.87,.09)
               + .54*band(r.y+.68,.065);
    float ridge = mix(.12+.88*groove,.55,aa);
    float ao = smoothstep(-2.5,1.5,P.z)*.74+.26;
    float metal = (shade + spec*(.34+.72*key) + .32*grazing)*ridge*ao;
    vec3 silver = vec3(.026,.03,.033)+vec3(.96,.985,1.)*metal;

    // A coloured inlay and two narrow witness marks follow the same path.
    float phase = mod(rings,158.);
    float ink = step(39.,phase)-step(51.,phase)
              + step(53.,phase)-step(54.,phase)
              + step(55.,phase)-step(56.,phase)
              + step(118.,phase)-step(120.,phase);
    vec3 lime = vec3(.69,.96,.13)*(.34+.8*ridge+.14*key)*(.61+.39*ao)
              + vec3(.29,.28,.18)*spec*ridge;
    gl_FragColor = vec4(mix(silver,lime,ink),1.);
  }
`;

export function makeKnot(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl || !gl.getExtension("OES_standard_derivatives")) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const {data, indices} = mesh();
  const vertices = gl.createBuffer(), faces = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  ["point","normal","tangent","travel"].forEach((name, i) => {
    const attr = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, i === 3 ? 1 : 3, gl.FLOAT, false, 40, 12*i);
  });
  gl.enable(gl.DEPTH_TEST);
  const angles = gl.getUniformLocation(program, "angle");
  const entrance = gl.getUniformLocation(program, "intro");
  const clock = gl.getUniformLocation(program, "time");
  return {
    draw(time: number, x: number, y: number, intro: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(angles,
        x + .23 + .21 * Math.sin(time * .38) - intro * .58,
        y - .17 + .23 * Math.sin(time * .27) + intro * 1.12,
        .41 + time * .086 - intro * .52,
      );
      gl.uniform1f(entrance, intro);
      gl.uniform1f(clock, time);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(faces);
      gl.deleteProgram(program);
    },
  };
}
