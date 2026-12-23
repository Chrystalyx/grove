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
 * Scene 1: Hook Title (Dark Forest + particles + concentric rings + Grove logo + massive kinetic headline + pill badge)
 */
export const HookTitleScene: React.FC<{ scene: VideoSceneSpec; brandName?: string }> = ({
  scene,
  brandName,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoSpring = spring({ frame, fps, config: SPRING_SMOOTH });
  const theme = scene.theme || "dark";

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
      <SceneBackground theme={theme} showParticles showRings />
      <div
        style={{
          position: "relative",
          zIndex: 5,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "210px 64px 250px",
        }}
      >
        <div
          style={{
            opacity: logoSpring,
            transform: `translateY(${interpolate(logoSpring, [0, 1], [-30, 0])}px)`,
          }}
        >
          <GroveBrandMark theme={theme === "light" ? "light" : "dark"} size="md" brandName={brandName} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <KineticHeadline
            headline={scene.headline}
            highlightText={scene.highlightText}
            theme={theme}
            size={104}
            delay={5}
          />
          {scene.subheadline && (
            <div
              style={{
                fontFamily: GROVE.fontBody,
                fontSize: 34,
                fontWeight: 500,
                color: theme === "light" ? GROVE.inkMuted : GROVE.whiteMuted,
                textAlign: "center",
                maxWidth: 820,
                marginTop: 12,
                opacity: interpolate(frame, [14, 26], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              {scene.subheadline}
            </div>
          )}
        </div>

        {scene.pillText ? (
          <PillBadge
            text={scene.pillText}
            tone={theme === "light" ? "dark" : "outline-dark"}
            delay={18}
          />
        ) : (
          <div style={{ height: 64 }} />
        )}
      </div>
    </div>
  );
};

/**
 * Scene 2: Problem Illustration (Light Off-White + storefront SVG + worried character + spinning clock thought bubble + floating words)
 */
export const ProblemIllustrationScene: React.FC<{
  scene: VideoSceneSpec;
  topicBadge?: string;
  brandName?: string;
}> = ({ scene, topicBadge, brandName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "light";

  const shopSpring = spring({ frame: Math.max(0, frame - 8), fps, config: SPRING_SMOOTH });
  const bubbleSpring = spring({ frame: Math.max(0, frame - 18), fps, config: SPRING_BOUNCY });
  const clockAngle = frame * 9;
  const floatingWords = scene.floatingWords?.length
    ? scene.floatingWords
    : ["lama...", "ribet...", "nanti..."];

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
          padding: "260px 64px 160px",
          justifyContent: "space-between",
        }}
      >
        <KineticHeadline
          headline={scene.headline}
          highlightText={scene.highlightText}
          theme={theme}
          size={68}
          delay={4}
        />

        {/* Animated Vector Illustration: Storefront + Worried Owner + Spinning Clock Thought Bubble */}
        <div
          style={{
            position: "relative",
            width: 900,
            height: 820,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            transform: `translateY(${interpolate(shopSpring, [0, 1], [60, 0])}px)`,
            opacity: shopSpring,
          }}
        >
          {/* Floating pain words */}
          {floatingWords.slice(0, 3).map((word, idx) => {
            const wOpacity = interpolate(
              frame,
              [24 + idx * 10, 36 + idx * 10],
              [0, 0.55],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            const positions = [
              { right: 40, top: 150 },
              { right: 90, top: 270 },
              { left: 55, top: 210 },
            ];
            return (
              <div
                key={word + idx}
                style={{
                  position: "absolute",
                  ...positions[idx],
                  fontFamily: GROVE.fontBody,
                  fontSize: 30,
                  fontWeight: 600,
                  color: GROVE.inkMuted,
                  opacity: wOpacity,
                  transform: `translateY(${Math.sin(frame * 0.08 + idx) * 8}px)`,
                }}
              >
                {word}
              </div>
            );
          })}

          {/* Thought Bubble with Spinning Clock */}
          <div
            style={{
              position: "absolute",
              top: 30,
              left: 360,
              transform: `scale(${bubbleSpring})`,
              transformOrigin: "bottom left",
            }}
          >
            <svg width="360" height="280" viewBox="0 0 360 280" fill="none">
              {/* Cloud bubble */}
              <path
                d="M110 210C68 210 38 182 38 145C38 112 63 86 96 82C109 46 144 22 186 22C237 22 278 60 282 108C308 114 326 136 326 162C326 190 302 210 270 210H110Z"
                fill={GROVE.white}
                stroke={GROVE.borderLight}
                strokeWidth="4"
              />
              <circle cx="88" cy="236" r="14" fill={GROVE.white} stroke={GROVE.borderLight} strokeWidth="3" />
              <circle cx="60" cy="260" r="9" fill={GROVE.white} stroke={GROVE.borderLight} strokeWidth="3" />
              {/* Clock Face */}
              <circle cx="184" cy="122" r="56" fill={GROVE.paper} stroke={GROVE.forest} strokeWidth="6" />
              <circle cx="184" cy="122" r="5" fill={GROVE.forest} />
              {/* Spinning Minute Hand */}
              <line
                x1="184"
                y1="122"
                x2="184"
                y2="82"
                stroke={GROVE.emeraldDark}
                strokeWidth="6"
                strokeLinecap="round"
                transform={`rotate(${clockAngle} 184 122)`}
              />
              {/* Hour Hand */}
              <line
                x1="184"
                y1="122"
                x2="212"
                y2="122"
                stroke={GROVE.forest}
                strokeWidth="6"
                strokeLinecap="round"
                transform={`rotate(${clockAngle / 12} 184 122)`}
              />
              {/* Question Marks */}
              <text x="84" y="92" fill={GROVE.emeraldDark} fontSize="34" fontWeight="800" fontFamily={GROVE.fontHeading}>?</text>
              <text x="274" y="88" fill={GROVE.forest} fontSize="30" fontWeight="800" fontFamily={GROVE.fontHeading}>?</text>
            </svg>
          </div>

          {/* Storefront SVG */}
          <svg width="820" height="490" viewBox="0 0 820 490" fill="none">
            {/* Storefront Label Pill */}
            <rect x="240" y="10" width="340" height="64" rx="18" fill={GROVE.forest} />
            <text
              x="410"
              y="52"
              textAnchor="middle"
              fill={GROVE.lime}
              fontSize="26"
              fontWeight="800"
              letterSpacing="3"
              fontFamily={GROVE.fontHeading}
            >
              {scene.storefrontLabel || "BISNIS ANDA"}
            </text>

            {/* Building Body */}
            <rect x="90" y="130" width="640" height="330" rx="16" fill={GROVE.white} stroke={GROVE.forest} strokeWidth="6" />
            {/* Striped Awning */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect
                key={i}
                x={74 + i * 84}
                y="96"
                width="84"
                height="62"
                rx="8"
                fill={i % 2 === 0 ? GROVE.forest : GROVE.lime}
              />
            ))}
            {/* Windows & Door */}
            <rect x="140" y="210" width="180" height="145" rx="14" fill={GROVE.mist} stroke={GROVE.forest} strokeWidth="4" />
            <rect x="500" y="210" width="180" height="145" rx="14" fill={GROVE.mist} stroke={GROVE.forest} strokeWidth="4" />
            <rect x="355" y="240" width="110" height="220" rx="12" fill={GROVE.paper} stroke={GROVE.forest} strokeWidth="4" />

            {/* Worried Business Owner Character */}
            <g transform={`translate(225, 195) translate(0, ${Math.sin(frame * 0.12) * 4})`}>
              {/* Legs */}
              <rect x="28" y="195" width="22" height="72" rx="10" fill={GROVE.forestDeep} />
              <rect x="64" y="195" width="22" height="72" rx="10" fill={GROVE.forestDeep} />
              {/* Torso */}
              <rect x="14" y="92" width="86" height="114" rx="28" fill={GROVE.emeraldDark} />
              {/* Apron */}
              <rect x="26" y="128" width="62" height="74" rx="10" fill={GROVE.offwhite} />
              {/* Head */}
              <circle cx="57" cy="52" r="38" fill="#FCD5B5" stroke={GROVE.forestDeep} strokeWidth="4" />
              {/* Hair / Cap */}
              <path d="M20 44C20 20 94 20 94 44H20Z" fill={GROVE.forestDeep} />
              {/* Worried Eyes & Mouth */}
              <circle cx="44" cy="54" r="4" fill={GROVE.forestDeep} />
              <circle cx="70" cy="54" r="4" fill={GROVE.forestDeep} />
              <path d="M46 72C52 65 62 65 68 72" stroke={GROVE.forestDeep} strokeWidth="4" strokeLinecap="round" fill="none" />
              {/* Scratching Head Arm */}
              <path
                d="M98 118C122 108 124 72 95 56"
                stroke={GROVE.emeraldDark}
                strokeWidth="18"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </svg>
        </div>

        <div style={{ height: 40 }} />
      </div>
    </div>
  );
};

