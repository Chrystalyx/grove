const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const ffprobePath = require("ffprobe-static").path;
const { MsEdgeTTS, OUTPUT_FORMAT } = require("msedge-tts");

const VOICE_PRESETS = {
  "id-male": {
    edgeVoice: "id-ID-ArdiNeural",
    language: "id-ID",
    label: "Indonesian Male (Ardi — Warm & Professional)",
  },
  "id-female": {
    edgeVoice: "id-ID-GadisNeural",
    language: "id-ID",
    label: "Indonesian Female (Gadis — Clear & Modern)",
  },
  "en-male": {
    edgeVoice: "en-US-AndrewMultilingualNeural",
    language: "en-US",
    label: "English Male (Andrew — Crisp & Confident)",
  },
  "en-female": {
    edgeVoice: "en-US-AvaMultilingualNeural",
    language: "en-US",
    label: "English Female (Ava — Natural & Engaging)",
  },
};

function resolveVoicePreset(voiceKey, language) {
  const key = String(voiceKey || "").trim().toLowerCase();
  if (VOICE_PRESETS[key]) return { key, ...VOICE_PRESETS[key] };
  const lang = String(language || "id").trim().toLowerCase();
  if (lang.startsWith("en")) {
    return { key: "en-male", ...VOICE_PRESETS["en-male"] };
  }
  return { key: "id-male", ...VOICE_PRESETS["id-male"] };
}

/**
 * Normalize text for natural TTS pronunciation (e.g. grovelabs.id -> grovelabs dot id)
 */
function normalizeTextForTts(rawText, language = "id-ID") {
  let text = String(rawText || "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  const isId = String(language).toLowerCase().startsWith("id");
  text = text
    .replace(/grovelabs\.id/gi, isId ? "groflabs dot ai di" : "grove labs dot I D")
    .replace(/grove\.co\.id/gi, isId ? "grof dot ko dot ai di" : "grove dot co dot I D")
    .replace(/\bGrove\b/g, isId ? "Grof" : "Grove")
    .replace(/\bUI\/UX\b/g, "U I U X")
    .replace(/\bSaaS\b/g, "S A A S")
    .replace(/\bDP\b/g, "D P")
    .replace(/\bCTA\b/g, "C T A");
  return text;
}

/**
 * Probe exact media duration in seconds using ffprobe-static
 */
function probeAudioDurationSec(filePath) {
  return new Promise((resolve) => {
    if (!filePath || !fs.existsSync(filePath)) return resolve(0);
    execFile(
      ffprobePath,
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        filePath,
      ],
      { timeout: 15000 },
      (err, stdout) => {
        if (err) return resolve(0);
        const val = parseFloat(String(stdout || "").trim());
        resolve(Number.isFinite(val) && val > 0 ? val : 0);
      }
    );
  });
}

async function synthesizeWithElevenLabs(text, outPath) {
  const apiKey = (process.env.ELEVENLABS_API_KEY || "").trim();
  const voiceId = (process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM").trim();
  if (!apiKey) return false;
  try {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.55, similarity_boost: 0.78 },
      }),
    });
    if (!res.ok) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(outPath, buf);
    return true;
  } catch (err) {
    console.warn("[TtsService] ElevenLabs failed, falling back to Edge TTS:", err.message);
    return false;
  }
}

async function synthesizeWithOpenAi(text, outPath) {
  const apiKey = (process.env.OPENAI_TTS_API_KEY || "").trim();
  if (!apiKey) return false;
  try {
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini-tts",
        voice: process.env.OPENAI_TTS_VOICE || "onyx",
        input: text,
      }),
    });
    if (!res.ok) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(outPath, buf);
    return true;
  } catch (err) {
    console.warn("[TtsService] OpenAI TTS failed, falling back to Edge TTS:", err.message);
    return false;
  }
}

async function synthesizeWithEdgeTts(text, edgeVoice, outPath) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(edgeVoice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text);

  await new Promise((resolve, reject) => {
    const ws = fs.createWriteStream(outPath);
    audioStream.on("error", (err) => {
      ws.destroy();
      reject(err);
    });
    ws.on("error", reject);
    ws.on("finish", resolve);
    audioStream.pipe(ws);
  });

  try {
    tts.close();
  } catch {
    // ignore close errors
  }
  return fs.existsSync(outPath) && fs.statSync(outPath).size > 256;
}

/**
 * Generate a single scene voiceover MP3 + measure exact duration in seconds.
 */
async function synthesizeSceneVoiceover({ text, voiceKey, language, outPath }) {
  const preset = resolveVoicePreset(voiceKey, language);
  const cleanText = normalizeTextForTts(text, preset.language);

  if (!cleanText) {
    return {
      ok: true,
      filePath: null,
      durationSec: 2.5,
      provider: "silent",
      voice: preset.key,
    };
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  let provider = "edge-tts";
  let generated = false;

  if (process.env.ELEVENLABS_API_KEY) {
    generated = await synthesizeWithElevenLabs(cleanText, outPath);
    if (generated) provider = "elevenlabs";
  }

  if (!generated && process.env.OPENAI_TTS_API_KEY) {
    generated = await synthesizeWithOpenAi(cleanText, outPath);
    if (generated) provider = "openai-tts";
  }

  if (!generated) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        generated = await synthesizeWithEdgeTts(cleanText, preset.edgeVoice, outPath);
        if (generated) {
          provider = "edge-tts";
          break;
        }
      } catch (err) {
        console.warn(`[TtsService] Edge TTS attempt ${attempt} failed:`, err.message);
        if (attempt === 2) {
          return {
            ok: false,
            filePath: null,
            durationSec: Math.max(2.5, Math.min(8, cleanText.split(/\s+/).length * 0.42)),
            provider: "fallback-silent",
            voice: preset.key,
            error: err.message,
          };
        }
      }
    }
  }

  const probed = await probeAudioDurationSec(outPath);
  const estimated = Math.max(2.2, cleanText.split(/\s+/).length * 0.42);

  return {
    ok: true,
    filePath: outPath,
    durationSec: probed > 0 ? probed : estimated,
    provider,
    voice: preset.key,
  };
}

module.exports = {
  VOICE_PRESETS,
  resolveVoicePreset,
  normalizeTextForTts,
  probeAudioDurationSec,
  synthesizeSceneVoiceover,
};
