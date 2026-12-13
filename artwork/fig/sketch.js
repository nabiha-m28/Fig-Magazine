// The photo informs the cut-fig silhouette and palette; all fruit geometry is
// rebuilt here and in fig-geometry.js rather than used as a canvas layer.
const SETTINGS = {
  detail: 65,
  transparency: 75,
  softness: 60,
  seed: 81204,
  canvasWidth: 1000,
  canvasHeight: 1375,
  background: "transparent",
};

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const FIG_COLORS = ["#b94c4c", "#cf655a", "#a83b43", "#df8873"];
let sketch;
let rendered = false;

function setupFig(p) {
  p.createCanvas(SETTINGS.canvasWidth, SETTINGS.canvasHeight, p.WEBGL);
  p.canvas.classList.add("p5-source");
  p.pixelDensity(1);
  p.noLoop();
  paintFig(p).catch(reportRenderError);
}

function paintFig(p) {
  rendered = false;
  document.querySelector("#export").disabled = true;
  document.querySelector("#repaint").disabled = true;
  p.clear();
  p.randomSeed(SETTINGS.seed);
  p.noiseSeed(SETTINGS.seed);

  const scale = Math.min(
    p.width / FIG_GEOMETRY.width,
    p.height / FIG_GEOMETRY.height,
  );
  p.push();
  p.scale(scale);
  p.translate(-FIG_GEOMETRY.width / 2, -FIG_GEOMETRY.height / 2);

  paintSkin(p);
  paintPith(p);
  paintPulp(p);
  paintStem(p);

  p.pop();
  return updateTransparentPreview(p);
}

function paintSkin(p) {
  const outline = offsetPath(FIG_GEOMETRY.outerSkin);
  wash(p, outline, "#49303a", 148, 0.35);

  brush.noFill();
  brush.set("HB", colorWithAlpha(p, "#805966", opacityFor(42)), 2.2);
  brush.spline([...outline, outline[0]], 0.28);
  brush.set("HB", colorWithAlpha(p, "#76505a", opacityFor(56)), 1.8);
  brush.spline(offsetPath(FIG_GEOMETRY.outerSkin.slice(3, 21)), 0.38);
}

function paintPith(p) {
  const pith = ellipseContour(FIG_GEOMETRY.pith, 80);
  wash(p, pith, "#f0e5c4", 169, 0.48);

  const innerPith = ellipseContour({
    ...FIG_GEOMETRY.pith,
    radiusX: FIG_GEOMETRY.pith.radiusX * 0.93,
    radiusY: FIG_GEOMETRY.pith.radiusY * 0.94,
    wobble: FIG_GEOMETRY.pith.wobble * 0.65,
  }, 72);
  wash(p, innerPith, "#e5ddb5", 54, 0.25);

  const shoulderWash = ellipseContour({
    center: [407, 386],
    radiusX: 132,
    radiusY: 72,
    wobble: 0.08,
    phase: 2.4,
  }, 48);
  wash(p, shoulderWash, "#c8cb93", 68, 0.35);

  brush.noFill();
  brush.set("2H", colorWithAlpha(p, "#fff5d8", opacityFor(54)), 1.8);
  brush.spline(arcPoints([405, 558], 235, 250, -2.35, -0.75, 12), 0.3);
  brush.set("HB", colorWithAlpha(p, "#bbaa87", opacityFor(35)), 1.2);
  brush.spline(arcPoints([405, 558], 244, 251, 0.72, 2.4, 12), 0.42);
}

function paintPulp(p) {
  const pulp = ellipseContour(FIG_GEOMETRY.pulp, 84);
  wash(p, pulp, "#a63d43", 157, 0.5);

  const pulpWash = ellipseContour({
    ...FIG_GEOMETRY.pulp,
    center: [FIG_GEOMETRY.pulp.center[0] - 3, FIG_GEOMETRY.pulp.center[1] - 3],
    radiusX: FIG_GEOMETRY.pulp.radiusX * 0.94,
    radiusY: FIG_GEOMETRY.pulp.radiusY * 0.94,
    wobble: FIG_GEOMETRY.pulp.wobble * 0.8,
  }, 80);
  wash(p, pulpWash, "#d36a5d", 125, 0.45);

  const detail = SETTINGS.detail / 100;
  const segmentCount = 8 + Math.round(detail * 8);
  for (let segment = 0; segment < segmentCount; segment += 1) {
    const start = (segment / segmentCount) * Math.PI * 2;
    const end = ((segment + 0.82) / segmentCount) * Math.PI * 2;
    const path = pulpSegment(start, end);
    wash(p, path, FIG_COLORS[segment % FIG_COLORS.length], 36 + (segment % 3) * 7, 0.2);
  }

  paintPulpVeins(p);
  paintSeeds(p);

  const cavity = ellipseContour({
    center: FIG_GEOMETRY.cavity.center,
    radiusX: FIG_GEOMETRY.cavity.radiusX,
    radiusY: FIG_GEOMETRY.cavity.radiusY,
    wobble: 0.16,
    phase: 1.8,
  }, 42);
  wash(p, cavity, "#55272e", 168, 0.5);

  brush.noFill();
  brush.set("HB", colorWithAlpha(p, "#edaa8b", opacityFor(68)), 1.8);
  brush.spline(arcPoints(FIG_GEOMETRY.cavity.center, 58, 48, 0.25, 2.8, 14), 0.55);
}

