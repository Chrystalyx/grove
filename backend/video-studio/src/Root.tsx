import React from "react";
import { Composition } from "remotion";
import { GroveExplainerVideo } from "./GroveExplainerVideo";
import { VirtualOfficeShowcase } from "./VirtualOfficeShowcase";
import type { GroveVideoProps } from "./types";

const DEFAULT_PROPS: GroveVideoProps = {
  title: "Grove Motion Explainer",
  brandName: "Grove",
  brandDomain: "grovelabs.id",
  topicBadge: "WEB & APP STUDIO",
  fps: 30,
  width: 720,
  height: 1280,
  totalDurationInFrames: 180,
  showSubtitles: false,
  scenes: [
    {
      id: "s1",
      type: "hook_title",
      theme: "dark",
      headline: "WEBSITE BISNIS",
      highlightText: "SIAP TAMPIL?",
      pillText: "GROVE DIGITAL STUDIO",
      durationInFrames: 90,
    },
    {
      id: "s2",
      type: "outro_cta",
      theme: "light",
      headline: "Bangun Produk Digital Anda",
      pillText: "grovelabs.id",
      durationInFrames: 90,
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GroveExplainer"
        component={GroveExplainerVideo}
        durationInFrames={DEFAULT_PROPS.totalDurationInFrames}
        fps={DEFAULT_PROPS.fps}
        width={DEFAULT_PROPS.width}
        height={DEFAULT_PROPS.height}
        defaultProps={DEFAULT_PROPS}
        calculateMetadata={({ props }) => {
          const p = props as GroveVideoProps;
          const computedFrames =
            p.totalDurationInFrames ||
            (p.scenes || []).reduce((sum, s) => sum + Math.max(24, Math.round(s.durationInFrames || 90)), 0) ||
            180;
          return {
            durationInFrames: Math.max(30, Math.round(computedFrames)),
            fps: p.fps || 30,
            width: p.width || 720,
            height: p.height || 1280,
          };
        }}
      />
      <Composition
        id="VirtualOfficeShowcase"
        component={VirtualOfficeShowcase}
        durationInFrames={600}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{}}
      />
    </>
  );
};
