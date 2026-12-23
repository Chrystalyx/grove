const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const ffmpegPath = require("ffmpeg-static");

const ASSETS_AUDIO_DIR = path.resolve(__dirname, "../../assets/video-audio");

function runFfmpeg(args, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    execFile(
      ffmpegPath,
      ["-y", ...args],
      { timeout: timeoutMs, maxBuffer: 8 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) {
          return reject(
            new Error(`FFmpeg failed: ${(stderr || err.message || "").toString().slice(-400)}`)
          );
        }
        resolve({ stdout, stderr });
      }
    );
  });
}

/**
 * Generate clean, royalty-free procedural SFX (whoosh, pop) and warm ambient corporate BGM
 * using FFmpeg lavfi audio synthesis if local asset files don't already exist.
 * Users can also drop custom .mp3/.wav files into backend/assets/video-audio/ to override!
 */
async function ensureAudioAssets() {
  fs.mkdirSync(ASSETS_AUDIO_DIR, { recursive: true });

  const whooshPath = path.join(ASSETS_AUDIO_DIR, "sfx-whoosh.wav");
  const popPath = path.join(ASSETS_AUDIO_DIR, "sfx-pop.wav");
  const bgmPath = path.join(ASSETS_AUDIO_DIR, "bgm-grove-ambient.wav");

  if (!fs.existsSync(whooshPath)) {
    // Crisp filtered noise swoosh (0.28s)
    await runFfmpeg([
      "-f",
      "lavfi",
      "-i",
      "anoisesrc=color=pink:duration=0.28:sample_rate=44100",
      "-af",
      "bandpass=f=900:width_type=h:w=1200,afade=t=in:st=0:d=0.08,afade=t=out:st=0.12:d=0.16,volume=0.26",
      whooshPath,
    ]);
  }

  if (!fs.existsSync(popPath)) {
    // Subtle clean UI pop tone (0.12s)
    await runFfmpeg([
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=680:duration=0.12:sample_rate=44100",
      "-af",
      "afade=t=in:st=0:d=0.01,afade=t=out:st=0.03:d=0.09,volume=0.18",
      popPath,
    ]);
  }

  if (!fs.existsSync(bgmPath)) {
    // Warm, minimal modern corporate-tech harmonic pad loop (16s, seamlessly loopable)
    await runFfmpeg([
      "-f",
      "lavfi",
      "-i",
      "aevalsrc=0.14*sin(2*PI*220*t)+0.10*sin(2*PI*277.18*t)+0.09*sin(2*PI*329.63*t)+0.07*sin(2*PI*440*t)*(0.6+0.4*sin(2*PI*0.5*t)):s=44100:d=16",
      "-af",
      "lowpass=f=1400,tremolo=f=2.0:d=0.18,afade=t=in:st=0:d=0.5,afade=t=out:st=15.5:d=0.5,volume=0.45",
      bgmPath,
    ]);
  }

  return { whooshPath, popPath, bgmPath };
}

/**
 * Master the full video audio track:
 * 1. Places each scene's VO clip at its exact scene start offset (+0.15s breathing room).
 * 2. Applies EBU R128 loudness normalization (-14 LUFS) to the voiceover bus.
 * 3. Loops subtle Grove BGM ducked at -19 dB under the voiceover with smooth fade-in/out.
 * 4. Places subtle whoosh SFX at each scene transition boundary.
 * 5. Outputs a clean 44.1kHz stereo MP3 ready for Remotion rendering.
 */
async function buildMasterAudioTrack({
  sceneAudioClips = [], // [{ filePath, startSec, durationSec }]
  totalDurationSec,
  bgmStyle = "corporate", // "corporate" | "none"
  outPath,
}) {
  const safeTotal = Math.max(4, Number(totalDurationSec) || 10);
  const assets = await ensureAudioAssets();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const validClips = sceneAudioClips.filter(
    (c) => c && c.filePath && fs.existsSync(c.filePath)
  );

  const inputs = [];
  const filterSteps = [];
  const voMixLabels = [];

  // Input 0: silent base canvas of exact total duration
  inputs.push("-f", "lavfi", "-t", safeTotal.toFixed(3), "-i", "anullsrc=r=44100:cl=stereo");
  let nextIdx = 1;

  // Add each VO clip at its exact timestamp
  for (let i = 0; i < validClips.length; i++) {
    const clip = validClips[i];
    const delayMs = Math.max(0, Math.round((clip.startSec + 0.14) * 1000));
    inputs.push("-i", clip.filePath);
    const label = `vo${i}`;
    filterSteps.push(
      `[${nextIdx}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay=${delayMs}|${delayMs}[${label}]`
    );
    voMixLabels.push(`[${label}]`);
    nextIdx++;
  }

  // Build normalized VO bus
  if (voMixLabels.length > 0) {
    filterSteps.push(
      `[0:a]${voMixLabels.join("")}amix=inputs=${voMixLabels.length + 1}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[vobus]`
    );
  } else {
    filterSteps.push(`[0:a]anull[vobus]`);
  }

  const finalMixInputs = ["[vobus]"];

  // Add subtle BGM (looped, ducked under VO, smooth fade in/out)
  if (bgmStyle !== "none" && fs.existsSync(assets.bgmPath)) {
    inputs.push("-stream_loop", "-1", "-t", safeTotal.toFixed(3), "-i", assets.bgmPath);
    const fadeOutStart = Math.max(0, safeTotal - 1.2).toFixed(2);
    filterSteps.push(
      `[${nextIdx}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.14,afade=t=in:st=0:d=0.6,afade=t=out:st=${fadeOutStart}:d=1.2[bgmbus]`
    );
    finalMixInputs.push("[bgmbus]");
    nextIdx++;
  }

  // Add whoosh SFX on scene transitions (skip scene 0)
  const transitionOffsets = sceneAudioClips
    .slice(1)
    .map((c) => Math.max(0, Math.round((c.startSec - 0.08) * 1000)))
    .filter((ms) => ms > 100 && ms < safeTotal * 1000 - 200)
    .slice(0, 14);

  if (transitionOffsets.length > 0 && fs.existsSync(assets.whooshPath)) {
    const sfxLabels = [];
    for (let j = 0; j < transitionOffsets.length; j++) {
      inputs.push("-i", assets.whooshPath);
      const label = `sfx${j}`;
      filterSteps.push(
        `[${nextIdx}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.55,adelay=${transitionOffsets[j]}|${transitionOffsets[j]}[${label}]`
      );
      sfxLabels.push(`[${label}]`);
      nextIdx++;
    }
    filterSteps.push(
      `${sfxLabels.join("")}amix=inputs=${sfxLabels.length}:duration=longest:normalize=0[sfxbus]`
    );
    finalMixInputs.push("[sfxbus]");
  }

  // Final mix & limiter
  filterSteps.push(
    `${finalMixInputs.join("")}amix=inputs=${finalMixInputs.length}:duration=first:normalize=0,alimiter=limit=0.95[master]`
  );

  await runFfmpeg([
    ...inputs,
    "-filter_complex",
    filterSteps.join(";"),
    "-map",
    "[master]",
    "-t",
    safeTotal.toFixed(3),
    "-c:a",
    "libmp3lame",
    "-b:a",
    "160k",
    outPath,
  ]);

  return {
    ok: true,
    filePath: outPath,
    durationSec: safeTotal,
    voCount: validClips.length,
    sfxCount: transitionOffsets.length,
    hasBgm: bgmStyle !== "none",
  };
}

module.exports = {
  ensureAudioAssets,
  buildMasterAudioTrack,
};