function paintPulpVeins(p) {
  const center = FIG_GEOMETRY.cavity.center;
  const count = 8 + Math.round((SETTINGS.detail / 100) * (FIG_GEOMETRY.veinCount - 8));
  brush.noFill();

  for (let vein = 0; vein < count; vein += 1) {
    const angle = (vein / count) * Math.PI * 2 + 0.12;
    const curve = [];
    for (let step = 0; step <= 5; step += 1) {
      const t = 0.24 + (step / 5) * 0.69;
      const bend = 0.14 * Math.sin(t * Math.PI * 1.2 + vein * 0.7);
      const radius = t + 0.025 * Math.sin(vein * 2.1 + step);
      curve.push([
        center[0] + Math.cos(angle + bend) * FIG_GEOMETRY.pulp.radiusX * radius,
        center[1] + Math.sin(angle + bend) * FIG_GEOMETRY.pulp.radiusY * radius + FIG_GEOMETRY.offsetY,
        0.15 + 0.55 * Math.sin((step / 5) * Math.PI),
      ]);
    }

    const color = vein % 3 === 0 ? "#f5b194" : "#ef927d";
    brush.set("2H", colorWithAlpha(p, color, opacityFor(43)), 1.1 + (vein % 2) * 0.45);
    brush.spline(curve, 0.52);
  }
}

function paintSeeds(p) {
  const maxSeeds = FIG_GEOMETRY.seedCount;
  const count = Math.round(14 + (maxSeeds - 14) * (SETTINGS.detail / 100));
  const center = FIG_GEOMETRY.pulp.center;

  for (let index = 0; index < count; index += 1) {
    const radial = 0.18 + Math.sqrt((index + 0.5) / count) * 0.72;
    const angle = index * GOLDEN_ANGLE + 0.17 * Math.sin(index * 1.91 + SETTINGS.seed);
    const x = center[0] + Math.cos(angle) * FIG_GEOMETRY.pulp.radiusX * radial;
    const y = center[1] + Math.sin(angle) * FIG_GEOMETRY.pulp.radiusY * radial;
    const length = 6 + (index % 4) * 1.5;
    const width = 3.2 + (index % 3) * 0.8;
    const seed = ovalPoints(
      [x, y + FIG_GEOMETRY.offsetY],
      width,
      length,
      angle + Math.PI / 2,
      9,
      0.1,
    );
    const color = index % 4 === 0 ? "#f5d17c" : "#f0bb62";
    wash(p, seed, color, 158 + (index % 3) * 8, 0.12);
  }
}

function paintStem(p) {
  const stem = offsetPath(FIG_GEOMETRY.stem);
  wash(p, stem, "#667149", 112, 0.32);

  const cut = offsetPath(FIG_GEOMETRY.stemCut);
  wash(p, cut, "#e6c891", 136, 0.25);

  brush.noFill();
  brush.set("HB", colorWithAlpha(p, "#604236", opacityFor(78)), 1.5);
  brush.spline([
    [392, 217 + FIG_GEOMETRY.offsetY, 0.3],
    [390, 195 + FIG_GEOMETRY.offsetY, 0.6],
    [397, 174 + FIG_GEOMETRY.offsetY, 0.35],
  ], 0.42);
  brush.set("2H", colorWithAlpha(p, "#fff0ce", opacityFor(65)), 1.1);
  brush.line(
    405,
    232 + FIG_GEOMETRY.offsetY,
    412,
    270 + FIG_GEOMETRY.offsetY,
  );
}

function wash(p, points, color, pigment, bleedScale) {
  const softness = SETTINGS.softness / 100;
  const detail = SETTINGS.detail / 100;
  brush.fillBleed(0.06 + softness * 0.16 * bleedScale, "out", null, 0.18 + softness * 0.55);
  brush.fillTexture(0.3 + detail * 0.36, 0.04 + (1 - softness) * 0.09, true, 0.18);
  brush.fill(color, opacityFor(pigment));
  brush.noStroke();
  brush.polygon(points);
  brush.noFill();
}

function ellipseContour(shape, pointCount) {
  const points = [];
  for (let index = 0; index < pointCount; index += 1) {
    const angle = (index / pointCount) * Math.PI * 2;
    const wave =
      Math.sin(angle * 3 + shape.phase) * 0.52 +
      Math.sin(angle * 7 - shape.phase * 0.8) * 0.3 +
      Math.sin(angle * 11 + shape.phase * 1.7) * 0.18;
    const radius = 1 + shape.wobble * wave;
    points.push([
      shape.center[0] + Math.cos(angle) * shape.radiusX * radius,
      shape.center[1] + Math.sin(angle) * shape.radiusY * radius + FIG_GEOMETRY.offsetY,
    ]);
  }
  return points;
}

