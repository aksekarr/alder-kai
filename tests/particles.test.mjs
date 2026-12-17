import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import vm from "node:vm";

test("Artwork releases its frame loop, resumes once and disposes GPU resources", async () => {
  const code = buildSync({
    entryPoints: ["src/art/particles.js"],
    bundle: true,
    write: false,
    format: "iife",
    globalName: "engine",
    loader: { ".bin": "dataurl" },
  }).outputFiles[0].text;
  let serial = 0,
    lookups = 0,
    shaders = 0,
    buffers = 0,
    programs = 0;
  const pending = new Map();
  const doc = new EventTarget();
  const fields = [];
  const gl = new Proxy(
    {
      getShaderParameter: () => true,
      getProgramParameter: () => true,
      createBuffer: () => ({}),
      bufferData: (_, data) => fields.push(data),
      createProgram: () => ({}),
      getUniformLocation: () => ++lookups,
      deleteShader: () => shaders++,
      deleteBuffer: () => buffers++,
      deleteProgram: () => programs++,
    },
    { get: (obj, key) => obj[key] ?? (() => {}) },
  );
  const ready = Promise.withResolvers();
  const sandbox = {
    document: doc,
    fetch,
    Response,
    DecompressionStream,
    devicePixelRatio: 1,
    console: { warn: ready.reject },
    ImageData: class {
      constructor(w, h) {
        this.data = new Uint8ClampedArray(w * h * 4);
      }
    },
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    requestAnimationFrame(fn) {
      pending.set(++serial, fn);
      ready.resolve();
      return serial;
    },
    cancelAnimationFrame(id) {
      pending.delete(id);
    },
  };
  vm.runInNewContext(code, sandbox);
  const sky = { clientWidth: 360, clientHeight: 320, getContext: () => gl };
  const art = sandbox.engine.mountArt(
    sky,
    { getContext: () => ({ putImageData() {} }) },
    1,
    false,
    0,
    () => {},
  );
  await ready.promise;
  function tick(now) {
    const [[id, run]] = pending;
    pending.delete(id);
    run(now);
  }
  tick(45);
  tick(90);
  assert.equal(lookups, 10);
  art.select(2);
  art.update(true, 0);
  assert.equal(pending.size, 0);
  art.update(false, 0);
  art.update(false, 0);
  assert.equal(pending.size, 1);
  doc.hidden = true;
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(pending.size, 0);
  doc.hidden = false;
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(pending.size, 1);
  art.update(true, 0);
  for (const theme of [0, 1, 2]) art.select(theme);
  assert.ok(fields.length >= 3);
  for (const data of fields) {
    assert.ok(data.length > 10000 * 7);
    for (let i = 0; i < data.length; i += 7) {
      const x = data[i] * 512 + 256,
        y = data[i + 1] * 512 + 250;
      assert.ok(x >= 3 && x < 509 && y >= 3 && y < 497);
    }
  }
  art.dispose();
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(pending.size, 0);
  assert.deepEqual([shaders, buffers, programs], [2, 1, 1]);
});
