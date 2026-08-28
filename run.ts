import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
import { generateVideoPlan } from "./src/generatePlan";
import { processSceneAudio } from "./src/synthesizeAudio";

async function main() {
  // Read topic from command line arguments or default to integration
  const topic = process.argv.slice(2).join(" ") || "Explain integration to a 10th grader using animation";

  console.log(`\n==================================================`);
  console.log(`[1/4] Generating plan for: "${topic}" via Local LLM...`);
  console.log(`==================================================`);

  const rawPlan = await generateVideoPlan(topic, "llama3.2");
  console.log(`✓ Plan generated with ${rawPlan.scenes.length} scenes:`);
  rawPlan.scenes.forEach((s) => console.log(`  - [Scene ${s.id}] (${s.type}) ${s.title}`));

  console.log(`\n[2/4] Synthesizing voiceover audio files with Edge-TTS...`);
  const publicDir = path.resolve("./public");
  const processedScenes = await processSceneAudio(rawPlan.scenes, publicDir, rawPlan.fps || 30);
  console.log(`✓ Audio files generated in /public.`);

  const totalFrames = processedScenes.reduce((acc, s) => acc + (s.durationInFrames || 90), 0);
  console.log(`Total video duration: ${(totalFrames / 30).toFixed(1)}s (${totalFrames} frames)`);

  console.log(`\n[3/4] Bundling Remotion video template...`);
  const bundleLocation = await bundle({
    entryPoint: path.resolve("./src/index.ts"),
  });
  console.log(`✓ Bundle ready.`);

  console.log(`\n[4/4] Rendering 1080p MP4 video...`);
  const composition = await selectComposition({
    serveUrl: bundleLocation,
    id: "MainTutorial",
    inputProps: { scenes: processedScenes },
  });

  const sanitizedFileName = topic.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40);
  const outputLocation = path.resolve(`./output/${sanitizedFileName}_${Date.now()}.mp4`);

  await renderMedia({
    composition: {
      ...composition,
      durationInFrames: totalFrames,
    },
    serveUrl: bundleLocation,
    codec: "h264",
    outputLocation,
    inputProps: { scenes: processedScenes },
  });

  console.log(`\n🎉 Tutorial rendered successfully!`);
  console.log(`Output: ${outputLocation}\n`);
}

main().catch((err) => {
  console.error("\n❌ Error during execution:", err);
  process.exit(1);
});