import assert from "node:assert/strict";
import { Blob, File } from "node:buffer";
import test from "node:test";
import { compressImageToDataUrl } from "./imageCompression.js";

async function withBrowserMocks(blobSize, callback) {
  const originals = new Map(["File", "FileReader", "Image", "document"].map((key) => [key, globalThis[key]]));
  let drawnSize;
  globalThis.File = File;
  globalThis.FileReader = class {
    async readAsDataURL(blob) {
      this.result = `data:${blob.type};base64,${Buffer.from(await blob.arrayBuffer()).toString("base64")}`;
      queueMicrotask(() => this.onload?.());
    }
  };
  globalThis.Image = class {
    naturalWidth = 1200;
    naturalHeight = 900;

    set src(value) {
      this.source = value;
      queueMicrotask(() => this.onload?.());
    }
  };
  globalThis.document = {
    createElement() {
      return {
        getContext: () => ({ fillRect() {}, drawImage(_image, _x, _y, width, height) { drawnSize = { width, height }; } }),
        toBlob(callback, type) {
          callback(new Blob([new Uint8Array(blobSize)], { type }));
        },
      };
    },
  };

  try {
    await callback(() => drawnSize);
  } finally {
    for (const [key, value] of originals) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
}

test("compresses and resizes profile images to a Firestore-safe Base64 data URL", async () => {
  await withBrowserMocks(190_000, async (getDrawnSize) => {
    const file = new File([new Uint8Array([1, 2, 3])], "portrait.png", { type: "image/png" });
    const result = await compressImageToDataUrl(file);
    assert.match(result, /^data:image\/webp;base64,/);
    assert.ok(result.length <= 250 * 1024);
    assert.deepEqual(getDrawnSize(), { width: 600, height: 450 });
  });
});

test("rejects images that exceed the input safety limit", async () => {
  const file = new File([new Uint8Array(10 * 1024 * 1024)], "large.png", { type: "image/png" });
  await assert.rejects(compressImageToDataUrl(file), /smaller than 10 MB/);
});

test("shows a clear error when compression cannot reach the safe size", async () => {
  await withBrowserMocks(200_000, async () => {
    const file = new File([new Uint8Array([1])], "detailed.png", { type: "image/png" });
    await assert.rejects(compressImageToDataUrl(file), /below 250 KB/);
  });
});
