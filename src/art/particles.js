import artwork from "./samples.bin?url";
// Three 512 × 500 particle colour fields and one 90 × 90 portrait, packed as RGB triples.
async function readSamples() {
  const response = await fetch(artwork);
  if (!response.ok) throw Error("Cannot load sculpture samples");
  const bytes = new Uint8Array(
    await new Response(
      response.body.pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer(),
  );
  if (bytes.length !== 3 * (3 * 512 * 500 + 90 * 90))
    throw Error("Invalid sculpture samples");
  let offset = 0;
  function field(w, h) {
    const frame = new ImageData(w, h);
    for (let i = 0; i < frame.data.length; i += 4) {
      frame.data[i] = bytes[offset++];
      frame.data[i + 1] = bytes[offset++];
      frame.data[i + 2] = bytes[offset++];
      // Fade the source boundary before it can rotate or bend into view.
      // The portrait is a separate, unmasked field.
      let opacity = 1;
      if (w === 512) {
        const x = (i / 4) % w,
          y = Math.floor(i / 4 / w);
        const edge = Math.min(x, w - 1 - x, y, h - 1 - y);
        const u = Math.min(1, Math.max(0, (edge - 2) / 14));
        opacity = u * u * (3 - 2 * u);
      }
      frame.data[i + 3] = 255 * opacity;
    }
    return frame;
  }
  return {
    tiles: Array.from({ length: 3 }, () => field(512, 500)),
    face: field(90, 90),
  };
}
export function mountArt(sky, portrait, theme, paused, page, onTheme) {
  let disposed = false;
  let frameId = null;
  let buffer;
  const locations = {};
  const gl = sky.getContext("webgl", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
  });
  let program,
    count = 0,
    clock = 0,
    turn = 0,
    target = 0,
    down = null,
    last = 0,
    source,
    ratio,
    side,
    center,
    active = false;
  let transitionStart = -1,
    pending = -1,
    veil = 0,
    velocity = 0,
    rippleStart = -1,
    hitX = 0,
    hitY = 0;
  function shader(type, code) {
    const s = gl.createShader(type);
    try {
      gl.shaderSource(s, code);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
    } finally {
      gl.deleteShader(s);
    }
  }
  function setup() {
    program = gl.createProgram();
    shader(
      gl.VERTEX_SHADER,
      `precision highp float;
 attribute vec3 pos,tint;
 attribute float seed;
 uniform vec2 size;
 uniform float time,k,angle,scale,cy,veil,age,hx,hy;
 varying vec3 light;
 void main(){
 vec3 p=pos;float t=time;float r=seed;
 float v=p.y+.5;
 float a=angle+.11*sin(.49*t);
 if(k<.5){
 float wave=sin(2.1*t-3.*v);
 p.x+=(.13+p.x)*.075*wave+.053*v*v*sin(4.*v-1.8*t);
 p.y+=.023*sin(2.1*t)+.017*v*sin(2.*t+5.*p.x);
 p.z+=.06*v*sin(t+6.*v);
 }else if(k<1.5){
 float b=t*.17;
 p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy;
 a+=.32*sin(.6*t);
 }else{
 float b=.08*sin(1.34*t);
 p.x*=1.+b;
 p.y+=(.28-p.y)*b-.022*sin(1.34*t);
 p.z*=1.+b;
 }
 p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
 p.xy+=.0028*vec2(sin(t+r*162.),cos(1.2*t+r*77.));
 vec2 delta=p.xy-vec2(hx,hy);
 float distanceToHit=length(delta);
 float kick=.17*exp(-3.6*age)*sin(8.*age)*exp(-12.*distanceToHit*distanceToHit);
 p.xy+=kick*delta/max(.01,distanceToHit);
 float swirl=veil*(1.+r*4.);
 p.xy=mat2(cos(swirl),sin(swirl),-sin(swirl),cos(swirl))*p.xy*(1.-.55*veil);
 p.xy+=veil*.19*vec2(sin(r*97.),cos(r*79.));
 vec2 pixel=vec2(size.x*.5,cy)+p.xy*scale*(1.+.21*p.z);
 gl_Position=vec4(pixel/size*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 float shine=.87+.13*sin(3.*t+123.*r);
 float point=max(1.25,scale/512.*(1.85+1.4*r));
 gl_PointSize=point;
 light=(1.-veil)*tint*shine*pow(scale/512./point,2.)*3.85;
 }`,
    );
    shader(
      gl.FRAGMENT_SHADER,
      `precision mediump float;varying vec3 light;
 void main(){vec2 d=gl_PointCoord-.5;float f=max(0.,1.-4.*dot(d,d));gl_FragColor=vec4(light*f*f,f);}`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const name of [
      "size",
      "time",
      "k",
      "angle",
      "scale",
      "cy",
      "veil",
      "age",
      "hx",
      "hy",
    ])
      locations[name] = gl.getUniformLocation(program, name);
    for (let [n, len, off] of [
      ["pos", 3, 0],
      ["tint", 3, 12],
      ["seed", 1, 24],
    ]) {
      let loc = gl.getAttribLocation(program, n);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, len, gl.FLOAT, false, 28, off);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    active = true;
  }
  function uniform(n, v) {
    gl.uniform1f(locations[n], v);
  }
  function populate() {
    if (!source) return;
    if (!active) {
      fallback();
      return;
    }
    let seed = 4831 + theme;
    const random = () =>
      (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    let pix = source[theme].data,
      data = [];
    for (let i = 0; i < pix.length; i += 4) {
      let x = (((i / 4) % 512) - 256) / 512,
        y = (Math.floor(i / 2048) - 250) / 512;
      let c = [pix[i] - 5, pix[i + 1] - 7, pix[i + 2] - 18].map((v) =>
        Math.max(0, v / 240),
      );
      let m = Math.max(...c);
      if (m < 0.062 || random() > Math.min(1, 0.15 + 1.8 * m)) continue;
      let z = (random() - 0.5) * 0.085;
      if (theme === 0) {
        // Blend the bell into the tentacles so perspective can't open a seam.
        const bell =
          0.6 *
          Math.sqrt(Math.max(0, 0.054 - (x + 0.16) ** 2 - (y + 0.23) ** 2));
        const strands = 0.08 * Math.sin(y * 8 + x * 6);
        const u = Math.max(0, Math.min(1, (y + 0.2) / 0.12));
        z += bell + (strands - bell) * u * u * (3 - 2 * u);
      }
      if (theme === 1)
        z += 0.17 * Math.sin(Math.atan2(y, x) * 2 + 8 * Math.hypot(x, y));
      if (theme === 2) z += 0.12 * Math.sin(x * 16 + y * 5);
      let power = 1.45 / Math.min(1, 0.15 + 1.8 * m);
      // Consume the same random sequence so every interior particle keeps its motion.
      const phase = random();
      const opacity = pix[i + 3] / 255;
      if (opacity)
        data.push(x, y, z, ...c.map((v) => v * power * opacity), phase);
    }
    count = data.length / 7;
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    paint();
  }
  function fallback() {
    let tile = document.createElement("canvas");
    tile.width = 512;
    tile.height = 500;
    tile.getContext("2d").putImageData(source[theme], 0, 0);
    sky.style.background =
      "url(" +
      tile.toDataURL() +
      ") center " +
      (center - (side * 250) / 512) / ratio +
      "px / " +
      side / ratio +
      "px auto no-repeat";
  }
  function resize() {
    ratio = Math.min(devicePixelRatio, 2);
    sky.width = Math.round(sky.clientWidth * ratio);
    sky.height = Math.round(sky.clientHeight * ratio);
    let h = sky.height - (page ? 0 : 46 * ratio);
    side = Math.min(sky.width * 0.98, h * 1.04);
    center = h / 2;
    if (active) {
      gl.viewport(0, 0, sky.width, sky.height);
      paint();
    } else if (source) fallback();
  }
  function paint() {
    if (!active || !count) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(locations.size, sky.width, sky.height);
    uniform("veil", veil);
    uniform("age", rippleStart < 0 ? 10 : clock - rippleStart);
    uniform("hx", hitX);
    uniform("hy", hitY);
    uniform("scale", side);
    uniform("cy", center);
    uniform("k", theme);
    uniform("angle", turn);
    uniform("time", clock);
    gl.drawArrays(gl.POINTS, 0, count);
  }
  function select(i) {
    if (i === theme && pending === -1) return;
    if (!active || paused) {
      swap(i);
      return;
    }
    pending = i;
    transitionStart = clock;
  }
  function swap(i) {
    theme = i;
    turn = target = 0;
    velocity = 0;
    rippleStart = -1;
    onTheme(i);
    populate();
    resize();
  }
  function syncMotion() {
    if (disposed || !active) return;
    if (paused || document.hidden) {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
    } else if (frameId === null) {
      frameId = requestAnimationFrame(loop);
    }
    if (paused && transitionStart >= 0) {
      transitionStart = -1;
      veil = 0;
      if (pending >= 0) {
        const next = pending;
        pending = -1;
        swap(next);
      }
      paint();
    }
  }
  function loop(now) {
    frameId = null;
    if (disposed || paused || document.hidden) return;
    if (now - last > 31) {
      clock += Math.min(0.07, (now - last) / 1000);
      last = now;
      if (transitionStart >= 0) {
        const f = Math.min(1, (clock - transitionStart) / 1.2);
        veil = Math.sin(f * Math.PI) ** 2;
        if (f >= 0.5 && pending !== -1) {
          const next = pending;
          pending = -1;
          swap(next);
        }
        if (f >= 1) {
          transitionStart = -1;
          veil = 0;
        }
      }
      velocity = (velocity + (target - turn) * 0.115) * 0.69;
      turn += velocity;
      paint();
    }
    syncMotion();
  }
  sky.onpointerdown = (e) => {
    down = e.clientX;
    if (!paused && side) {
      hitX = (e.offsetX * ratio - sky.width / 2) / side;
      hitY = (e.offsetY * ratio - center) / side;
      rippleStart = clock;
    }
    sky.setPointerCapture(e.pointerId);
  };
  sky.onpointermove = (e) => {
    if (down !== null) {
      target = Math.max(-0.85, Math.min(0.85, (e.clientX - down) * 0.008));
      if (paused) {
        turn = target;
        paint();
      }
    }
  };
  sky.onpointerup = sky.onpointercancel = () => {
    down = null;
    target = 0;
    if (paused) {
      turn = 0;
      paint();
    }
  };
  function ready({ tiles, face }) {
    if (disposed) return;
    source = tiles;
    portrait.getContext("2d").putImageData(face, 0, 0);
    try {
      if (gl) setup();
    } catch (e) {
      console.warn(e);
    }
    resize();
    populate();
    syncMotion();
  }
  document.addEventListener("visibilitychange", syncMotion);
  const observer = new ResizeObserver(resize);
  observer.observe(sky);
  readSamples()
    .then(ready)
    .catch((err) => console.warn("Artwork unavailable", err));
  return {
    select,
    update(nextPause, nextPage) {
      paused = nextPause;
      page = nextPage;
      syncMotion();
      resize();
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncMotion);
      if (frameId !== null) cancelAnimationFrame(frameId);
      sky.onpointerdown =
        sky.onpointermove =
        sky.onpointerup =
        sky.onpointercancel =
          null;
      if (buffer) gl.deleteBuffer(buffer);
      if (program) {
        gl.useProgram(null);
        gl.deleteProgram(program);
      }
    },
  };
}
