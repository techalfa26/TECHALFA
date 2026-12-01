const MAX_SOURCE_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_DATA_URL_LENGTH = 250 * 1024;
const MAX_IMAGE_DIMENSION = 600;
const compressionQualities = [0.84, 0.74, 0.64, 0.54, 0.44, 0.34];

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The selected image could not be read."));
    };
    reader.onerror = () => reject(new Error("The selected image could not be read."));
    reader.readAsDataURL(file);
  });
}

function imageBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("The selected image could not be compressed."));
    }, type, quality);
  });
}

function blobDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The compressed image could not be read."));
    };
    reader.onerror = () => reject(new Error("The compressed image could not be read."));
    reader.readAsDataURL(blob);
  });
}

export async function compressImageToDataUrl(file) {
  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    throw new Error("Choose a valid image file.");
  }
  if (file.size >= MAX_SOURCE_IMAGE_SIZE) {
    throw new Error("Images must be smaller than 10 MB before compression.");
  }

  const sourceDataUrl = await readFileAsDataUrl(file);
  const image = new Image();
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error("The selected image could not be decoded."));
    image.src = sourceDataUrl;
  });

  const scale = Math.min(1, MAX_IMAGE_DIMENSION / image.naturalWidth, MAX_IMAGE_DIMENSION / image.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image compression is unavailable in this browser.");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  for (const type of ["image/webp", "image/jpeg"]) {
    for (const quality of compressionQualities) {
      const blob = await imageBlob(canvas, type, quality);
      const dataUrlLength = `data:${blob.type};base64,`.length + 4 * Math.ceil(blob.size / 3);
      if (dataUrlLength <= MAX_DATA_URL_LENGTH) {
        const dataUrl = await blobDataUrl(blob);
        if (dataUrl.length <= MAX_DATA_URL_LENGTH) return dataUrl;
      }
    }
  }

  throw new Error("This image could not be compressed below 250 KB. Choose a smaller image.");
}