function pulpSegment(start, end) {
  const center = FIG_GEOMETRY.cavity.center;
  const points = [[center[0], center[1] + FIG_GEOMETRY.offsetY]];
  const steps = 8;
  for (let step = 0; step <= steps; step += 1) {
    const angle = start + ((end - start) * step) / steps;
    const ripple = 1 + 0.035 * Math.sin(angle * 7 + SETTINGS.seed);
    points.push([
      FIG_GEOMETRY.pulp.center[0] + Math.cos(angle) * FIG_GEOMETRY.pulp.radiusX * ripple,
      FIG_GEOMETRY.pulp.center[1] + Math.sin(angle) * FIG_GEOMETRY.pulp.radiusY * ripple + FIG_GEOMETRY.offsetY,
    ]);
  }
  return points;
}

function arcPoints(center, radiusX, radiusY, start, end, steps) {
  const points = [];
  for (let step = 0; step <= steps; step += 1) {
    const angle = start + ((end - start) * step) / steps;
    points.push([
      center[0] + Math.cos(angle) * radiusX,
      center[1] + Math.sin(angle) * radiusY + FIG_GEOMETRY.offsetY,
      0.12 + Math.sin((step / steps) * Math.PI) * 0.46,
    ]);
  }
  return points;
}

function ovalPoints(center, radiusX, radiusY, angle, count, wobble) {
  const points = [];
  for (let index = 0; index < count; index += 1) {
    const theta = (index / count) * Math.PI * 2;
    const irregularity = 1 + wobble * Math.sin(theta * 3 + angle);
    const x = Math.cos(theta) * radiusX * irregularity;
    const y = Math.sin(theta) * radiusY * irregularity;
    points.push([
      center[0] + x * Math.cos(angle) - y * Math.sin(angle),
      center[1] + x * Math.sin(angle) + y * Math.cos(angle),
    ]);
  }
  return points;
}

function offsetPath(path) {
  return path.map(([x, y]) => [x, y + FIG_GEOMETRY.offsetY]);
}

function opacityFor(concentratedOpacity) {
  return Math.min(
    220,
    Math.round(36 + (100 - SETTINGS.transparency) * 0.9 + concentratedOpacity * 0.55),
  );
}

function colorWithAlpha(p, hex, alpha) {
  const color = p.color(hex);
  color.setAlpha(alpha);
  return color;
}

async function updateTransparentPreview(p) {
  let output = document.querySelector("#fig-output");
  if (!output) {
    output = document.createElement("canvas");
    output.id = "fig-output";
    output.setAttribute("aria-label", "Transparent watercolor painting of a halved fig");
    document.querySelector("#sketch").appendChild(output);
  }

  output.width = p.width;
  output.height = p.height;
  const context = output.getContext("2d", { willReadFrequently: true });
  const painting = await createImageBitmap(p.canvas);
  context.clearRect(0, 0, output.width, output.height);
  context.drawImage(painting, 0, 0);
  painting.close();

  if (SETTINGS.background === "transparent") {
    const image = context.getImageData(0, 0, output.width, output.height);
    for (let index = 0; index < image.data.length; index += 4) {
      const red = image.data[index];
      const green = image.data[index + 1];
      const blue = image.data[index + 2];
      const lightest = Math.max(red, green, blue);
      const darkest = Math.min(red, green, blue);
      const chroma = lightest - darkest;

      if (darkest > 213 && chroma < 30) {
        const paperOpacity = Math.round((255 - darkest) * (1 - chroma / 75));
        image.data[index + 3] = Math.min(image.data[index + 3], paperOpacity);
      }
    }
    context.putImageData(image, 0, 0);
  } else {
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = SETTINGS.background;
    context.fillRect(0, 0, output.width, output.height);
    context.globalCompositeOperation = "source-over";
  }

  rendered = true;
  document.querySelector("#render-status").textContent =
    "Rendered · transparent background · seed " + SETTINGS.seed;
  document.querySelector("#export").disabled = false;
  document.querySelector("#repaint").disabled = false;
}

function reportRenderError(error) {
  document.querySelector("#render-status").textContent =
    "Rendering failed: " + error.message;
  console.error("Fig watercolor render failed", error);
}

function repaint() {
  if (sketch && rendered) paintFig(sketch).catch(reportRenderError);
}

function exportPainting() {
  const output = document.querySelector("#fig-output");
  if (!output || !rendered) return;

  output.toBlob((blob) => {
    if (!blob) {
      reportRenderError(new Error("The browser could not create the PNG export."));
      return;
    }
    const link = document.createElement("a");
    link.download = "fig.png";
    link.href = URL.createObjectURL(blob);
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }, "image/png");
}

window.renderFig = repaint;

window.addEventListener("load", () => {
  sketch = new p5((p) => {
    brush.instance(p);
    p.setup = () => setupFig(p);
  }, "sketch");

  document.querySelector("#repaint").addEventListener("click", repaint);
  document.querySelector("#export").addEventListener("click", exportPainting);
});
