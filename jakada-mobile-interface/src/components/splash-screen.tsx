import { useEffect, useState, useRef, } from "react";
import type { FC, CSSProperties } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type CornerPosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";

interface GlitchTextResult {
  display: string;
  done: boolean;
}

interface CornerBracketProps {
  position: CornerPosition;
}

interface RadarRingProps {
  delay: number;
  size: number;
}

interface StatusLineProps {
  text: string;
  delay: number;
}

interface SplashScreenProps {
  onComplete?: () => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const GLITCH_CHARS = "!@#$%^&*<>?/|\\[]{}~`XZQVK01#$_-+=";

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useGlitchText(
  finalText: string,
  duration = 1800,
  startDelay = 400
): GlitchTextResult {
  const [display, setDisplay] = useState<string>("");
  const [done, setDone] = useState<boolean>(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const totalFrames = 28;
      let frame = 0;
      const interval = setInterval(() => {
        frame++;
        const progress = frame / totalFrames;
        const revealed = Math.floor(progress * finalText.length);
        let result = finalText.slice(0, revealed);
        for (let i = revealed; i < finalText.length; i++) {
          result += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        }
        setDisplay(result);
        if (frame >= totalFrames) {
          clearInterval(interval);
          setDisplay(finalText);
          setDone(true);
        }
      }, duration / totalFrames);
      return () => clearInterval(interval);
    }, startDelay);
    return () => clearTimeout(timeout);
  }, [finalText, duration, startDelay]);

  return { display, done };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const ScanLine: FC = () => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background:
        "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,100,0.015) 2px, rgba(0,255,100,0.015) 4px)",
      pointerEvents: "none",
      zIndex: 2,
    }}
  />
);

const NoiseOverlay: FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let animId: number;
    const draw = (): void => {
      const imageData = ctx.createImageData(canvas.width, canvas.height);
      for (let i = 0; i < imageData.data.length; i += 4) {
        const v = Math.random() < 0.04 ? Math.floor(Math.random() * 60) : 0;
        imageData.data[i] = 0;
        imageData.data[i + 1] = v;
        imageData.data[i + 2] = 0;
        imageData.data[i + 3] = Math.floor(v * 1.5);
      }
      ctx.putImageData(imageData, 0, 0);
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 3,
        opacity: 0.6,
      }}
    />
  );
};

