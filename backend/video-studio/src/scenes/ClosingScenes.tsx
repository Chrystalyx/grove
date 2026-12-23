import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GROVE, SPRING_BOUNCY, SPRING_SMOOTH, SPRING_SNAPPY } from "../theme/groveTheme";
import {
  GroveBrandMark,
  KineticHeadline,
  PillBadge,
  SceneBackground,
  SceneTopBar,
} from "../components/SceneChrome";
import type { VideoSceneSpec } from "../types";

/**
 * Scene 10: Objection Buster (Light Off-White + 3 procrastination pills struck through -> bold punchline + CTA)
 */
export const ObjectionBusterScene: React.FC<{
  scene: VideoSceneSpec;
  topicBadge?: string;
  brandName?: string;
}> = ({ scene, topicBadge, brandName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "light";

  const objections = scene.objections?.length
    ? scene.objections.slice(0, 3)
    : ["Nanti dulu...", "Besok saja...", "Bulan depan..."];

  const strikeProgress = interpolate(frame, [16, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const revealPunchline = spring({ frame: Math.max(0, frame - 34), fps, config: SPRING_BOUNCY });

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
      <SceneBackground theme={theme} showParticles={false} />
      <SceneTopBar theme={theme} topicBadge={scene.topBadge || topicBadge} brandName={brandName} />

      <div
        style={{
          position: "relative",
          zIndex: 5,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "220px 64px 180px",
          gap: 56,
        }}
      >
        {/* 3 Objection Pills that get struck through */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 22,
            width: "100%",
            maxWidth: 780,
            opacity: interpolate(frame, [32, 44], [1, 0.42], { extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(frame, [32, 44], [1, 0.88], { extrapolateRight: "clamp" })})`,
          }}
        >
          {objections.map((text, i) => {
            const pillSpring = spring({ frame: Math.max(0, frame - i * 5), fps, config: SPRING_SNAPPY });
            return (
              <div
                key={text + i}
                style={{
                  position: "relative",
                  backgroundColor: GROVE.white,
                  border: `2px solid ${GROVE.borderLight}`,
                  borderRadius: 24,
                  padding: "26px 36px",
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  boxShadow: "0 12px 30px rgba(15,47,36,0.08)",
                  transform: `translateX(${interpolate(pillSpring, [0, 1], [-80, 0])}px)`,
                  opacity: pillSpring,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    backgroundColor: GROVE.mist,
                    border: `3px solid ${GROVE.forest}`,
                  }}
                />
                <span
                  style={{
                    fontFamily: GROVE.fontBody,
                    fontSize: 34,
                    fontWeight: 600,
                    color: GROVE.forestDeep,
                  }}
                >
                  {text}
                </span>
                {/* Animated Red-Rose Strike Line */}
                <div
                  style={{
                    position: "absolute",
                    left: 28,
                    top: "50%",
                    height: 6,
                    width: `${strikeProgress * 88}%`,
                    backgroundColor: "#E11D48",
                    borderRadius: 999,
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Bold Punchline Reveal */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 36,
            transform: `scale(${interpolate(revealPunchline, [0, 1], [0.75, 1])})`,
            opacity: revealPunchline,
          }}
        >
          <KineticHeadline
            headline={scene.headline}
            highlightText={scene.highlightText}
            theme={theme}
            size={84}
            delay={34}
          />
          {scene.pillText && <PillBadge text={scene.pillText} tone="dark" delay={42} />}
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 11: Sunburst Spotlight (Radial rays + particles + bold statement + Grove logo card)
 */
export const SunburstSpotlightScene: React.FC<{ scene: VideoSceneSpec; brandName?: string }> = ({
  scene,
  brandName,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "accent";
  const cardSpring = spring({ frame: Math.max(0, frame - 12), fps, config: SPRING_BOUNCY });

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
      <SceneBackground theme={theme} showParticles showSunburst />

      <div
        style={{
          position: "relative",
          zIndex: 5,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 54,
          padding: "160px 64px",
        }}
      >
        <KineticHeadline
          headline={scene.headline}
          highlightText={scene.highlightText}
          theme={theme}
          size={86}
          delay={3}
        />

        {scene.subheadline && (
          <div
            style={{
              fontFamily: GROVE.fontBody,
              fontSize: 34,
              fontWeight: 500,
              color: GROVE.whiteMuted,
            }}
          >
            {scene.subheadline}
          </div>
        )}

        {/* Elevated White Brand Card */}
        <div
          style={{
            backgroundColor: GROVE.offwhite,
            borderRadius: 36,
            padding: "44px 72px",
            boxShadow: "0 36px 90px rgba(0,0,0,0.35)",
            transform: `scale(${cardSpring})`,
            opacity: cardSpring,
          }}
        >
          <GroveBrandMark theme="light" size="lg" brandName={brandName} />
        </div>

        {scene.pillText && <PillBadge text={scene.pillText} tone="outline-dark" delay={20} />}
      </div>
    </div>
  );
};

/**
 * Scene 12: Kinetic Closing (Dark Forest + word-by-word/line-by-line bold kinetic text + circular iris wipe at end)
 */
export const KineticClosingScene: React.FC<{ scene: VideoSceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "dark";

  const lines = scene.lines?.length
    ? scene.lines
    : [scene.headline, scene.highlightText].filter(Boolean) as string[];

  const total = Math.max(30, scene.durationInFrames || 75);
  const irisStart = Math.max(10, total - 14);
  const irisRadius = interpolate(frame, [irisStart, total], [0, 1400], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
      <SceneBackground theme={theme} showParticles />

      <div
        style={{
          position: "relative",
          zIndex: 5,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          padding: "160px 64px",
        }}
      >
        {lines.map((line, i) => {
          const s = spring({ frame: Math.max(0, frame - i * 11), fps, config: SPRING_SNAPPY });
          const isLast = i === lines.length - 1;
          return (
            <div
              key={line + i}
              style={{
                fontFamily: GROVE.fontHeading,
                fontSize: isLast ? 94 : 84,
                fontWeight: 900,
                textAlign: "center",
                lineHeight: 1.08,
                letterSpacing: "-0.03em",
                color: isLast ? GROVE.lime : GROVE.offwhite,
                textShadow: isLast ? "0 10px 36px rgba(181, 242, 62, 0.35)" : "none",
                transform: `scale(${interpolate(s, [0, 1], [0.78, 1])}) translateY(${interpolate(s, [0, 1], [40, 0])}px)`,
                opacity: s,
              }}
            >
              {line}
            </div>
          );
        })}
      </div>

      {/* Circular Iris Transition into Outro */}
      {irisRadius > 0 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: irisRadius * 2,
            height: irisRadius * 2,
            borderRadius: "50%",
            backgroundColor: GROVE.offwhite,
            transform: "translate(-50%, -50%)",
            zIndex: 20,
          }}
        />
      )}
    </div>
  );
};

/**
 * Scene 13: Outro CTA (Clean Off-White + Large Grove Logo + Divider + Tagline + CTA Pill + Footnote)
 */
export const OutroCtaScene: React.FC<{ scene: VideoSceneSpec; brandName?: string }> = ({
  scene,
  brandName,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "light";

  const logoSpring = spring({ frame, fps, config: SPRING_SMOOTH });
  const lineW = interpolate(frame, [8, 22], [0, 420], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
      <SceneBackground theme={theme} showParticles={false} />

      <div
        style={{
          position: "relative",
          zIndex: 5,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 44,
          padding: "160px 64px",
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(logoSpring, [0, 1], [0.85, 1.2])})`,
            opacity: logoSpring,
          }}
        >
          <GroveBrandMark theme="light" size="lg" brandName={brandName} />
        </div>

        <div
          style={{
            width: lineW,
            height: 6,
            borderRadius: 999,
            backgroundColor: GROVE.limeDark,
          }}
        />

        <KineticHeadline
          headline={scene.headline}
          highlightText={scene.highlightText}
          theme={theme}
          size={64}
          delay={10}
        />

        <PillBadge text={scene.pillText || "grovelabs.id"} tone="dark" delay={16} />

        {scene.footnote && (
          <div
            style={{
              position: "absolute",
              bottom: 110,
              fontFamily: GROVE.fontBody,
              fontSize: 22,
              color: GROVE.inkMuted,
              textAlign: "center",
              maxWidth: 780,
              opacity: interpolate(frame, [20, 32], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            {scene.footnote}
          </div>
        )}
      </div>
    </div>
  );
};
