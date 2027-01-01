import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface VirtualOfficeShowcaseProps {
  audioSrc?: string;
}

const COLORS = {
  bg: "#091712",
  surface: "#0f241c",
  card: "#132e24",
  border: "rgba(163, 230, 53, 0.24)",
  borderSubtle: "rgba(255, 255, 255, 0.12)",
  lime: "#a3e635",
  emerald: "#10b981",
  text: "#f8faf8",
  muted: "rgba(248, 250, 248, 0.7)",
};

const FONT_HEADING = "'Outfit', 'Inter', system-ui, sans-serif";
const FONT_BODY = "'Lexend', 'Inter', system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Consolas', monospace";

const BackgroundGrid: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.bg, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage:
          "linear-gradient(to right, rgba(163,230,53,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(163,230,53,0.05) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: -180,
        right: -120,
        width: 560,
        height: 560,
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(163,230,53,0.18) 0%, rgba(16,185,129,0.06) 45%, transparent 72%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: -200,
        left: -140,
        width: 520,
        height: 520,
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 70%)",
      }}
    />
  </AbsoluteFill>
);

/* --------------------------- Scene 1: Opening Hook --------------------------- */
const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const subOpacity = interpolate(frame, [14, 30], [0, 1], { extrapolateRight: "clamp" });
  const subY = interpolate(frame, [14, 30], [18, 0], { extrapolateRight: "clamp" });
  const chips = [
    "Phaser 4 2D Engine",
    "Socket.IO Multiplayer",
    "7 Autonomous AI Agents",
    "24 Modular Skills",
  ];

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 90px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 16,
          letterSpacing: "0.22em",
          color: COLORS.lime,
          textTransform: "uppercase",
          marginBottom: 20,
          opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        GROVELABS STUDIO · BUILT WITH AI
      </div>

      <h1
        style={{
          fontFamily: FONT_HEADING,
          fontSize: 78,
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
          color: COLORS.text,
          margin: 0,
          transform: `translateY(${(1 - titleSpring) * 30}px) scale(${0.96 + titleSpring * 0.04})`,
          opacity: titleSpring,
        }}
      >
        Virtual Office{" "}
        <span
          style={{
            color: COLORS.bg,
            backgroundColor: COLORS.lime,
            padding: "2px 18px",
            borderRadius: 14,
            display: "inline-block",
          }}
        >
          Agentic AI
        </span>
      </h1>

      <p
        style={{
          fontFamily: FONT_BODY,
          fontSize: 24,
          lineHeight: 1.45,
          color: COLORS.muted,
          maxWidth: 860,
          marginTop: 24,
          opacity: subOpacity,
          transform: `translateY(${subY}px)`,
        }}
      >
        Built outside my core UI/UX focus: a real-time 2D multiplayer office
        inhabited by autonomous AI teammates executing live backend workflows.
      </p>

      <div
        style={{
          display: "flex",
          gap: 14,
          marginTop: 34,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {chips.map((chip, idx) => {
          const delay = 22 + idx * 6;
          const s = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 15 } });
          return (
            <div
              key={chip}
              style={{
                fontFamily: FONT_MONO,
                fontSize: 15,
                color: COLORS.text,
                backgroundColor: COLORS.card,
                border: `1px solid ${COLORS.border}`,
                padding: "10px 18px",
                borderRadius: 999,
                opacity: s,
                transform: `translateY(${(1 - s) * 14}px)`,
              }}
            >
              {chip}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------ Reusable Real Screenshot Showcase Scene ------------------ */
interface ScreenshotSceneProps {
  stepLabel: string;
  title: string;
  subtitle: string;
  imagePath: string;
  urlLabel: string;
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
}

const ScreenshotScene: React.FC<ScreenshotSceneProps> = ({
  stepLabel,
  title,
  subtitle,
  imagePath,
  urlLabel,
  durationInFrames,
  zoomFrom = 1.0,
  zoomTo = 1.06,
  panXFrom = 0,
  panXTo = -10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const exitOpacity = interpolate(
    frame,
    [durationInFrames - 12, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, durationInFrames], [panXFrom, panXTo], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        padding: "34px 52px 38px 52px",
        display: "flex",
        flexDirection: "column",
        opacity: exitOpacity,
      }}
    >
      {/* Top Editorial Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 18,
          opacity: enter,
          transform: `translateY(${(1 - enter) * 14}px)`,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 13,
              color: COLORS.lime,
              letterSpacing: "0.16em",
              marginBottom: 4,
            }}
          >
            {stepLabel}
          </div>
          <div
            style={{
              fontFamily: FONT_HEADING,
              fontSize: 32,
              fontWeight: 800,
              color: COLORS.text,
              lineHeight: 1.1,
            }}
          >
            {title}
          </div>
        </div>
        <div
          style={{
            fontFamily: FONT_BODY,
            fontSize: 16,
            color: COLORS.muted,
            maxWidth: 460,
            textAlign: "right",
            lineHeight: 1.35,
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* Framed Real UI Screenshot with Subtle Ken Burns Motion */}
      <div
        style={{
          flex: 1,
          borderRadius: 22,
          overflow: "hidden",
          border: `1.5px solid ${COLORS.border}`,
          backgroundColor: "#0c0e12",
          boxShadow: "0 28px 70px rgba(0, 0, 0, 0.55)",
          display: "flex",
          flexDirection: "column",
          transform: `translateY(${(1 - enter) * 24}px) scale(${0.97 + enter * 0.03})`,
          opacity: enter,
        }}
      >
        {/* Minimal Browser Top Bar */}
        <div
          style={{
            height: 36,
            backgroundColor: "#14171c",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", gap: 7 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#ff5f56" }} />
            <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#ffbd2e" }} />
            <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#27c93f" }} />
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 12,
              color: "rgba(255,255,255,0.65)",
              backgroundColor: "rgba(255,255,255,0.06)",
              padding: "3px 16px",
              borderRadius: 999,
            }}
          >
            {urlLabel}
          </div>
          <div style={{ width: 44 }} />
        </div>

        {/* Real Captured UI Viewport */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden", backgroundColor: "#0b0d10" }}>
          <Img
            src={staticFile(imagePath)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center top",
              transform: `scale(${scale}) translateX(${panX}px)`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* --------------------------- Scene 5: Outro Slate ---------------------------- */
const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: "0 100px",
      }}
    >
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 15,
          color: COLORS.lime,
          letterSpacing: "0.2em",
          marginBottom: 18,
          opacity: s,
        }}
      >
        PUNCHING ABOVE MY WEIGHT WITH AI
      </div>
      <h2
        style={{
          fontFamily: FONT_HEADING,
          fontSize: 60,
          fontWeight: 800,
          lineHeight: 1.1,
          color: COLORS.text,
          margin: 0,
          transform: `scale(${0.95 + s * 0.05})`,
          opacity: s,
        }}
      >
        From UI/UX Design to
        <br />
        <span style={{ color: COLORS.lime }}>Full-Stack Agentic Systems</span>
      </h2>
      <div
        style={{
          marginTop: 34,
          fontFamily: FONT_MONO,
          fontSize: 20,
          color: COLORS.bg,
          backgroundColor: COLORS.lime,
          padding: "12px 30px",
          borderRadius: 999,
          fontWeight: 700,
          opacity: interpolate(frame, [14, 28], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        GroveLabs Virtual Office · grovelabs.id
      </div>
    </AbsoluteFill>
  );
};

export const VirtualOfficeShowcase: React.FC<VirtualOfficeShowcaseProps> = ({ audioSrc }) => {
  return (
    <AbsoluteFill>
      <BackgroundGrid />
      {audioSrc ? <Audio src={audioSrc} volume={0.25} /> : null}

      <Sequence from={0} durationInFrames={95}>
        <SceneHook />
      </Sequence>

      <Sequence from={95} durationInFrames={140}>
        <ScreenshotScene
          stepLabel="01 / LIVE 2D PHASER OFFICE"
          title="Multiplayer Pixel-Art Virtual Office"
          subtitle="Real-time Socket.IO presence, custom avatars, and autonomous AI teammates moving across rooms."
          imagePath="vo-showcase/floor.png"
          urlLabel="grovelabs.id/admin/virtual-office"
          durationInFrames={140}
          zoomFrom={1.0}
          zoomTo={1.06}
          panXFrom={0}
          panXTo={-8}
        />
      </Sequence>

      <Sequence from={235} durationInFrames={130}>
        <ScreenshotScene
          stepLabel="02 / AGENTIC AI WORKFORCE"
          title="7 Autonomous Agents & 24 Modular Skills"
          subtitle="Role-scoped tools, 9Router orchestration, and Telegram bot bridge (@GroveTechBot)."
          imagePath="vo-showcase/ai-team.png"
          urlLabel="grovelabs.id/admin/virtual-office · AI Workforce"
          durationInFrames={130}
          zoomFrom={1.01}
          zoomTo={1.06}
          panXFrom={6}
          panXTo={-6}
        />
      </Sequence>

      <Sequence from={365} durationInFrames={125}>
        <ScreenshotScene
          stepLabel="03 / @MENTION ORCHESTRATION"
          title="Multi-Step Tool Execution in Live Chat"
          subtitle="Mention any AI teammate to query tasks, draft CMS blogs, or trigger Remotion video pipelines."
          imagePath="vo-showcase/chat.png"
          urlLabel="grovelabs.id/admin/virtual-office · Office Chat"
          durationInFrames={125}
          zoomFrom={1.0}
          zoomTo={1.05}
          panXFrom={-6}
          panXTo={6}
        />
      </Sequence>

      <Sequence from={490} durationInFrames={110}>
        <SceneOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
