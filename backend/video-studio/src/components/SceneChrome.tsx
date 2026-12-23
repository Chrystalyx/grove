import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GROVE, SPRING_SNAPPY } from "../theme/groveTheme";
import type { SceneTheme } from "../types";

/**
 * Grove Geometric Leaf-G Vector Brand Mark + Wordmark
 * Renders crisply at any scale without external network requests.
 */
export const GroveBrandMark: React.FC<{
  theme?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  brandName?: string;
}> = ({ theme = "dark", size = "md", brandName = "Grove" }) => {
  const isDark = theme === "dark";
  const iconSize = size === "lg" ? 104 : size === "md" ? 56 : 44;
  const fontSize = size === "lg" ? 64 : size === "md" ? 34 : 26;
  const subSize = size === "lg" ? 20 : size === "md" ? 13 : 11;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size === "lg" ? 20 : 12,
      }}
    >
      <div
        style={{
          width: iconSize,
          height: iconSize,
          borderRadius: size === "lg" ? 28 : 14,
          background: isDark
            ? `linear-gradient(135deg, ${GROVE.lime} 0%, ${GROVE.emerald} 100%)`
            : `linear-gradient(135deg, ${GROVE.forest} 0%, ${GROVE.forestSoft} 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: isDark
            ? "0 12px 34px rgba(181, 242, 62, 0.28)"
            : "0 10px 26px rgba(15, 47, 36, 0.18)",
        }}
      >
        <svg
          width={iconSize * 0.62}
          height={iconSize * 0.62}
          viewBox="0 0 48 48"
          fill="none"
        >
          <path
            d="M24 6C14.06 6 6 14.06 6 24C6 33.94 14.06 42 24 42C32.5 42 39.62 36.1 41.5 28.18H25V21.5H42C41.88 12.92 33.86 6 24 6Z"
            fill={isDark ? GROVE.forestDeep : GROVE.lime}
          />
          <circle
            cx="24"
            cy="24"
            r="4.5"
            fill={isDark ? GROVE.forestSoft : GROVE.eggwhite}
          />
        </svg>
      </div>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.05 }}>
        <span
          style={{
            fontFamily: GROVE.fontHeading,
            fontSize,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: isDark ? GROVE.offwhite : GROVE.forestDeep,
          }}
        >
          {brandName}
        </span>
        <span
          style={{
            fontFamily: GROVE.fontBody,
            fontSize: subSize,
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: isDark ? GROVE.lime : GROVE.emeraldDark,
            marginTop: 2,
          }}
        >
          grovelabs.id
        </span>
      </div>
    </div>
  );
};

/**
 * Animated Background Layer with Grove gradients, subtle dot grid & floating particles
 */
export const SceneBackground: React.FC<{
  theme: SceneTheme;
  showParticles?: boolean;
  showRings?: boolean;
  showSunburst?: boolean;
}> = ({
  theme,
  showParticles = true,
  showRings = false,
  showSunburst = false,
}) => {
  const frame = useCurrentFrame();

  const bgStyle: Record<SceneTheme, string> = {
    dark: `radial-gradient(circle at 50% 28%, ${GROVE.forestSoft} 0%, ${GROVE.forest} 45%, ${GROVE.forestDeep} 100%)`,
    accent: `radial-gradient(circle at 50% 35%, #165B40 0%, ${GROVE.forest} 55%, ${GROVE.forestDeep} 100%)`,
    light: `radial-gradient(circle at 25% 18%, ${GROVE.eggwhite} 0%, ${GROVE.offwhite} 55%, ${GROVE.mist} 100%)`,
  };

  // Deterministic floating particles
  const particles = React.useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: ((i * 197 + 83) % 980) + 50,
        y: ((i * 271 + 119) % 1760) + 80,
        r: 3 + (i % 4) * 2.2,
        speed: 0.45 + (i % 5) * 0.18,
        phase: i * 0.9,
      })),
    []
  );

  const ringRot = frame * 0.35;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: bgStyle[theme],
        overflow: "hidden",
      }}
    >
      {/* Subtle architectural grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            theme === "light"
              ? "radial-gradient(rgba(15,47,36,0.06) 1.5px, transparent 1.5px)"
              : "radial-gradient(rgba(181,242,62,0.08) 1.5px, transparent 1.5px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Ambient top/bottom glow */}
      {theme !== "light" && (
        <div
          style={{
            position: "absolute",
            width: 820,
            height: 820,
            borderRadius: "50%",
            left: "50%",
            top: "42%",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(181,242,62,0.12) 0%, rgba(16,185,129,0.05) 45%, transparent 72%)",
          }}
        />
      )}

      {/* Radial Sunburst */}
      {showSunburst && (
        <div
          style={{
            position: "absolute",
            width: 2400,
            height: 2400,
            left: "50%",
            top: "50%",
            transform: `translate(-50%, -50%) rotate(${frame * 0.4}deg)`,
            background:
              "repeating-conic-gradient(from 0deg, rgba(181,242,62,0.09) 0deg 12deg, transparent 12deg 24deg)",
          }}
        />
      )}

      {/* Concentric Rings */}
      {showRings && (
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, opacity: 0.35 }}
        >
          {[220, 340, 460].map((radius, idx) => (
            <circle
              key={radius}
              cx="540"
              cy="880"
              r={radius + Math.sin(frame * 0.05 + idx) * 8}
              fill="none"
              stroke={theme === "light" ? GROVE.forest : GROVE.lime}
              strokeWidth={idx === 1 ? 2 : 1.5}
              strokeDasharray={idx === 1 ? "18 14" : "none"}
              transform={`rotate(${ringRot * (idx % 2 === 0 ? 1 : -1)} 540 880)`}
            />
          ))}
        </svg>
      )}

      {/* Floating Particles */}
      {showParticles &&
        particles.map((p, i) => {
          const dy = Math.sin(frame * 0.04 * p.speed + p.phase) * 26;
          const opacity =
            theme === "light"
              ? 0.14 + Math.sin(frame * 0.05 + p.phase) * 0.06
              : 0.22 + Math.sin(frame * 0.05 + p.phase) * 0.15;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: p.x,
                top: p.y + dy,
                width: p.r * 2,
                height: p.r * 2,
                borderRadius: "50%",
                backgroundColor:
                  i % 3 === 0
                    ? GROVE.lime
                    : theme === "light"
                      ? GROVE.emerald
                      : GROVE.offwhite,
                opacity,
              }}
            />
          );
        })}
    </div>
  );
};

