import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { GROVE } from "./theme/groveTheme";
import type { GroveVideoProps, VideoSceneSpec } from "./types";
import {
  BrandRevealScene,
  BrowserMockupScene,
  HookTitleScene,
  ProblemIllustrationScene,
} from "./scenes/OpeningScenes";
import {
  ClockProcessScene,
  DigitalPresenceScene,
  FeatureCardsScene,
  MultiDeviceScene,
  ResponsiveShowcaseScene,
} from "./scenes/MiddleScenes";
import {
  KineticClosingScene,
  ObjectionBusterScene,
  OutroCtaScene,
  SunburstSpotlightScene,
} from "./scenes/ClosingScenes";

const SceneRenderer: React.FC<{
  scene: VideoSceneSpec;
  topicBadge?: string;
  brandName?: string;
}> = ({ scene, topicBadge, brandName }) => {
  const frame = useCurrentFrame();
  const dur = Math.max(20, scene.durationInFrames || 90);

  // Subtle snappy entry/exit crossfade for smooth scene pacing
  const fadeIn = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut =
    scene.type === "kinetic_closing" || scene.type === "outro_cta"
      ? 1
      : interpolate(frame, [dur - 6, dur], [1, 0.25], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  let content: React.ReactNode = null;
  switch (scene.type) {
    case "hook_title":
      content = <HookTitleScene scene={scene} brandName={brandName} />;
      break;
    case "problem_illustration":
      content = <ProblemIllustrationScene scene={scene} topicBadge={topicBadge} brandName={brandName} />;
      break;
    case "browser_mockup":
      content = <BrowserMockupScene scene={scene} topicBadge={topicBadge} brandName={brandName} />;
      break;
    case "brand_reveal":
      content = <BrandRevealScene scene={scene} brandName={brandName} />;
      break;
    case "clock_process":
      content = <ClockProcessScene scene={scene} topicBadge={topicBadge} brandName={brandName} />;
      break;
    case "responsive_showcase":
      content = <ResponsiveShowcaseScene scene={scene} topicBadge={topicBadge} brandName={brandName} />;
      break;
    case "feature_cards":
      content = <FeatureCardsScene scene={scene} topicBadge={topicBadge} brandName={brandName} />;
      break;
    case "multi_device":
      content = <MultiDeviceScene scene={scene} topicBadge={topicBadge} brandName={brandName} />;
      break;
    case "digital_presence":
      content = <DigitalPresenceScene scene={scene} topicBadge={topicBadge} brandName={brandName} />;
      break;
    case "objection_buster":
      content = <ObjectionBusterScene scene={scene} topicBadge={topicBadge} brandName={brandName} />;
      break;
    case "sunburst_spotlight":
      content = <SunburstSpotlightScene scene={scene} brandName={brandName} />;
      break;
    case "kinetic_closing":
      content = <KineticClosingScene scene={scene} />;
      break;
    case "outro_cta":
      content = <OutroCtaScene scene={scene} brandName={brandName} />;
      break;
    default:
      content = <HookTitleScene scene={scene} brandName={brandName} />;
  }

  return (
    <div style={{ width: 1080, height: 1920, opacity: Math.min(fadeIn, fadeOut) }}>
      {content}
    </div>
  );
};

export const GroveExplainerVideo: React.FC<GroveVideoProps> = ({
  brandName = "Grove",
  topicBadge,
  audioSrc,
  showSubtitles = false,
  scenes = [],
}) => {
  const { width } = useVideoConfig();
  const scale = width / 1080;

  let cursor = 0;
  const scheduled = scenes.map((scene) => {
    const start = typeof scene.startFrame === "number" ? scene.startFrame : cursor;
    const duration = Math.max(24, Math.round(scene.durationInFrames || 90));
    cursor = start + duration;
    return { scene, start, duration };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: GROVE.forestDeep }}>
      {/* Load Outfit & Lexend Google Fonts (with crisp geometric fallback if offline) */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700;800&family=Outfit:wght@600;700;800;900&display=swap');
        * { box-sizing: border-box; }
      `}</style>

      {/* Mastered Audio Track (VO + Ducked BGM + Transition SFX) */}
      {audioSrc ? <Audio src={audioSrc} /> : null}

      {/* Scaled 1080x1920 Stage so 720x1280 and 1080x1920 render identically */}
      <div
        style={{
          width: 1080,
          height: 1920,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "relative",
        }}
      >
        {scheduled.map(({ scene, start, duration }, idx) => (
          <Sequence key={scene.id || `scene-${idx}`} from={start} durationInFrames={duration}>
            <SceneRenderer scene={scene} topicBadge={topicBadge} brandName={brandName} />
            {showSubtitles && scene.voiceover ? (
              <div
                style={{
                  position: "absolute",
                  bottom: 84,
                  left: 72,
                  right: 72,
                  display: "flex",
                  justifyContent: "center",
                  zIndex: 30,
                }}
              >
                <div
                  style={{
                    backgroundColor: "rgba(11, 31, 23, 0.82)",
                    border: `2px solid rgba(181, 242, 62, 0.45)`,
                    borderRadius: 20,
                    padding: "16px 28px",
                    fontFamily: GROVE.fontBody,
                    fontSize: 28,
                    fontWeight: 600,
                    color: GROVE.offwhite,
                    textAlign: "center",
                    lineHeight: 1.35,
                  }}
                >
                  {scene.voiceover}
                </div>
              </div>
            ) : null}
          </Sequence>
        ))}
      </div>
    </AbsoluteFill>
  );
};
