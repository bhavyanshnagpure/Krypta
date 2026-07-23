import React, { useState, useRef, useCallback } from 'react';

interface AITerminalProps {
  type: string;
  data: object;
  beginnerMode: boolean;
  lang?: string;
}

interface AnalysisResult {
  summary?: string;
  analysis?: string;
  mathematics?: string;
  did_you_know?: string;
  recommendation?: string;
  [key: string]: string | undefined;
}

type TerminalState = 'idle' | 'loading' | 'done' | 'error';

const SECTION_META: Array<{ key: keyof AnalysisResult; label: string; icon: string; color: string }> = [
  { key: 'summary',        label: 'SUMMARY',        icon: '▸', color: '#00ff41' },
  { key: 'analysis',       label: 'ANALYSIS',        icon: '▸', color: '#0ff' },
  { key: 'mathematics',    label: 'MATHEMATICS',     icon: '∑', color: '#ff0' },
  { key: 'did_you_know',   label: 'DID YOU KNOW',    icon: '◉', color: '#f0f' },
  { key: 'recommendation', label: 'RECOMMENDATION',  icon: '★', color: '#0f9' },
];

const Cursor: React.FC = () => {
  const [vis, setVis] = React.useState(true);
  React.useEffect(() => {
    const id = setInterval(() => setVis((v) => !v), 530);
    return () => clearInterval(id);
  }, []);
  return (
    <span style={{ opacity: vis ? 1 : 0, color: '#00ff41', fontWeight: 'bold' }}>▌</span>
  );
};