/**
 * Top Header Bar (Logo top-left + Topic Pill top-right, matching reference style)
 */
export const SceneTopBar: React.FC<{
  theme: SceneTheme;
  topicBadge?: string;
  brandName?: string;
}> = ({ theme, topicBadge, brandName = "Grove" }) => {
  const isLight = theme === "light";
  return (
    <div
      style={{
        position: "absolute",
        top: 76,
        left: 64,
        right: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 10,
      }}
    >
      <GroveBrandMark theme={isLight ? "light" : "dark"} size="sm" brandName={brandName} />
      {topicBadge && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 24px",
            borderRadius: 999,
            backgroundColor: isLight ? GROVE.forest : "rgba(181, 242, 62, 0.14)",
            border: isLight
              ? "none"
              : "1.5px solid rgba(181, 242, 62, 0.35)",
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: GROVE.lime,
            }}
          />
          <span
            style={{
              fontFamily: GROVE.fontBody,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: GROVE.offwhite,
            }}
          >
            {topicBadge}
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * Animated Pill CTA / Badge
 */
export const PillBadge: React.FC<{
  text: string;
  tone?: "lime" | "dark" | "outline-dark" | "outline-light";
  delay?: number;
}> = ({ text, tone = "lime", delay = 14 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: Math.max(0, frame - delay), fps, config: SPRING_SNAPPY });

  const styles: Record<string, React.CSSProperties> = {
    lime: {
      backgroundColor: GROVE.lime,
      color: GROVE.forestDeep,
      border: "none",
      boxShadow: "0 14px 36px rgba(181, 242, 62, 0.32)",
    },
    dark: {
      backgroundColor: GROVE.forest,
      color: GROVE.offwhite,
      border: "none",
      boxShadow: "0 14px 36px rgba(11, 31, 23, 0.25)",
    },
    "outline-dark": {
      backgroundColor: "rgba(11, 31, 23, 0.45)",
      color: GROVE.offwhite,
      border: "2px solid rgba(181, 242, 62, 0.45)",
    },
    "outline-light": {
      backgroundColor: "rgba(255, 255, 255, 0.85)",
      color: GROVE.forestDeep,
      border: `2px solid ${GROVE.borderLight}`,
    },
  };

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "18px 42px",
        borderRadius: 999,
        fontFamily: GROVE.fontBody,
        fontSize: 28,
        fontWeight: 700,
        letterSpacing: "0.04em",
        transform: `scale(${interpolate(s, [0, 1], [0.82, 1])}) translateY(${interpolate(s, [0, 1], [24, 0])}px)`,
        opacity: s,
        ...styles[tone],
      }}
    >
      {text}
    </div>
  );
};

/**
 * Animated Kinetic Headline (Headline + optional Lime Highlight continuation)
 */
export const KineticHeadline: React.FC<{
  headline: string;
  highlightText?: string;
  theme: SceneTheme;
  size?: number;
  align?: "center" | "left";
  delay?: number;
}> = ({
  headline,
  highlightText,
  theme,
  size = 66,
  align = "center",
  delay = 4,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s1 = spring({ frame: Math.max(0, frame - delay), fps, config: SPRING_SNAPPY });
  const s2 = spring({ frame: Math.max(0, frame - delay - 7), fps, config: SPRING_SNAPPY });

  const isLight = theme === "light";

  return (
    <div
      style={{
        textAlign: align,
        fontFamily: GROVE.fontHeading,
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.12,
        letterSpacing: "-0.03em",
        maxWidth: 940,
      }}
    >
      <div
        style={{
          color: isLight ? GROVE.forestDeep : GROVE.offwhite,
          opacity: s1,
          transform: `translateY(${interpolate(s1, [0, 1], [36, 0])}px)`,
        }}
      >
        {headline}
      </div>
      {highlightText && (
        <div
          style={{
            color: isLight ? GROVE.emeraldDark : GROVE.lime,
            opacity: s2,
            transform: `translateY(${interpolate(s2, [0, 1], [36, 0])}px) scale(${interpolate(s2, [0, 1], [0.92, 1])})`,
            textShadow: isLight ? "none" : "0 8px 30px rgba(181, 242, 62, 0.25)",
          }}
        >
          {highlightText}
        </div>
      )}
    </div>
  );
};
