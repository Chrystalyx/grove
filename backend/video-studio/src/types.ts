export type SceneType =
  | "hook_title"
  | "problem_illustration"
  | "browser_mockup"
  | "brand_reveal"
  | "clock_process"
  | "responsive_showcase"
  | "feature_cards"
  | "multi_device"
  | "digital_presence"
  | "objection_buster"
  | "sunburst_spotlight"
  | "kinetic_closing"
  | "outro_cta";

export type SceneTheme = "dark" | "light" | "accent";

export interface FeatureCardItem {
  title: string;
  subtitle: string;
  icon?: "home" | "layers" | "user" | "code" | "shield" | "zap";
}

export interface VideoSceneSpec {
  id: string;
  type: SceneType;
  theme?: SceneTheme;
  headline: string;
  highlightText?: string;
  subheadline?: string;
  pillText?: string;
  topBadge?: string;
  footnote?: string;
  voiceover?: string;
  /** Exact duration in frames (computed from VO audio + padding) */
  durationInFrames: number;
  /** Offset in frames from start of video */
  startFrame?: number;
  /** Scene-specific structured fields */
  badgeCenter?: string; // e.g. "3-4 MINGGU" or "100% IP" for clock_process
  steps?: string[]; // e.g. ["Discovery", "Design", "Launch"]
  cards?: FeatureCardItem[]; // for feature_cards
  devices?: string[]; // e.g. ["Desktop", "Tablet", "Mobile"]
  globeLabel?: string; // e.g. "grovelabs.id"
  objections?: string[]; // e.g. ["Nanti dulu...", "Besok saja...", "Bulan depan..."]
  floatingWords?: string[]; // e.g. ["lama", "ribet", "mahal"]
  storefrontLabel?: string; // e.g. "BISNIS ANDA"
  lines?: string[]; // for kinetic_closing word/line reveal
}

export interface GroveVideoProps {
  title: string;
  brandName?: string;
  brandDomain?: string;
  topicBadge?: string;
  fps: number;
  width: number;
  height: number;
  totalDurationInFrames: number;
  audioSrc?: string; // Mastered audio file URL/path (VO + BGM + SFX)
  showSubtitles?: boolean;
  scenes: VideoSceneSpec[];
}
