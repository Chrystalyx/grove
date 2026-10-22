import { useAnimationFrame } from "motion/react";
import { useRef } from "react";
import {
  Logo01,
  Logo02,
  Logo03,
  Logo04,
  Logo05,
  Logo06,
  Logo07,
  Logo08,
} from "@/components/ui/LogoMarquee/logos";
import { Marquee } from "@/components/ui/LogoMarquee/marquee";

const BEAM_DURATION = 14;

const BEAM_LAYERS = [
  { length: 8.0, color: "#9333ea", opacity: 0.22 },
  { length: 6.0, color: "#a855f7", opacity: 0.35 },
  { length: 4.2, color: "#c084fc", opacity: 0.50 },
  { length: 2.4, color: "#fb923c", opacity: 0.75 },
  { length: 1.0, color: "#ffaa40", opacity: 1.00 },
];

const LogoCloud = () => {
  const cardRef = useRef(null);
  const textRef = useRef(null);
  const waveSpanRef = useRef(null);
  const startTimeRef = useRef(null);

  const layerRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];

  useAnimationFrame((time) => {
    if (!(cardRef.current && textRef.current && waveSpanRef.current)) return;

    if (startTimeRef.current === null) {
      startTimeRef.current = time;
    }

    const elapsed = ((time - startTimeRef.current) / 1000) % BEAM_DURATION;
    const headPos = (elapsed / BEAM_DURATION) * 100;

    BEAM_LAYERS.forEach((layer, i) => {
      const rectEl = layerRefs[i].current;
      if (rectEl) {
        const tailPos = headPos - layer.length;
        rectEl.style.strokeDashoffset = `${-tailPos}`;
      }
    });

    const cardRect = cardRef.current.getBoundingClientRect();
    const textRect = textRef.current.getBoundingClientRect();

    const W = cardRect.width;
    const H = cardRect.height;
    const perimeter = 2 * (W + H);

    const textLeft = Math.max(0, textRect.left - cardRect.left);
    const textRight = Math.min(W, textRect.right - cardRect.left);

    const textStartPercent = (textLeft / perimeter) * 100;
    const textEndPercent = (textRight / perimeter) * 100;

    const span = waveSpanRef.current;

    if (headPos >= textStartPercent && headPos <= textEndPercent) {
      const rawT =
        (headPos - textStartPercent) / (textEndPercent - textStartPercent);
      const smoothT = rawT * rawT * (3 - 2 * rawT);
      span.style.backgroundPosition = `${95 - smoothT * 90}% center`;
    } else if (headPos < textStartPercent) {
      span.style.backgroundPosition = "95% center";
    } else if (headPos > textEndPercent && headPos < 50) {
      span.style.backgroundPosition = "5% center";
    } else {
      span.style.backgroundPosition = "95% center";
    }
  });

  return (
    <div className="flex min-h-[240px] items-center justify-center px-4 sm:px-6">
      <div
        className="relative w-full max-w-6xl rounded-2xl border border-zinc-200/90 bg-white px-4 py-8 shadow-xs sm:px-8 sm:py-10"
        ref={cardRef}
      >
        {/* Border Beam Comet */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-visible rounded-[inherit]">
          <svg
            className="pointer-events-none absolute inset-0 size-full overflow-visible rounded-[inherit]"
            xmlns="http://www.w3.org/2000/svg"
          >
            {BEAM_LAYERS.map((layer, i) => (
              <rect
                key={i}
                ref={layerRefs[i]}
                width="100%"
                height="100%"
                rx="16"
                fill="none"
                stroke={layer.color}
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity={layer.opacity}
                pathLength="100"
                strokeDasharray={`${layer.length} ${100 - layer.length}`}
                style={{ strokeDashoffset: 0 }}
              />
            ))}
          </svg>
        </div>

        {/* Centered Heading */}
        <div className="absolute inset-x-0 top-0 z-20 flex -translate-y-1/2 items-center justify-center px-4 sm:px-10">
          <p
            ref={textRef}
            className="bg-white px-4 text-center text-xs font-medium tracking-tight text-zinc-700 select-none sm:text-sm"
          >
            <span
              ref={waveSpanRef}
              style={{
                backgroundImage:
                  "linear-gradient(90deg, currentColor 0%, currentColor 38%, #ffaa40 46%, #9c40ff 50%, #ffaa40 54%, currentColor 62%, currentColor 100%)",
                backgroundSize: "250% 100%",
                backgroundRepeat: "no-repeat",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundPosition: "95% center",
              }}
            >
              Trusted by 1000+ companies{" "}
              <span className="max-sm:hidden">around the world</span>
            </span>
          </p>
        </div>

        {/* Marquee Row */}
        <div className="relative z-20 pt-2 sm:pt-3">
          <div className="flex min-w-0 items-center justify-center">
            <Marquee
              className="mask-x-from-75% [--duration:24s] [&_svg]:mr-14"
              slowOnHover
              slowRate={0.2}
            >
              <Logo01 />
              <Logo02 />
              <Logo03 />
              <Logo04 />
              <Logo05 />
              <Logo06 />
              <Logo07 />
              <Logo08 />
            </Marquee>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogoCloud;
