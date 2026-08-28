import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs";
import { getAudioDurationInSeconds } from "get-audio-duration";
import { SceneData } from "./schema";

const execAsync = promisify(exec);

export async function synthesizeSpeech(
  text: string,
  outputDir: string,
  sceneId: number,
  voice: string = "en-US-GuyNeural"
): Promise<{ fileName: string; durationSec: number }> {
  const sanitizedText = text.replace(/["\\`$]/g, "").replace(/\s+/g, " ").trim();
  const baseName = `scene_${sceneId}_${Date.now()}`;

  // 1. Attempt Edge-TTS (.mp3)
  const mp3Path = path.join(outputDir, `${baseName}.mp3`);
  try {
    const command = `edge-tts --voice "${voice}" --text "${sanitizedText}" --write-media "${mp3Path}"`;
    await execAsync(command);
    if (fs.existsSync(mp3Path) && fs.statSync(mp3Path).size > 100) {
      const durationSec = await getAudioDurationInSeconds(mp3Path);
      return { fileName: `${baseName}.mp3`, durationSec };
    }
  } catch {
    // Edge-TTS unavailable; fall back to Windows SAPI
  }

  // 2. Windows Speech Synthesizer fallback (.wav)
  const wavPath = path.join(outputDir, `${baseName}.wav`);
  const psCommand = `powershell -NoProfile -Command "Add-Type -AssemblyName System.Speech; $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer; $synth.SetOutputToWaveFile('${wavPath}'); $synth.Speak('${sanitizedText}'); $synth.Dispose()"`;
  await execAsync(psCommand);

  if (!fs.existsSync(wavPath) || fs.statSync(wavPath).size === 0) {
    throw new Error(`Failed to synthesize audio for Scene ${sceneId}`);
  }

  const durationSec = await getAudioDurationInSeconds(wavPath);
  return { fileName: `${baseName}.wav`, durationSec };
}

export async function processSceneAudio(
  scenes: SceneData[],
  publicDir: string,
  fps: number = 30
): Promise<SceneData[]> {
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const updatedScenes: SceneData[] = [];

  for (const scene of scenes) {
    // Reuse existing audio if valid
    if (scene.audioPath) {
      const existingPath = path.join(publicDir, scene.audioPath);
      if (fs.existsSync(existingPath) && fs.statSync(existingPath).size > 100) {
        const durationSec = await getAudioDurationInSeconds(existingPath);
        updatedScenes.push({
          ...scene,
          durationInFrames: Math.ceil((durationSec + 0.6) * fps),
        });
        continue;
      }
    }

    // Synthesize fresh audio
    console.log(`🎙️ Synthesizing Voiceover for Scene ${scene.id}: "${scene.title}"...`);
    const { fileName, durationSec } = await synthesizeSpeech(
      scene.voiceover || scene.title,
      publicDir,
      scene.id
    );
    console.log(`   ✓ Saved ${fileName} (${durationSec.toFixed(2)}s)`);

    updatedScenes.push({
      ...scene,
      audioPath: fileName,
      durationInFrames: Math.ceil((durationSec + 0.6) * fps),
    });
  }

  return updatedScenes;
}