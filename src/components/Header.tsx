import React, { useState, useCallback } from 'react';

// ── Navigation configuration ─────────────────────────────────────────────────

interface NavTab {
  id: string;
  label: string;
  group: 'core' | 'innovation';
  isQuantum?: boolean;
}

const NAV_TABS: NavTab[] = [
  // Group 1 — Core
  { id: 'cipher',        label: 'CIPHER',        group: 'core' },
  { id: 'password',      label: 'PASSWORD',       group: 'core' },
  { id: 'stego',         label: 'STEGO',          group: 'core' },
  { id: 'challenge',     label: 'CHALLENGE',      group: 'core' },
  { id: 'aes',           label: 'AES',            group: 'core' },
  { id: 'rsa',           label: 'RSA',            group: 'core' },
  { id: 'hash',          label: 'HASH',           group: 'core' },
  { id: 'cryptanalysis', label: 'CRYPTANALYSIS',  group: 'core' },
  // Group 2 — Innovation
  { id: 'bharati',       label: 'BHARATI',        group: 'innovation' },
  { id: 'kautilya',      label: 'KAUTILYA',       group: 'innovation' },
  { id: 'quantum',       label: 'QUANTUM',        group: 'innovation', isQuantum: true },
  { id: 'digital',       label: 'DIGITAL SIG',    group: 'innovation' },
  { id: 'guru',          label: 'GURU',           group: 'innovation' },
];

// ── Props ────────────────────────────────────────────────────────────────────

interface HeaderProps {
  page: string;
  setPage: (p: string) => void;
  lang: string;
  setLang: (l: string) => void;
  beginnerMode: boolean;
  setBeginnerMode: (b: boolean) => void;
}

// ── Component ─────────────────────────────────────────────────────────────────