const CornerBracket: FC<CornerBracketProps> = ({ position }) => {
  const size = 28;
  const thickness = 2;
  const color = "#00ff64";

  const positionStyles: Record<CornerPosition, CSSProperties> = {
    "top-left":     { top: 24, left: 24 },
    "top-right":    { top: 24, right: 24, transform: "scaleX(-1)" },
    "bottom-left":  { bottom: 24, left: 24, transform: "scaleY(-1)" },
    "bottom-right": { bottom: 24, right: 24, transform: "scale(-1,-1)" },
  };

  return (
    <div
      style={{
        position: "absolute",
        width: size,
        height: size,
        ...positionStyles[position],
        zIndex: 10,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: thickness,
          background: color,
          boxShadow: `0 0 8px ${color}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: thickness,
          height: size,
          background: color,
          boxShadow: `0 0 8px ${color}`,
        }}
      />
    </div>
  );
};

const HexGrid: FC = () => {
  const hexes = Array.from<undefined>({ length: 42 });
  return (
    <svg
      viewBox="0 0 420 420"
      style={{
        position: "absolute",
        bottom: -60,
        right: -60,
        width: 340,
        height: 340,
        opacity: 0.07,
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      {hexes.map((_, i) => {
        const col = i % 7;
        const row = Math.floor(i / 7);
        const cx = col * 60 + (row % 2 === 0 ? 0 : 30) + 30;
        const cy = row * 52 + 30;
        return (
          <polygon
            key={i}
            points="26,0 52,15 52,45 26,60 0,45 0,15"
            transform={`translate(${cx - 26},${cy - 30})`}
            fill="none"
            stroke="#00ff64"
            strokeWidth="0.8"
          />
        );
      })}
    </svg>
  );
};

const RadarRing: FC<RadarRingProps> = ({ delay, size }) => (
  <div
    style={{
      position: "absolute",
      width: size,
      height: size,
      borderRadius: "50%",
      border: "1px solid rgba(0,255,100,0.5)",
      animation: `radarPulse 3s ease-out ${delay}s infinite`,
      pointerEvents: "none",
      zIndex: 1,
    }}
  />
);

const StatusLine: FC<StatusLineProps> = ({ text, delay }) => {
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  if (!visible) return <div style={{ height: 18 }} />;

  return (
    <div
      style={{
        fontFamily: "'Share Tech Mono', monospace",
        fontSize: 10,
        color: "rgba(0,255,100,0.5)",
        letterSpacing: "0.15em",
        marginBottom: 4,
        animation: "fadeIn 0.3s ease",
      }}
    >
      {text}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const SplashScreen: FC<SplashScreenProps> = ({ onComplete }) => {
  const titleGlitch = useGlitchText("JAKADA", 1600, 600);
  const [showSub, setShowSub]           = useState<boolean>(false);
  const [showStatus, setShowStatus]     = useState<boolean>(false);
  const [bootProgress, setBootProgress] = useState<number>(0);
  const [glitchActive, setGlitchActive] = useState<boolean>(false);
  const [shimmer, setShimmer]           = useState<boolean>(false);

  // Sequence subtitle + status after title resolves
  useEffect(() => {
    if (!titleGlitch.done) return;
    const t1 = setTimeout(() => setShimmer(true), 100);
    const t2 = setTimeout(() => setShowSub(true), 500);
    const t3 = setTimeout(() => setShowStatus(true), 900);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [titleGlitch.done]);

  // Boot progress counter
  useEffect(() => {
    if (!showStatus) return;
    let val = 0;
    const iv = setInterval(() => {
      val += Math.floor(Math.random() * 8) + 3;
      if (val >= 100) {
        val = 100;
        clearInterval(iv);
        if (onComplete) setTimeout(onComplete, 600);
      }
      setBootProgress(val);
    }, 80);
    return () => clearInterval(iv);
  }, [showStatus, onComplete]);

  // Periodic glitch bursts on the title
  useEffect(() => {
    if (!titleGlitch.done) return;
    const fire = (): void => {
      setGlitchActive(true);
      setTimeout(() => setGlitchActive(false), 180);
    };
    const iv = setInterval(fire, 2200 + Math.random() * 800);
    return () => clearInterval(iv);
  }, [titleGlitch.done]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Rajdhani:wght@300;600;700&display=swap');

        @keyframes radarPulse {
          0%   { transform: scale(0.3); opacity: 0.8; }
          100% { transform: scale(2.8); opacity: 0; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes glitchH {
          0%   { clip-path: inset(10% 0 80% 0); transform: translate(-4px, 0); }
          20%  { clip-path: inset(60% 0 20% 0); transform: translate(4px, 0); }
          40%  { clip-path: inset(30% 0 50% 0); transform: translate(-2px, 0); }
          60%  { clip-path: inset(80% 0 5%  0); transform: translate(3px, 0); }
          80%  { clip-path: inset(5%  0 70% 0); transform: translate(-1px, 0); }
          100% { clip-path: inset(0 0 0 0);     transform: translate(0, 0); }
        }
        @keyframes scanH {
          0%   { top: -10%; }
          100% { top: 110%; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @keyframes shimmerTitle {
          0%   { text-shadow: 0 0 12px rgba(0,255,100,0.6), 0 0 40px rgba(0,255,100,0.2); }
          50%  { text-shadow: 0 0 24px rgba(0,255,100,0.9), 0 0 80px rgba(0,255,100,0.4), 0 0 2px #fff; }
          100% { text-shadow: 0 0 12px rgba(0,255,100,0.6), 0 0 40px rgba(0,255,100,0.2); }
        }
        .jakada-glitch-layer {
          position: absolute;
          top: 0; left: 0; right: 0;
          color: #00ff64;
          animation: glitchH 0.18s steps(1) forwards;
        }
        .jakada-glitch-layer-r {
          color: #ff0050;
          mix-blend-mode: screen;
        }
      `}</style>

      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "#060a07",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          fontFamily: "'Share Tech Mono', monospace",
        }}
      >
        {/* Background layers */}
        <ScanLine />
        <NoiseOverlay />
        <HexGrid />

        {/* Radar rings */}
        <div
          style={{
            position: "absolute",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            inset: 0,
            zIndex: 1,
          }}
        >
          <RadarRing size={120} delay={0} />
          <RadarRing size={120} delay={1} />
          <RadarRing size={120} delay={2} />
        </div>

        {/* Horizontal scan line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            height: 1,
            background:
              "linear-gradient(90deg, transparent, rgba(0,255,100,0.6) 40%, rgba(0,255,100,0.6) 60%, transparent)",
            boxShadow: "0 0 8px rgba(0,255,100,0.4)",
            animation: "scanH 4s linear infinite",
            zIndex: 4,
            pointerEvents: "none",
          }}
        />

        {/* Corner brackets */}
        <CornerBracket position="top-left" />
        <CornerBracket position="top-right" />
        <CornerBracket position="bottom-left" />
        <CornerBracket position="bottom-right" />

        {/* Top status bar */}
        <div
          style={{
            position: "absolute",
            top: 52,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "space-between",
            padding: "0 52px",
            fontSize: 9,
            color: "rgba(0,255,100,0.4)",
            letterSpacing: "0.2em",
            zIndex: 10,
          }}
        >
          <span>SYS//BOOT</span>
          <span style={{ animation: "blink 1.2s step-start infinite" }}>▮</span>
          <span>NGA-PTS-01</span>
        </div>

        {/* Main content */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Crosshair icon */}
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            style={{
              marginBottom: 20,
              opacity: titleGlitch.done ? 1 : 0.4,
              transition: "opacity 0.6s",
            }}
          >
            <circle cx="24" cy="24" r="16" fill="none" stroke="#00ff64" strokeWidth="1" opacity="0.5" />
            <circle cx="24" cy="24" r="4" fill="#00ff64" opacity="0.8" />
            <line x1="24" y1="2"  x2="24" y2="12" stroke="#00ff64" strokeWidth="1.5" />
            <line x1="24" y1="36" x2="24" y2="46" stroke="#00ff64" strokeWidth="1.5" />
            <line x1="2"  y1="24" x2="12" y2="24" stroke="#00ff64" strokeWidth="1.5" />
            <line x1="36" y1="24" x2="46" y2="24" stroke="#00ff64" strokeWidth="1.5" />
            <circle cx="24" cy="24" r="22" fill="none" stroke="#00ff64" strokeWidth="0.5" strokeDasharray="4 6" opacity="0.3" />
          </svg>

          {/* JAKADA title */}
          <div style={{ position: "relative", marginBottom: 18 }}>
            <div
              style={{
                fontFamily: "'Rajdhani', sans-serif",
                fontWeight: 700,
                fontSize: "clamp(52px, 16vw, 76px)",
                color: "#00ff64",
                letterSpacing: "0.25em",
                lineHeight: 1,
                textShadow: shimmer
                  ? "0 0 12px rgba(0,255,100,0.6), 0 0 40px rgba(0,255,100,0.2)"
                  : "none",
                animation: shimmer ? "shimmerTitle 3s ease-in-out infinite" : "none",
                position: "relative",
              }}
            >
              {titleGlitch.display || "\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0"}

              {glitchActive && (
                <>
                  <div
                    className="jakada-glitch-layer"
                    style={{ transform: "translate(-3px,0)" }}
                  >
                    {titleGlitch.display}
                  </div>
                  <div
                    className="jakada-glitch-layer jakada-glitch-layer-r"
                    style={{ transform: "translate(3px,0)" }}
                  >
                    {titleGlitch.display}
                  </div>
                </>
              )}
            </div>

            {/* Underline */}
            <div
              style={{
                height: 1,
                background: "linear-gradient(90deg, transparent, #00ff64, transparent)",
                marginTop: 6,
                opacity: shimmer ? 0.7 : 0,
                transition: "opacity 0.6s",
              }}
            />
          </div>

          {/* Two-line description */}
          {showSub && (
            <div
              style={{
                textAlign: "center",
                animation: "fadeIn 0.5s ease",
                marginBottom: 36,
              }}
            >
              <div
                style={{
                  fontFamily: "'Rajdhani', sans-serif",
                  fontWeight: 300,
                  fontSize: 13,
                  color: "rgba(0,255,100,0.75)",
                  letterSpacing: "0.35em",
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                Crisis Verified. Lives Protected.
              </div>
              <div
                style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: 10,
                  color: "rgba(0,255,100,0.4)",
                  letterSpacing: "0.2em",
                }}
              >
                REAL-TIME THREAT CONSENSUS ENGINE // PLT-STATE
              </div>
            </div>
          )}

          {/* Boot status + progress */}
          {showStatus && (
            <div style={{ width: 240, animation: "fadeIn 0.4s ease" }}>
              <StatusLine text="> GEOFENCE MODULE.......... OK" delay={0}   />
              <StatusLine text="> CONSENSUS ENGINE......... OK" delay={200} />
              <StatusLine text="> ENCRYPTION LAYER......... OK" delay={400} />
              <StatusLine text="> ESTABLISHING SECURE LINK..." delay={600} />

              <div style={{ marginTop: 14 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 9,
                    color: "rgba(0,255,100,0.4)",
                    marginBottom: 5,
                    letterSpacing: "0.15em",
                  }}
                >
                  <span>BOOT SEQUENCE</span>
                  <span>{bootProgress}%</span>
                </div>
                <div
                  style={{
                    height: 2,
                    background: "rgba(0,255,100,0.1)",
                    borderRadius: 1,
                    overflow: "hidden",
                    boxShadow: "inset 0 0 4px rgba(0,255,100,0.1)",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${bootProgress}%`,
                      background: "linear-gradient(90deg, #00cc50, #00ff64)",
                      boxShadow: "0 0 8px #00ff64",
                      transition: "width 0.08s linear",
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom classification bar */}
        <div
          style={{
            position: "absolute",
            bottom: 44,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            gap: 24,
            fontSize: 8,
            color: "rgba(0,255,100,0.25)",
            letterSpacing: "0.25em",
            fontFamily: "'Share Tech Mono', monospace",
            zIndex: 10,
          }}
        >
          <span>CLASSIFIED</span>
          <span>•</span>
          <span>PLATEAU STATE OPERATIONS</span>
          <span>•</span>
          <span>RESTRICTED</span>
        </div>
      </div>
    </>
  );
};

export default SplashScreen;