/**
 * Scene 3: Browser UI Mockup (Animated website skeleton building piece-by-piece + moving mouse cursor clicking CTA)
 */
export const BrowserMockupScene: React.FC<{
  scene: VideoSceneSpec;
  topicBadge?: string;
  brandName?: string;
}> = ({ scene, topicBadge, brandName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "accent";

  const winSpring = spring({ frame: Math.max(0, frame - 6), fps, config: SPRING_SMOOTH });
  const heroSpring = spring({ frame: Math.max(0, frame - 16), fps, config: SPRING_SNAPPY });
  const cardsSpring = spring({ frame: Math.max(0, frame - 26), fps, config: SPRING_SNAPPY });

  // Animated mouse cursor traveling to CTA button and clicking
  const cursorX = interpolate(frame, [28, 52], [740, 210], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cursorY = interpolate(frame, [28, 52], [540, 345], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const isClicked = frame >= 54;
  const clickRipple = interpolate(frame, [54, 68], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
      <SceneBackground theme={theme} showParticles />
      <SceneTopBar theme={theme} topicBadge={scene.topBadge || topicBadge} brandName={brandName} />

      <div
        style={{
          position: "relative",
          zIndex: 5,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "270px 64px 200px",
        }}
      >
        <KineticHeadline
          headline={scene.headline}
          highlightText={scene.highlightText}
          theme={theme}
          size={72}
          delay={4}
        />

        {/* Animated Browser Window */}
        <div
          style={{
            position: "relative",
            width: 920,
            height: 610,
            borderRadius: 30,
            backgroundColor: GROVE.offwhite,
            boxShadow: "0 36px 90px rgba(0,0,0,0.38)",
            overflow: "hidden",
            transform: `scale(${interpolate(winSpring, [0, 1], [0.88, 1])}) translateY(${interpolate(winSpring, [0, 1], [50, 0])}px)`,
            opacity: winSpring,
          }}
        >
          {/* Browser Chrome */}
          <div
            style={{
              height: 54,
              backgroundColor: "#E6ECE7",
              display: "flex",
              alignItems: "center",
              padding: "0 24px",
              gap: 12,
            }}
          >
            <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#F87171" }} />
            <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#FBBF24" }} />
            <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#34D399" }} />
            <div
              style={{
                marginLeft: 24,
                height: 28,
                width: 460,
                borderRadius: 999,
                backgroundColor: GROVE.white,
                display: "flex",
                alignItems: "center",
                paddingLeft: 16,
                fontFamily: GROVE.fontBody,
                fontSize: 15,
                color: GROVE.inkMuted,
              }}
            >
              https://grovelabs.id
            </div>
          </div>

          {/* Browser Body */}
          <div style={{ padding: 38, display: "flex", flexDirection: "column", gap: 32 }}>
            {/* Hero Row */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: heroSpring,
                transform: `translateY(${interpolate(heroSpring, [0, 1], [24, 0])}px)`,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 470 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: GROVE.forest }} />
                <div style={{ width: 420, height: 26, borderRadius: 13, backgroundColor: GROVE.forestDeep }} />
                <div style={{ width: 320, height: 22, borderRadius: 11, backgroundColor: "#CBD5CE" }} />
                <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
                  <div
                    style={{
                      width: 170,
                      height: 48,
                      borderRadius: 999,
                      backgroundColor: isClicked ? GROVE.lime : GROVE.forest,
                      transform: isClicked ? "scale(0.95)" : "scale(1)",
                    }}
                  />
                  <div
                    style={{
                      width: 150,
                      height: 48,
                      borderRadius: 999,
                      border: `3px solid ${GROVE.forest}`,
                    }}
                  />
                </div>
              </div>
              {/* Hero Graphic */}
              <div
                style={{
                  width: 260,
                  height: 220,
                  borderRadius: 28,
                  background: `linear-gradient(135deg, ${GROVE.forest} 0%, ${GROVE.emerald} 100%)`,
                  position: "relative",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    bottom: 20,
                    left: 20,
                    right: 20,
                    height: 58,
                    borderRadius: 16,
                    backgroundColor: GROVE.lime,
                  }}
                />
              </div>
            </div>

            {/* 3 Feature Skeleton Cards */}
            <div
              style={{
                display: "flex",
                gap: 22,
                opacity: cardsSpring,
                transform: `translateY(${interpolate(cardsSpring, [0, 1], [32, 0])}px)`,
              }}
            >
              {[GROVE.forest, GROVE.emerald, GROVE.limeDark].map((accent, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 175,
                    borderRadius: 20,
                    backgroundColor: GROVE.white,
                    border: `2px solid ${GROVE.borderLight}`,
                    padding: 22,
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                  }}
                >
                  <div style={{ width: 38, height: 38, borderRadius: "50%", backgroundColor: accent }} />
                  <div style={{ width: "80%", height: 16, borderRadius: 8, backgroundColor: GROVE.forest }} />
                  <div style={{ width: "60%", height: 12, borderRadius: 6, backgroundColor: "#D1DCD5" }} />
                </div>
              ))}
            </div>
          </div>

          {/* Click Ripple */}
          {isClicked && (
            <div
              style={{
                position: "absolute",
                left: 170,
                top: 315,
                width: 70,
                height: 70,
                borderRadius: "50%",
                border: `4px solid ${GROVE.lime}`,
                transform: `scale(${1 + clickRipple * 1.4})`,
                opacity: 1 - clickRipple,
              }}
            />
          )}

          {/* Mouse Cursor */}
          <svg
            width="52"
            height="52"
            viewBox="0 0 36 36"
            style={{
              position: "absolute",
              left: cursorX,
              top: cursorY,
              filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.3))",
            }}
          >
            <path
              d="M6 4L28 17L17 20L13 31L6 4Z"
              fill={GROVE.offwhite}
              stroke={GROVE.forestDeep}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {scene.pillText ? (
          <PillBadge text={scene.pillText} tone="outline-dark" delay={20} />
        ) : (
          <div style={{ height: 64 }} />
        )}
      </div>
    </div>
  );
};

