import React, { useState, useEffect, useRef, useCallback } from 'react';
import LetterGlitch from './LetterGlitch';

type Phase = 'pre-boot' | 'boot' | 'blast';

interface LoadingScreenProps {
  onComplete: () => void;
}

// ── Matrix Rain Canvas ──────────────────────────────────────────────────────
const MatrixRain: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const dropsRef = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const FONT_SIZE = 14;
    const CHARS =
      'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF@#$%';

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const cols = Math.floor(canvas.width / FONT_SIZE);
      dropsRef.current = Array.from({ length: cols }, () =>
        Math.floor(Math.random() * (canvas.height / FONT_SIZE))
      );
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${FONT_SIZE}px monospace`;
      const drops = dropsRef.current;

      for (let i = 0; i < drops.length; i++) {
        const char = CHARS[Math.floor(Math.random() * CHARS.length)];
        const bright = Math.random() > 0.95;
        ctx.fillStyle = bright ? '#ffffff' : '#00ff41';
        ctx.fillText(char, i * FONT_SIZE, drops[i] * FONT_SIZE);

        if (drops[i] * FONT_SIZE > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
      }}
    />
  );
};

// ── Padlock SVG ─────────────────────────────────────────────────────────────
const PadlockSVG: React.FC<{ animate: boolean }> = ({ animate }) => (
  <svg
    viewBox="0 0 120 160"
    width="120"
    height="160"
    style={{
      filter: 'drop-shadow(0 0 24px #00ff41) drop-shadow(0 0 8px #00ff41)',
      transform: animate ? 'scale(1)' : 'scale(0.5)',
      opacity: animate ? 1 : 0,
      transition: 'transform 0.6s cubic-bezier(0.34,1.56,0.64,1), opacity 0.6s ease',
    }}
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Shackle */}
    <path
      d="M30 65 V40 Q30 10 60 10 Q90 10 90 40 V65"
      fill="none"
      stroke="#00ff41"
      strokeWidth="8"
      strokeLinecap="round"
    />
    {/* Body */}
    <rect x="10" y="60" width="100" height="85" rx="10" ry="10" fill="#001a00" stroke="#00ff41" strokeWidth="4" />
    {/* Keyhole outer */}
    <circle cx="60" cy="103" r="14" fill="none" stroke="#00ff41" strokeWidth="3" />
    {/* Keyhole slot */}
    <rect x="55" y="103" width="10" height="22" rx="3" fill="#00ff41" />
    {/* Keyhole circle fill */}
    <circle cx="60" cy="103" r="8" fill="#00ff41" />
    {/* Glow lines */}
    <line x1="20" y1="75" x2="100" y2="75" stroke="#00ff41" strokeWidth="1" opacity="0.3" />
    <line x1="20" y1="135" x2="100" y2="135" stroke="#00ff41" strokeWidth="1" opacity="0.3" />
  </svg>
);

// ── Main LoadingScreen ───────────────────────────────────────────────────────
const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<Phase>('pre-boot');
  const [typedText, setTypedText] = useState('');
  const [blastAnimate, setBlastAnimate] = useState(false);
  const [showCursor, setShowCursor] = useState(true);

  const TARGET_TEXT = 'OPENING BHARAT KRYPTA...';

  // Blinking cursor during boot
  useEffect(() => {
    if (phase !== 'boot') return;
    const id = setInterval(() => setShowCursor((c) => !c), 530);
    return () => clearInterval(id);
  }, [phase]);

  // Typing effect during boot phase
  useEffect(() => {
    if (phase !== 'boot') return;
    setTypedText('');
    let idx = 0;
    const id = setInterval(() => {
      idx++;
      setTypedText(TARGET_TEXT.slice(0, idx));
      if (idx >= TARGET_TEXT.length) {
        clearInterval(id);
        // After typing finishes, transition to blast
        setTimeout(() => setPhase('blast'), 700);
      }
    }, 80);
    return () => clearInterval(id);
  }, [phase]);

  // Blast animation then call onComplete
  useEffect(() => {
    if (phase !== 'blast') return;
    // Trigger animate after paint
    const t1 = setTimeout(() => setBlastAnimate(true), 50);
    const t2 = setTimeout(() => {
      onComplete();
    }, 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase, onComplete]);

  const handleInitialize = useCallback(async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fullscreen denied — proceed anyway
    }
    setPhase('boot');
  }, []);

  // ── Pre-boot ──────────────────────────────────────────────────────────────
  if (phase === 'pre-boot') {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: '#000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          overflow: 'hidden',
        }}
      >
        {/* LetterGlitch background */}
        <LetterGlitch
          glitchColors={['#00ff41', '#0f9', '#39ff14']}
          glitchSpeed={60}
          outerVignette
          centerVignette
          smooth
        />

        {/* Center panel */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '32px',
            padding: '48px 64px',
            border: '1px solid #00ff41',
            background: 'rgba(0,10,0,0.82)',
            boxShadow: '0 0 60px rgba(0,255,65,0.25), inset 0 0 40px rgba(0,255,65,0.04)',
          }}
        >
          {/* Logo / brand */}
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontSize: '11px',
                letterSpacing: '6px',
                color: '#00ff41',
                opacity: 0.6,
                marginBottom: '8px',
                fontFamily: 'monospace',
              }}
            >
              ██████████████████████
            </div>
            <div
              style={{
                fontSize: '28px',
                fontWeight: 700,
                letterSpacing: '6px',
                color: '#00ff41',
                fontFamily: 'monospace',
                textShadow: '0 0 20px #00ff41',
              }}
            >
              BHARAT KRYPTA
            </div>
            <div
              style={{
                fontSize: '11px',
                letterSpacing: '6px',
                color: '#00ff41',
                opacity: 0.6,
                marginTop: '8px',
                fontFamily: 'monospace',
              }}
            >
              ██████████████████████
            </div>
          </div>

          <div
            style={{
              fontSize: '11px',
              letterSpacing: '4px',
              color: '#00ff41',
              opacity: 0.7,
              fontFamily: 'monospace',
              textAlign: 'center',
            }}
          >
            CRYPTOGRAPHIC OPERATING SYSTEM v2.0
            <br />
            <span style={{ opacity: 0.5 }}>CLASSIFIED — AUTHORIZED ACCESS ONLY</span>
          </div>

          {/* Decorative scan line */}
          <div
            style={{
              width: '100%',
              height: '1px',
              background: 'linear-gradient(90deg, transparent, #00ff41, transparent)',
              opacity: 0.5,
            }}
          />

          {/* INITIALIZE SYSTEM button */}
          <button
            onClick={handleInitialize}
            style={{
              background: 'transparent',
              border: '2px solid #00ff41',
              color: '#00ff41',
              fontFamily: 'monospace',
              fontSize: '14px',
              letterSpacing: '4px',
              padding: '14px 40px',
              cursor: 'pointer',
              textTransform: 'uppercase',
              boxShadow: '0 0 20px rgba(0,255,65,0.3)',
              transition: 'all 0.2s',
              position: 'relative',
              overflow: 'hidden',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,255,65,0.12)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 40px rgba(0,255,65,0.6)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 20px rgba(0,255,65,0.3)';
            }}
          >
            ▶ INITIALIZE SYSTEM
          </button>

          <div
            style={{
              fontSize: '10px',
              color: '#00ff41',
              opacity: 0.4,
              letterSpacing: '2px',
              fontFamily: 'monospace',
            }}
          >
            [CLICK TO ENTER SECURE ENVIRONMENT]
          </div>
        </div>
      </div>
    );
  }

  // ── Boot ──────────────────────────────────────────────────────────────────
  if (phase === 'boot') {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: '#000',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          overflow: 'hidden',
        }}
      >
        <MatrixRain />

        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '24px',
          }}
        >
          {/* Boot log lines */}
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: '12px',
              color: '#00ff41',
              opacity: 0.6,
              letterSpacing: '2px',
              textAlign: 'center',
              lineHeight: '2',
            }}
          >
            <div>[ OK ] Mounting encrypted volumes...</div>
            <div>[ OK ] Loading cryptographic modules...</div>
            <div>[ OK ] Initializing entropy pool...</div>
            <div>[ OK ] Establishing secure session...</div>
          </div>

          {/* Typing line */}
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: '22px',
              fontWeight: 700,
              color: '#00ff41',
              letterSpacing: '4px',
              textShadow: '0 0 16px #00ff41',
              minHeight: '36px',
            }}
          >
            {typedText}
            <span
              style={{
                opacity: showCursor ? 1 : 0,
                transition: 'opacity 0.1s',
              }}
            >
              ▌
            </span>
          </div>

          {/* Progress bar */}
          <div
            style={{
              width: '320px',
              height: '3px',
              background: 'rgba(0,255,65,0.15)',
              borderRadius: '2px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                background: '#00ff41',
                width: `${(typedText.length / TARGET_TEXT.length) * 100}%`,
                transition: 'width 0.1s linear',
                boxShadow: '0 0 8px #00ff41',
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ── Blast ─────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        overflow: 'hidden',
      }}
    >
      {/* Radial glow burst */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: blastAnimate
            ? 'radial-gradient(ellipse at center, rgba(0,255,65,0.15) 0%, transparent 70%)'
            : 'transparent',
          transition: 'background 0.8s ease',
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
          opacity: blastAnimate ? 1 : 0,
          transform: blastAnimate ? 'scale(1)' : 'scale(0.8)',
          transition: 'opacity 0.5s ease, transform 0.6s cubic-bezier(0.34,1.56,0.64,1)',
        }}
      >
        <PadlockSVG animate={blastAnimate} />

        <div
          style={{
            fontFamily: 'monospace',
            fontSize: '20px',
            fontWeight: 700,
            letterSpacing: '6px',
            color: '#00ff41',
            textShadow: '0 0 24px #00ff41',
          }}
        >
          BHARAT KRYPTA
        </div>
        <div
          style={{
            fontFamily: 'monospace',
            fontSize: '11px',
            letterSpacing: '4px',
            color: '#00ff41',
            opacity: 0.6,
          }}
        >
          SYSTEM UNLOCKED
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