const Header: React.FC<HeaderProps> = ({
  page,
  setPage,
  lang,
  setLang,
  beginnerMode,
  setBeginnerMode,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const coreTabs = NAV_TABS.filter((t) => t.group === 'core');
  const innovationTabs = NAV_TABS.filter((t) => t.group === 'innovation');

  const handleNav = useCallback(
    (id: string) => {
      setPage(id);
      setMenuOpen(false);
    },
    [setPage]
  );

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'hi' : 'en');
  }, [lang, setLang]);

  const toggleMode = useCallback(() => {
    setBeginnerMode(!beginnerMode);
  }, [beginnerMode, setBeginnerMode]);

  const renderTab = (tab: NavTab) => {
    const isActive = page === tab.id;
    let className = 'nav-tab';
    if (tab.group === 'innovation') className += ' innovation';
    if (tab.isQuantum) className += ' quantum-tab';
    if (isActive) className += ' active';

    return (
      <button
        key={tab.id}
        className={className}
        onClick={() => handleNav(tab.id)}
        title={tab.id.toUpperCase()}
        style={{
          background: isActive
            ? tab.group === 'innovation'
              ? 'rgba(255,165,0,0.15)'
              : 'rgba(0,255,65,0.12)'
            : 'transparent',
          border: isActive
            ? tab.group === 'innovation'
              ? '1px solid rgba(255,165,0,0.7)'
              : '1px solid #00ff41'
            : '1px solid transparent',
          color: isActive
            ? tab.group === 'innovation'
              ? '#ffa500'
              : '#00ff41'
            : tab.group === 'innovation'
            ? 'rgba(255,165,0,0.65)'
            : 'rgba(0,255,65,0.55)',
          fontFamily: "'Courier New', monospace",
          fontSize: '10px',
          letterSpacing: '1.5px',
          padding: '5px 10px',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          borderRadius: '2px',
          transition: 'all 0.15s',
          boxShadow: isActive
            ? tab.group === 'innovation'
              ? '0 0 8px rgba(255,165,0,0.3)'
              : '0 0 8px rgba(0,255,65,0.3)'
            : 'none',
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            const el = e.currentTarget as HTMLButtonElement;
            el.style.color =
              tab.group === 'innovation' ? 'rgba(255,165,0,0.9)' : 'rgba(0,255,65,0.9)';
            el.style.borderColor =
              tab.group === 'innovation' ? 'rgba(255,165,0,0.4)' : 'rgba(0,255,65,0.4)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            const el = e.currentTarget as HTMLButtonElement;
            el.style.color =
              tab.group === 'innovation' ? 'rgba(255,165,0,0.65)' : 'rgba(0,255,65,0.55)';
            el.style.borderColor = 'transparent';
          }
        }}
      >
        {tab.label}
      </button>
    );
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        background: 'rgba(0,8,0,0.95)',
        borderBottom: '1px solid rgba(0,255,65,0.2)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      {/* Top bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '8px 16px',
          gap: '16px',
          minHeight: '52px',
        }}
      >
        {/* Logo mask */}
        <div
          className="logo-mask"
          style={{
            width: '32px',
            height: '32px',
            background: '#00ff41',
            borderRadius: '2px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 12px rgba(0,255,65,0.5)',
          }}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="#000">
            <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm4 9.5H8v-1c0-1.33 2.67-2 4-2s4 .67 4 2v1z" />
          </svg>
        </div>

        {/* Brand */}
        <div style={{ flexShrink: 0 }}>
          <div
            style={{
              fontFamily: "'Courier New', monospace",
              fontSize: '14px',
              fontWeight: 700,
              letterSpacing: '3px',
              color: '#00ff41',
              textShadow: '0 0 10px rgba(0,255,65,0.5)',
              lineHeight: 1.2,
            }}
          >
            BHARAT KRYPTA<span style={{ color: '#00ff41', opacity: 0.4 }}>_</span>OS
          </div>
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: '9px',
              letterSpacing: '2px',
              color: 'rgba(0,255,65,0.45)',
            }}
          >
            v2.0 — CRYPTOGRAPHIC SYSTEM
          </div>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          {/* Language toggle */}
          <button
            onClick={toggleLang}
            title={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
            style={{
              background: 'transparent',
              border: '1px solid rgba(0,255,65,0.4)',
              color: '#00ff41',
              fontFamily: 'monospace',
              fontSize: '11px',
              letterSpacing: '1px',
              padding: '4px 10px',
              cursor: 'pointer',
              borderRadius: '2px',
              transition: 'all 0.15s',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,255,65,0.1)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            }}
          >
            {lang === 'en' ? 'EN | हिंदी' : 'हिंदी | EN'}
          </button>

          {/* Beginner / Advanced toggle */}
          <button
            onClick={toggleMode}
            title={beginnerMode ? 'Switch to Advanced Mode' : 'Switch to Beginner Mode'}
            style={{
              background: beginnerMode ? 'rgba(0,255,65,0.12)' : 'transparent',
              border: `1px solid ${beginnerMode ? '#00ff41' : 'rgba(0,255,65,0.4)'}`,
              color: beginnerMode ? '#00ff41' : 'rgba(0,255,65,0.6)',
              fontFamily: 'monospace',
              fontSize: '11px',
              letterSpacing: '1px',
              padding: '4px 10px',
              cursor: 'pointer',
              borderRadius: '2px',
              transition: 'all 0.15s',
              whiteSpace: 'nowrap',
            }}
          >
            {beginnerMode ? '◉ BEGINNER' : '◎ ADVANCED'}
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            style={{
              display: 'none',
              background: 'transparent',
              border: '1px solid rgba(0,255,65,0.4)',
              color: '#00ff41',
              fontFamily: 'monospace',
              fontSize: '18px',
              padding: '2px 8px',
              cursor: 'pointer',
              borderRadius: '2px',
              lineHeight: 1,
            }}
            className="hamburger-btn"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Navigation bar — desktop */}
      <nav
        className="desktop-nav"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '4px',
          padding: '0 16px 8px',
          borderTop: '1px solid rgba(0,255,65,0.08)',
        }}
      >
        {/* Core group */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '4px',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontSize: '9px',
              letterSpacing: '2px',
              color: 'rgba(0,255,65,0.35)',
              fontFamily: 'monospace',
              marginRight: '4px',
              userSelect: 'none',
            }}
          >
            CORE›
          </span>
          {coreTabs.map(renderTab)}
        </div>

        {/* Divider */}
        <div
          style={{
            width: '1px',
            height: '20px',
            background: 'rgba(0,255,65,0.2)',
            margin: '0 8px',
            flexShrink: 0,
          }}
        />

        {/* Innovation group */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '4px',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontSize: '9px',
              letterSpacing: '2px',
              color: 'rgba(255,165,0,0.45)',
              fontFamily: 'monospace',
              marginRight: '4px',
              userSelect: 'none',
            }}
          >
            🇮🇳 INNOVATION›
          </span>
          {innovationTabs.map(renderTab)}
        </div>
      </nav>

      {/* Mobile nav dropdown */}
      {menuOpen && (
        <nav
          style={{
            padding: '12px 16px',
            borderTop: '1px solid rgba(0,255,65,0.15)',
            background: 'rgba(0,6,0,0.98)',
          }}
        >
          <div
            style={{
              fontSize: '9px',
              letterSpacing: '3px',
              color: 'rgba(0,255,65,0.4)',
              fontFamily: 'monospace',
              marginBottom: '8px',
            }}
          >
            CORE
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
            {coreTabs.map(renderTab)}
          </div>
          <div
            style={{
              fontSize: '9px',
              letterSpacing: '3px',
              color: 'rgba(255,165,0,0.5)',
              fontFamily: 'monospace',
              marginBottom: '8px',
            }}
          >
            🇮🇳 INNOVATION
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {innovationTabs.map(renderTab)}
          </div>
        </nav>
      )}

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 768px) {
          .hamburger-btn { display: block !important; }
          .desktop-nav { display: none !important; }
        }
      `}</style>
    </header>
  );
};

export default Header;