/**
 * Scene 4: Brand Reveal (Dark Forest + centered large pulsing Grove logo + service title + pill)
 */
export const BrandRevealScene: React.FC<{ scene: VideoSceneSpec; brandName?: string }> = ({
  scene,
  brandName,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "dark";
  const logoScale = spring({ frame, fps, config: SPRING_BOUNCY });

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
      <SceneBackground theme={theme} showParticles showRings />
      <div
        style={{
          position: "relative",
          zIndex: 5,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 64,
          padding: "160px 64px",
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(logoScale, [0, 1], [0.5, 1.15])})`,
            opacity: logoScale,
          }}
        >
          <GroveBrandMark theme={theme === "light" ? "light" : "dark"} size="lg" brandName={brandName} />
        </div>

        <KineticHeadline
          headline={scene.headline}
          highlightText={scene.highlightText}
          theme={theme}
          size={78}
          delay={10}
        />

        <div
          style={{
            width: 140,
            height: 6,
            borderRadius: 999,
            backgroundColor: GROVE.lime,
            opacity: interpolate(frame, [16, 26], [0, 1], { extrapolateRight: "clamp" }),
          }}
        />

        {scene.pillText && <PillBadge text={scene.pillText} tone="outline-dark" delay={18} />}
      </div>
    </div>
  );
};
