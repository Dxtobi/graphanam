const path = require('path');
const { bundle } = require('@remotion/bundler');
const { renderMedia, selectComposition } = require('@remotion/renderer');

async function main() {
  const config = {
    title: "Test",
    fps: 30,
    resolution: "1080p",
    theme: "dark_minimal",
    scenes: [{
      id: "scene_1",
      title: "Test Scene",
      description: "A test",
      duration: 2,
      transition: "fade",
      background: { type: "solid", value: "#050505" },
      elements: [{ type: "heading", text: "Hello World 🚀", level: "h1", alignment: "center" }]
    }]
  };

  console.log("Bundling...");
  const serveUrl = await bundle({
    entryPoint: path.join(process.cwd(), "src/remotion/index.ts"),
  });
  console.log("Bundle ready:", serveUrl);

  console.log("Selecting composition...");
  const composition = await selectComposition({
    serveUrl,
    id: "TechanimVideo",
    inputProps: { config },
  });
  console.log("Composition:", composition.id, composition.durationInFrames, "frames");

  const outputPath = path.join(process.cwd(), "render-output/test_render.mp4");
  console.log("Rendering to:", outputPath);

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation: outputPath,
    inputProps: { config },
    onProgress: ({ progress }) => {
      console.log("  Progress:", Math.round(progress * 100) + "%");
    },
  });

  console.log("✅ Render complete!");
}
main().catch(e => { console.error("❌", e.message); process.exit(1); });
