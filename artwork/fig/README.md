# Fig Watercolor Study

This editable sketch interprets the supplied reference as a halved fig. It
rebuilds the fruit's pear-shaped silhouette, dark skin, pale pith, rose-red
seeded flesh, and short stem as editable geometry. The photograph is not loaded
or used as a canvas layer.

## Files and rendering

- `index.html` is the standalone preview and export page.
- `fig-geometry.js` contains the editable fruit silhouette, pith, pulp, seeds,
  and stem geometry.
- `sketch.js` contains the watercolor rendering code and the independent
  settings object.
- `../../public/images/fig.png` is the transparent export.

The sketch loads p5.js **2.4.0** and p5.brush **3.3.0** from version-pinned
jsDelivr URLs. p5.brush's p5 build requires p5.js 2.x and a WEBGL canvas.

Run the preview from the repository root with:

```sh
python3 -m http.server 4173
```

Then open `http://localhost:4173/artwork/fig/`. The preview's Repaint button
uses the current `SETTINGS` values; edit that object in `sketch.js` to adjust
the painting, then export again.

## Settings

- `detail` (0–100) controls the number of seed marks, pulp segments, and
  interior veins. The underlying fruit geometry and seed remain fixed.
- `transparency` (0–100) controls watercolor pigment opacity; higher values
  produce airier washes while retaining darker fruit and branch accents.
- `softness` (0–100) controls p5.brush wash bleed and feathering rather than
  applying a blur.
- `seed` is fixed for reproducible pigment texture. Canvas dimensions and
  background mode are also set in `SETTINGS`; set `background` to
  `"transparent"` or a CSS color.

The checkerboard in the preview is CSS around the canvas, not painted into the
canvas or exported image. Native canvas/p5 setup and PNG export are used only
for document setup, gentle white-paper alpha matting, and file output; all
depicted pigment and linework is drawn with p5.brush.
