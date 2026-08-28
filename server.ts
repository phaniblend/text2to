import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { getAudioDurationInSeconds } from "get-audio-duration";
import { generateVideoPlan } from "./src/generatePlan";
import { processSceneAudio } from "./src/synthesizeAudio";
import { SceneData } from "./src/schema";

const app = express();
const PORT = 4000;
const publicDir = path.resolve("./public");

app.use(cors());
app.use(express.json());
app.use(express.static(publicDir));

// Explicit route to serve the Studio UI
app.get("/", (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, publicDir),
    filename: (_req, file, cb) => cb(null, `custom_${Date.now()}_${file.originalname}`),
  }),
});

// 1. Generate plan via Ollama
app.post("/api/generate-plan", async (req, res) => {
  try {
    const { topic, model = "llama3.2" } = req.body;
    const plan = await generateVideoPlan(topic, model);
    res.json({ success: true, plan });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. Upload external custom audio per scene
app.post("/api/upload-audio", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No audio file uploaded." });
    }
    const durationSec = await getAudioDurationInSeconds(req.file.path);
    const durationInFrames = Math.ceil((durationSec + 0.5) * 30);
    res.json({
      success: true,
      audioPath: req.file.filename,
      durationSec,
      durationInFrames,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Sync & synthesize TTS audio for all scenes
app.post("/api/sync-audio", async (req, res) => {
  try {
    const { scenes, fps = 30 }: { scenes: SceneData[]; fps: number } = req.body;
    const processedScenes = await processSceneAudio(scenes, publicDir, fps);
    res.json({ success: true, scenes: processedScenes });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Render Video with custom output location
app.post("/api/render", async (req, res) => {
  try {
    const { scenes, outputPath }: { scenes: SceneData[]; outputPath?: string } = req.body;
    
    // Ensure verified audio exists for all scenes
    const verifiedScenes = await processSceneAudio(scenes, publicDir, 30);
    const totalFrames = verifiedScenes.reduce((acc, s) => acc + (s.durationInFrames || 90), 0);

    const bundleLocation = await bundle({
      entryPoint: path.resolve("./src/index.ts"),
    });

    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: "MainTutorial",
      inputProps: { scenes: verifiedScenes },
    });

    const targetDir = outputPath ? path.resolve(outputPath) : path.resolve("./output");
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const outputLocation = path.join(targetDir, `shopping_cart_${Date.now()}.mp4`);

    await renderMedia({
      composition: { ...composition, durationInFrames: totalFrames },
      serveUrl: bundleLocation,
      codec: "h264",
      outputLocation,
      inputProps: { scenes: verifiedScenes },
      publicDir, // <-- REQUIRED: Gives Remotion access to the audio files in /public
    });

    res.json({
      success: true,
      outputLocation,
      totalFrames,
      durationSec: (totalFrames / 30).toFixed(1),
    });
  } catch (error: any) {
    console.error("Render error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Video Studio UI active at: http://localhost:${PORT}`);
});