const AITerminal: React.FC<AITerminalProps> = ({ type, data, beginnerMode, lang }) => {
  const [state, setState] = useState<TerminalState>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(SECTION_META.map((s) => s.key as string))
  );
  const abortRef = useRef<AbortController | null>(null);

  const toggleSection = useCallback((key: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const runAnalysis = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setState('loading');
    setResult(null);
    setErrorMsg('');

    const systemHint = beginnerMode
      ? 'Explain in simple, beginner-friendly language with analogies.'
      : 'Provide technical, in-depth cryptographic analysis.';

    const langHint =
      lang === 'hi'
        ? ' Provide a brief Hindi translation or summary at the end of each section (हिंदी में संक्षिप्त विवरण दें).'
        : '';

    const payload = {
      type,
      data,
      systemPrompt: `${systemHint}${langHint}`,
      beginnerMode,
      lang: lang ?? 'en',
    };

    try {
      const res = await fetch('/api/cryptographer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }

      const json: AnalysisResult = await res.json();
      setResult(json);
      setState('done');
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setErrorMsg(err instanceof Error ? err.message : 'Unknown error');
      setState('error');
    }
  }, [type, data, beginnerMode, lang]);

  const reset = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();
    setState('idle');
    setResult(null);
    setErrorMsg('');
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        background: '#000d00',
        border: '1px solid #00ff4133',
        borderRadius: '4px',
        fontFamily: "'Courier New', monospace",
        fontSize: '13px',
        color: '#00ff41',
        overflow: 'hidden',
      }}
    >
      {/* Terminal header bar */}
      <div
        style={{
          background: '#001800',
          borderBottom: '1px solid #00ff4133',
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#ff5f57', fontSize: '10px' }}>●</span>
          <span style={{ color: '#febc2e', fontSize: '10px' }}>●</span>
          <span style={{ color: '#28c840', fontSize: '10px' }}>●</span>
          <span style={{ marginLeft: '8px', letterSpacing: '2px', fontSize: '11px', opacity: 0.8 }}>
            AI_CRYPTOGRAPHER.exe — {type.toUpperCase()}
          </span>
        </div>
        <div style={{ fontSize: '10px', opacity: 0.5, letterSpacing: '2px' }}>
          {beginnerMode ? 'BEGINNER_MODE' : 'EXPERT_MODE'}{lang === 'hi' ? ' | हिंदी' : ''}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '16px' }}>
        {/* ── Idle ── */}
        {state === 'idle' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ opacity: 0.5, letterSpacing: '2px', fontSize: '12px' }}>
              {'>'} AWAITING INSTRUCTION...
            </div>
            <div style={{ opacity: 0.4, fontSize: '11px', lineHeight: 1.8 }}>
              {Object.entries(data)
                .slice(0, 4)
                .map(([k, v]) => (
                  <div key={k}>
                    <span style={{ color: '#0ff' }}>{k.toUpperCase()}</span>:{' '}
                    <span style={{ opacity: 0.7 }}>
                      {String(v).length > 60 ? String(v).slice(0, 60) + '…' : String(v)}
                    </span>
                  </div>
                ))}
            </div>
            <button
              onClick={runAnalysis}
              style={{
                background: 'transparent',
                border: '1px solid #00ff41',
                color: '#00ff41',
                fontFamily: 'monospace',
                fontSize: '12px',
                letterSpacing: '3px',
                padding: '10px 20px',
                cursor: 'pointer',
                alignSelf: 'flex-start',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,255,65,0.1)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 16px rgba(0,255,65,0.4)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
              }}
            >
              ▶ EXECUTE_ANALYSIS
            </button>
          </div>
        )}

        {/* ── Loading ── */}
        {state === 'loading' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ letterSpacing: '2px', fontSize: '12px' }}>
              {'>'} RUNNING CRYPTOGRAPHIC ANALYSIS <Cursor />
            </div>
            <div style={{ opacity: 0.5, fontSize: '11px', lineHeight: 2 }}>
              {['Parsing input data...', 'Querying AI model...', 'Generating insights...'].map((line) => (
                <div key={line}>[ .. ] {line}</div>
              ))}
            </div>
            <button
              onClick={reset}
              style={{
                background: 'transparent',
                border: '1px solid #ff4444',
                color: '#ff4444',
                fontFamily: 'monospace',
                fontSize: '11px',
                letterSpacing: '2px',
                padding: '6px 14px',
                cursor: 'pointer',
                alignSelf: 'flex-start',
              }}
            >
              ■ ABORT
            </button>
          </div>
        )}

        {/* ── Error ── */}
        {state === 'error' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ color: '#ff4444', letterSpacing: '2px', fontSize: '12px' }}>
              {'>'} ERROR: ANALYSIS FAILED
            </div>
            <div
              style={{
                background: 'rgba(255,68,68,0.08)',
                border: '1px solid #ff444433',
                padding: '10px 14px',
                fontSize: '11px',
                color: '#ff8888',
                lineHeight: 1.6,
              }}
            >
              {errorMsg}
            </div>
            <button
              onClick={runAnalysis}
              style={{
                background: 'transparent',
                border: '1px solid #00ff41',
                color: '#00ff41',
                fontFamily: 'monospace',
                fontSize: '11px',
                letterSpacing: '2px',
                padding: '6px 14px',
                cursor: 'pointer',
                alignSelf: 'flex-start',
              }}
            >
              ↺ RETRY
            </button>
          </div>
        )}

        {/* ── Done ── */}
        {state === 'done' && result && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {SECTION_META.map(({ key, label, icon, color }) => {
              const content = result[key];
              if (!content) return null;
              const expanded = expandedSections.has(key as string);
              return (
                <div
                  key={key}
                  style={{
                    borderBottom: '1px solid rgba(0,255,65,0.08)',
                    marginBottom: '4px',
                  }}
                >
                  {/* Section header */}
                  <button
                    onClick={() => toggleSection(key as string)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color,
                      fontFamily: 'monospace',
                      fontSize: '11px',
                      letterSpacing: '3px',
                      padding: '8px 0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      width: '100%',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontSize: '13px' }}>{icon}</span>
                    <span style={{ fontWeight: 700 }}>{label}</span>
                    <span style={{ marginLeft: 'auto', opacity: 0.5, fontSize: '10px' }}>
                      {expanded ? '▲' : '▼'}
                    </span>
                  </button>

                  {/* Section content */}
                  {expanded && (
                    <div
                      style={{
                        paddingBottom: '12px',
                        paddingLeft: '20px',
                        color: '#b0ffb0',
                        fontSize: '12px',
                        lineHeight: 1.8,
                        whiteSpace: 'pre-wrap',
                        opacity: 0.9,
                      }}
                    >
                      {content}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
              <button
                onClick={runAnalysis}
                style={{
                  background: 'transparent',
                  border: '1px solid #00ff41',
                  color: '#00ff41',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  letterSpacing: '2px',
                  padding: '6px 14px',
                  cursor: 'pointer',
                }}
              >
                ↺ RE-ANALYZE
              </button>
              <button
                onClick={reset}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(0,255,65,0.3)',
                  color: 'rgba(0,255,65,0.5)',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  letterSpacing: '2px',
                  padding: '6px 14px',
                  cursor: 'pointer',
                }}
              >
                ✕ CLEAR
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AITerminal;
