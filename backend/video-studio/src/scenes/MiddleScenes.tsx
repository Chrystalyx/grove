import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GROVE, SPRING_BOUNCY, SPRING_SMOOTH, SPRING_SNAPPY } from "../theme/groveTheme";
import {
  KineticHeadline,
  SceneBackground,
  SceneTopBar,
} from "../components/SceneChrome";
import type { VideoSceneSpec } from "../types";

/**
 * Scene 5: Clock / Process Timeline (Spinning clock dial + center badge + 3-step progress pills)
 */
export const ClockProcessScene: React.FC<{
  scene: VideoSceneSpec;
  topicBadge?: string;
  brandName?: string;
}> = ({ scene, topicBadge, brandName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "accent";

  const clockSpring = spring({ frame: Math.max(0, frame - 8), fps, config: SPRING_SMOOTH });
  const steps = scene.steps?.length ? scene.steps.slice(0, 3) : ["Discovery", "Desain", "Launch"];
  const activeStep = frame > 48 ? 2 : frame > 28 ? 1 : 0;
  const handAngle = interpolate(frame, [0, 90], [0, 420]);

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
          padding: "250px 64px 170px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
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
          <KineticHeadline
            headline={scene.headline}
            highlightText={scene.highlightText}
            theme={theme}
            size={78}
            delay={4}
          />
        </div>

        {/* Animated Clock Dial */}
        <div
          style={{
            position: "relative",
            width: 500,
            height: 500,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${clockSpring})`,
            opacity: clockSpring,
          }}
        >
          <svg width="500" height="500" viewBox="0 0 500 500">
            <circle
              cx="250"
              cy="250"
              r="225"
              fill="rgba(11, 31, 23, 0.45)"
              stroke={GROVE.lime}
              strokeWidth="6"
            />
            {/* Tick marks */}
            {Array.from({ length: 12 }, (_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = 250 + Math.cos(angle) * 192;
              const y1 = 250 + Math.sin(angle) * 192;
              const x2 = 250 + Math.cos(angle) * 210;
              const y2 = 250 + Math.sin(angle) * 210;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={GROVE.offwhite}
                  strokeWidth={i % 3 === 0 ? 5 : 2.5}
                  strokeLinecap="round"
                  opacity={0.7}
                />
              );
            })}
            {/* Spinning Hand */}
            <line
              x1="250"
              y1="250"
              x2="250"
              y2="92"
              stroke={GROVE.lime}
              strokeWidth="9"
              strokeLinecap="round"
              transform={`rotate(${handAngle} 250 250)`}
            />
            <line
              x1="250"
              y1="250"
              x2="340"
              y2="250"
              stroke={GROVE.offwhite}
              strokeWidth="8"
              strokeLinecap="round"
              transform={`rotate(${handAngle / 6} 250 250)`}
            />
            <circle cx="250" cy="250" r="14" fill={GROVE.lime} />
          </svg>
          {/* Center Badge */}
          <div
            style={{
              position: "absolute",
              bottom: 120,
              padding: "14px 34px",
              borderRadius: 16,
              backgroundColor: GROVE.offwhite,
              color: GROVE.forestDeep,
              fontFamily: GROVE.fontHeading,
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: "0.04em",
              boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
            }}
          >
            {scene.badgeCenter || "CEPAT & RAPI"}
          </div>
        </div>

        {/* 3-Step Progress Pills */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
          <div style={{ display: "flex", gap: 20 }}>
            {steps.map((step, i) => {
              const isDone = i <= activeStep;
              const isCurrent = i === activeStep;
              return (
                <div
                  key={step + i}
                  style={{
                    padding: "18px 40px",
                    borderRadius: 999,
                    backgroundColor: isCurrent
                      ? GROVE.lime
                      : isDone
                        ? "rgba(181, 242, 62, 0.2)"
                        : "rgba(255,255,255,0.08)",
                    color: isCurrent ? GROVE.forestDeep : GROVE.offwhite,
                    border: `2px solid ${isDone ? GROVE.lime : "rgba(255,255,255,0.25)"}`,
                    fontFamily: GROVE.fontBody,
                    fontSize: 28,
                    fontWeight: 700,
                    transform: isCurrent ? "scale(1.06)" : "scale(1)",
                  }}
                >
                  {step}
                </div>
              );
            })}
          </div>
          {scene.footnote && (
            <div
              style={{
                fontFamily: GROVE.fontBody,
                fontSize: 20,
                color: GROVE.whiteMuted,
                textAlign: "center",
                maxWidth: 780,
              }}
            >
              {scene.footnote}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 6: Responsive Showcase (Light Off-White + Desktop & Mobile UI mockups sliding in)
 */
export const ResponsiveShowcaseScene: React.FC<{
  scene: VideoSceneSpec;
  topicBadge?: string;
  brandName?: string;
}> = ({ scene, topicBadge, brandName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "light";

  const deskSpring = spring({ frame: Math.max(0, frame - 6), fps, config: SPRING_SMOOTH });
  const mobSpring = spring({ frame: Math.max(0, frame - 16), fps, config: SPRING_BOUNCY });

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
          padding: "280px 64px 180px",
          justifyContent: "space-between",
        }}
      >
        <KineticHeadline
          headline={scene.headline}
          highlightText={scene.highlightText}
          theme={theme}
          size={76}
          delay={3}
        />

        {/* Desktop + Overlapping Mobile Frame */}
        <div style={{ position: "relative", width: 940, height: 760 }}>
          {/* Desktop Card */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 40,
              width: 820,
              height: 540,
              borderRadius: 28,
              backgroundColor: GROVE.white,
              border: `3px solid ${GROVE.borderLight}`,
              boxShadow: "0 30px 70px rgba(11, 31, 23, 0.14)",
              overflow: "hidden",
              transform: `translateX(${interpolate(deskSpring, [0, 1], [-120, 0])}px)`,
              opacity: deskSpring,
            }}
          >
            <div style={{ height: 46, backgroundColor: GROVE.paper, display: "flex", alignItems: "center", gap: 10, padding: "0 20px" }}>
              <div style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: "#F87171" }} />
              <div style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: "#FBBF24" }} />
              <div style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: "#34D399" }} />
            </div>
            <div style={{ padding: 32, display: "flex", flexDirection: "column", gap: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 420 }}>
                  <div style={{ width: 340, height: 26, borderRadius: 13, backgroundColor: GROVE.forest }} />
                  <div style={{ width: 260, height: 18, borderRadius: 9, backgroundColor: "#CBD5CE" }} />
                  <div style={{ width: 160, height: 42, borderRadius: 999, backgroundColor: GROVE.lime, marginTop: 8 }} />
                </div>
                <div style={{ width: 210, height: 170, borderRadius: 24, background: `linear-gradient(135deg, ${GROVE.forest}, ${GROVE.emerald})` }} />
              </div>
              <div style={{ display: "flex", gap: 18 }}>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: 150,
                      borderRadius: 18,
                      backgroundColor: GROVE.paper,
                      padding: 18,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <div style={{ width: 32, height: 32, borderRadius: "50%", backgroundColor: i === 1 ? GROVE.lime : GROVE.forest }} />
                    <div style={{ width: "75%", height: 14, borderRadius: 7, backgroundColor: GROVE.forest }} />
                    <div style={{ width: "55%", height: 10, borderRadius: 5, backgroundColor: "#CBD5CE" }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile Phone Frame */}
          <div
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              width: 310,
              height: 580,
              borderRadius: 42,
              backgroundColor: GROVE.forestDeep,
              padding: 14,
              boxShadow: "0 36px 80px rgba(11, 31, 23, 0.34)",
              transform: `translateY(${interpolate(mobSpring, [0, 1], [140, 0])}px)`,
              opacity: mobSpring,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 30,
                backgroundColor: GROVE.offwhite,
                padding: 22,
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              <div style={{ width: 90, height: 16, borderRadius: 999, backgroundColor: GROVE.forestDeep, alignSelf: "center" }} />
              <div style={{ width: "100%", height: 150, borderRadius: 20, background: `linear-gradient(135deg, ${GROVE.forest}, ${GROVE.emerald})` }} />
              <div style={{ width: "85%", height: 18, borderRadius: 9, backgroundColor: GROVE.forest }} />
              <div style={{ width: "65%", height: 14, borderRadius: 7, backgroundColor: "#CBD5CE" }} />
              <div style={{ width: "100%", height: 48, borderRadius: 999, backgroundColor: GROVE.lime }} />
              <div style={{ flex: 1, borderRadius: 18, backgroundColor: GROVE.paper }} />
            </div>
          </div>
        </div>

        <div style={{ height: 40 }} />
      </div>
    </div>
  );
};

/**
 * Scene 7: Feature Cards (Dark Forest + 3 stacked white rounded feature cards with mini UI + Acid Lime checkmarks)
 */
export const FeatureCardsScene: React.FC<{
  scene: VideoSceneSpec;
  topicBadge?: string;
  brandName?: string;
}> = ({ scene, topicBadge, brandName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "dark";

  const cards = scene.cards?.length
    ? scene.cards.slice(0, 3)
    : [
        { title: "Desain Eksklusif", subtitle: "Prototipe Figma interaktif sebelum coding" },
        { title: "100% Hak Milik", subtitle: "Source code & database penuh milik Anda" },
        { title: "Garansi 30 Hari", subtitle: "QA terstruktur & dukungan pasca-launch" },
      ];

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
          padding: "270px 64px 180px",
          gap: 64,
        }}
      >
        <KineticHeadline
          headline={scene.headline}
          highlightText={scene.highlightText}
          theme={theme}
          size={72}
          delay={4}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 32, width: "100%", maxWidth: 900 }}>
          {cards.map((card, i) => {
            const s = spring({ frame: Math.max(0, frame - 12 - i * 12), fps, config: SPRING_SNAPPY });
            const checkSpring = spring({ frame: Math.max(0, frame - 22 - i * 12), fps, config: SPRING_BOUNCY });

            return (
              <div
                key={card.title + i}
                style={{
                  backgroundColor: GROVE.offwhite,
                  borderRadius: 30,
                  padding: "32px 36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 28,
                  boxShadow: "0 24px 60px rgba(0,0,0,0.3)",
                  transform: `translateY(${interpolate(s, [0, 1], [64, 0])}px) scale(${interpolate(s, [0, 1], [0.94, 1])})`,
                  opacity: s,
                }}
              >
                {/* Mini UI Icon Thumbnail */}
                <div
                  style={{
                    width: 120,
                    height: 112,
                    borderRadius: 22,
                    backgroundColor: GROVE.mist,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    padding: 16,
                    gap: 10,
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: i === 0 ? 44 : 16,
                      borderRadius: 8,
                      backgroundColor: GROVE.forest,
                    }}
                  />
                  <div style={{ display: "flex", gap: 8 }}>
                    <div style={{ flex: 1, height: 22, borderRadius: 6, backgroundColor: GROVE.emerald }} />
                    <div style={{ flex: 1, height: 22, borderRadius: 6, backgroundColor: GROVE.lime }} />
                  </div>
                </div>

                {/* Card Copy */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                  <div
                    style={{
                      fontFamily: GROVE.fontHeading,
                      fontSize: 40,
                      fontWeight: 800,
                      color: GROVE.forestDeep,
                      lineHeight: 1.1,
                    }}
                  >
                    {card.title}
                  </div>
                  <div
                    style={{
                      fontFamily: GROVE.fontBody,
                      fontSize: 25,
                      fontWeight: 500,
                      color: GROVE.inkMuted,
                    }}
                  >
                    {card.subtitle}
                  </div>
                </div>

                {/* Acid Lime Checkmark */}
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: "50%",
                    backgroundColor: GROVE.lime,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${checkSpring})`,
                    flexShrink: 0,
                  }}
                >
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 13L9.5 17.5L19 7"
                      stroke={GROVE.forestDeep}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 8: Multi-Device Grid (Desktop + Tablet + Mobile wireframes connected by dashed lines)
 */
export const MultiDeviceScene: React.FC<{
  scene: VideoSceneSpec;
  topicBadge?: string;
  brandName?: string;
}> = ({ scene, topicBadge, brandName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "dark";

  const d1 = spring({ frame: Math.max(0, frame - 8), fps, config: SPRING_SMOOTH });
  const d2 = spring({ frame: Math.max(0, frame - 18), fps, config: SPRING_SMOOTH });
  const d3 = spring({ frame: Math.max(0, frame - 26), fps, config: SPRING_SMOOTH });
  const devices = scene.devices?.length ? scene.devices : ["Desktop", "Tablet", "Mobile"];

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
          padding: "260px 64px 170px",
        }}
      >
        <KineticHeadline
          headline={scene.headline}
          highlightText={scene.highlightText}
          theme={theme}
          size={68}
          delay={4}
        />

        {/* Multi-Device Showcase */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40, width: 920 }}>
          {/* Desktop */}
          <div
            style={{
              width: 860,
              height: 410,
              borderRadius: 24,
              backgroundColor: GROVE.offwhite,
              padding: 28,
              boxShadow: "0 28px 70px rgba(0,0,0,0.35)",
              opacity: d1,
              transform: `scale(${interpolate(d1, [0, 1], [0.9, 1])})`,
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <div style={{ display: "flex", gap: 18, flex: 1 }}>
              <div style={{ flex: 1.2, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center" }}>
                <div style={{ width: "85%", height: 22, borderRadius: 11, backgroundColor: GROVE.forest }} />
                <div style={{ width: "65%", height: 16, borderRadius: 8, backgroundColor: "#CBD5CE" }} />
                <div style={{ width: 140, height: 38, borderRadius: 999, backgroundColor: GROVE.lime }} />
              </div>
              <div style={{ flex: 1, borderRadius: 20, background: `linear-gradient(135deg, ${GROVE.forest}, ${GROVE.emerald})` }} />
            </div>
            <div style={{ display: "flex", gap: 14, height: 96 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ flex: 1, borderRadius: 14, backgroundColor: GROVE.mist }} />
              ))}
            </div>
          </div>

          {/* Dashed Connectors */}
          <svg width="620" height="44" viewBox="0 0 620 44">
            <line x1="310" y1="0" x2="140" y2="44" stroke={GROVE.lime} strokeWidth="3" strokeDasharray="8 8" />
            <line x1="310" y1="0" x2="480" y2="44" stroke={GROVE.lime} strokeWidth="3" strokeDasharray="8 8" />
          </svg>

          {/* Tablet + Mobile Row */}
          <div style={{ display: "flex", gap: 44, alignItems: "flex-end" }}>
            {/* Tablet */}
            <div
              style={{
                width: 390,
                height: 360,
                borderRadius: 24,
                backgroundColor: GROVE.offwhite,
                padding: 22,
                opacity: d2,
                transform: `translateY(${interpolate(d2, [0, 1], [40, 0])}px)`,
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              <div style={{ height: 140, borderRadius: 16, background: `linear-gradient(135deg, ${GROVE.forest}, ${GROVE.emerald})` }} />
              <div style={{ display: "flex", gap: 12, flex: 1 }}>
                <div style={{ flex: 1, borderRadius: 12, backgroundColor: GROVE.mist }} />
                <div style={{ flex: 1, borderRadius: 12, backgroundColor: GROVE.mist }} />
              </div>
            </div>

            {/* Mobile */}
            <div
              style={{
                width: 240,
                height: 360,
                borderRadius: 32,
                backgroundColor: GROVE.offwhite,
                border: `8px solid ${GROVE.forestSoft}`,
                padding: 18,
                opacity: d3,
                transform: `translateY(${interpolate(d3, [0, 1], [40, 0])}px)`,
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div style={{ width: 64, height: 10, borderRadius: 999, backgroundColor: GROVE.forest, alignSelf: "center" }} />
              <div style={{ height: 110, borderRadius: 14, backgroundColor: GROVE.forest }} />
              <div style={{ height: 34, borderRadius: 999, backgroundColor: GROVE.lime }} />
              <div style={{ flex: 1, borderRadius: 12, backgroundColor: GROVE.mist }} />
            </div>
          </div>
        </div>

        {/* Footer Device Labels */}
        <div
          style={{
            fontFamily: GROVE.fontBody,
            fontSize: 28,
            fontWeight: 600,
            color: GROVE.lime,
            letterSpacing: "0.08em",
          }}
        >
          {devices.join("  •  ")}
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 9: Digital Presence (Rotating wireframe globe with WWW/grovelabs.id + rising city skyline + pulsing nodes)
 */
export const DigitalPresenceScene: React.FC<{
  scene: VideoSceneSpec;
  topicBadge?: string;
  brandName?: string;
}> = ({ scene, topicBadge, brandName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = scene.theme || "dark";

  const globeSpring = spring({ frame: Math.max(0, frame - 6), fps, config: SPRING_SMOOTH });
  const buildings = [220, 310, 190, 370, 260, 330, 210, 290, 240];
  const globePhase = (frame * 2.5) % 180;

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
          padding: "260px 64px 0",
        }}
      >
        <KineticHeadline
          headline={scene.headline}
          highlightText={scene.highlightText}
          theme={theme}
          size={72}
          delay={4}
        />

        {/* Rotating Wireframe Globe */}
        <div
          style={{
            position: "relative",
            width: 520,
            height: 520,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${globeSpring})`,
            opacity: globeSpring,
          }}
        >
          <svg width="520" height="520" viewBox="0 0 520 520">
            <circle cx="260" cy="260" r="220" fill="rgba(16, 185, 129, 0.08)" stroke={GROVE.lime} strokeWidth="3.5" />
            {/* Latitudes */}
            {[-120, -60, 0, 60, 120].map((dy) => {
              const rx = Math.sqrt(Math.max(0, 220 * 220 - dy * dy));
              return (
                <ellipse
                  key={dy}
                  cx="260"
                  cy={260 + dy}
                  rx={rx}
                  ry={rx * 0.22}
                  fill="none"
                  stroke="rgba(181, 242, 62, 0.4)"
                  strokeWidth="2"
                />
              );
            })}
            {/* Animated Meridians */}
            {[0, 45, 90, 135].map((offset) => {
              const rx = Math.abs(Math.cos(((globePhase + offset) * Math.PI) / 180)) * 220;
              return (
                <ellipse
                  key={offset}
                  cx="260"
                  cy="260"
                  rx={Math.max(8, rx)}
                  ry="220"
                  fill="none"
                  stroke="rgba(181, 242, 62, 0.45)"
                  strokeWidth="2"
                />
              );
            })}
          </svg>
          <div
            style={{
              position: "absolute",
              padding: "16px 38px",
              borderRadius: 999,
              backgroundColor: GROVE.forestDeep,
              border: `3px solid ${GROVE.lime}`,
              fontFamily: GROVE.fontHeading,
              fontSize: 42,
              fontWeight: 800,
              color: GROVE.offwhite,
              letterSpacing: "0.06em",
              boxShadow: "0 0 40px rgba(181, 242, 62, 0.35)",
            }}
          >
            {scene.globeLabel || "grovelabs.id"}
          </div>
        </div>

        {/* Rising City Skyline with Pulsing Signal Nodes */}
        <div
          style={{
            width: 1080,
            height: 440,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: 18,
            padding: "0 48px",
          }}
        >
          {buildings.map((h, i) => {
            const bSpring = spring({ frame: Math.max(0, frame - 10 - i * 3), fps, config: SPRING_SMOOTH });
            const hasSignal = i % 2 === 1;
            const pulse = 0.65 + Math.sin(frame * 0.16 + i) * 0.35;

            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  flex: 1,
                  height: h * bSpring,
                  borderTopLeftRadius: 12,
                  borderTopRightRadius: 12,
                  background: `linear-gradient(180deg, ${GROVE.emeraldDark} 0%, ${GROVE.forest} 100%)`,
                  borderTop: `3px solid ${GROVE.lime}`,
                  padding: "18px 10px",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                  alignContent: "start",
                }}
              >
                {hasSignal && (
                  <div
                    style={{
                      position: "absolute",
                      top: -42,
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      backgroundColor: GROVE.lime,
                      opacity: pulse,
                      boxShadow: `0 0 24px ${GROVE.lime}`,
                    }}
                  />
                )}
                {Array.from({ length: 8 }, (_, w) => (
                  <div
                    key={w}
                    style={{
                      height: 16,
                      borderRadius: 4,
                      backgroundColor: (w + i) % 3 === 0 ? GROVE.lime : "rgba(246,246,242,0.22)",
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
