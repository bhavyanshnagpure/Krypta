
    const { useState, useEffect, useRef } = React;

    const LetterGlitch = ({
      glitchColors = ['#00FF41', '#008F11', '#003B00'],
      className = '',
      glitchSpeed = 50,
      centerVignette = false,
      outerVignette = true,
      smooth = true,
      characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>.,0123456789'
    }) => {
      const canvasRef = useRef(null);
      const animationRef = useRef(null);
      const letters = useRef([]);
      const grid = useRef({ columns: 0, rows: 0 });
      const context = useRef(null);
      const lastGlitchTime = useRef(Date.now());

      const lettersAndSymbols = Array.from(characters);

      const fontSize = 16;
      const charWidth = 10;
      const charHeight = 20;

      const getRandomChar = () => {
        return lettersAndSymbols[Math.floor(Math.random() * lettersAndSymbols.length)];
      };

      const getRandomColor = () => {
        return glitchColors[Math.floor(Math.random() * glitchColors.length)];
      };

      const hexToRgb = hex => {
        const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
        hex = hex.replace(shorthandRegex, (m, r, g, b) => {
          return r + r + g + g + b + b;
        });

        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result
          ? {
              r: parseInt(result[1], 16),
              g: parseInt(result[2], 16),
              b: parseInt(result[3], 16)
            }
          : null;
      };

      const interpolateColor = (start, end, factor) => {
        const result = {
          r: Math.round(start.r + (end.r - start.r) * factor),
          g: Math.round(start.g + (end.g - start.g) * factor),
          b: Math.round(start.b + (end.b - start.b) * factor)
        };
        return `rgb(${result.r}, ${result.g}, ${result.b})`;
      };

      const calculateGrid = (width, height) => {
        const columns = Math.ceil(width / charWidth);
        const rows = Math.ceil(height / charHeight);
        return { columns, rows };
      };

      const initializeLetters = (columns, rows) => {
        grid.current = { columns, rows };
        const totalLetters = columns * rows;
        letters.current = Array.from({ length: totalLetters }, () => ({
          char: getRandomChar(),
          color: getRandomColor(),
          targetColor: getRandomColor(),
          colorProgress: 1
        }));
      };

      const resizeCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const parent = canvas.parentElement;
        if (!parent) return;

        const dpr = window.devicePixelRatio || 1;
        const rect = parent.getBoundingClientRect();

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        if (context.current) {
          context.current.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        const { columns, rows } = calculateGrid(rect.width, rect.height);
        initializeLetters(columns, rows);

        drawLetters();
      };

      const drawLetters = () => {
        if (!context.current || letters.current.length === 0) return;
        const ctx = context.current;
        const { width, height } = canvasRef.current.getBoundingClientRect();
        ctx.clearRect(0, 0, width, height);
        ctx.font = `${fontSize}px monospace`;
        ctx.textBaseline = 'top';

        letters.current.forEach((letter, index) => {
          const x = (index % grid.current.columns) * charWidth;
          const y = Math.floor(index / grid.current.columns) * charHeight;
          ctx.fillStyle = letter.color;
          ctx.fillText(letter.char, x, y);
        });
      };

      const updateLetters = () => {
        if (!letters.current || letters.current.length === 0) return;

        const updateCount = Math.max(1, Math.floor(letters.current.length * 0.05));

        for (let i = 0; i < updateCount; i++) {
          const index = Math.floor(Math.random() * letters.current.length);
          if (!letters.current[index]) continue;

          letters.current[index].char = getRandomChar();
          letters.current[index].targetColor = getRandomColor();

          if (!smooth) {
            letters.current[index].color = letters.current[index].targetColor;
            letters.current[index].colorProgress = 1;
          } else {
            letters.current[index].colorProgress = 0;
          }
        }
      };

      const handleSmoothTransitions = () => {
        let needsRedraw = false;
        letters.current.forEach(letter => {
          if (letter.colorProgress < 1) {
            letter.colorProgress += 0.05;
            if (letter.colorProgress > 1) letter.colorProgress = 1;

            const startRgb = hexToRgb(letter.color);
            const endRgb = hexToRgb(letter.targetColor);
            if (startRgb && endRgb) {
              letter.color = interpolateColor(startRgb, endRgb, letter.colorProgress);
              needsRedraw = true;
            }
          }
        });

        if (needsRedraw) {
          drawLetters();
        }
      };

      const animate = () => {
        const now = Date.now();
        if (now - lastGlitchTime.current >= glitchSpeed) {
          updateLetters();
          drawLetters();
          lastGlitchTime.current = now;
        }

        if (smooth) {
          handleSmoothTransitions();
        }

        animationRef.current = requestAnimationFrame(animate);
      };

      useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        context.current = canvas.getContext('2d');
        resizeCanvas();
        animate();

        let resizeTimeout;

        const handleResize = () => {
          clearTimeout(resizeTimeout);
          resizeTimeout = setTimeout(() => {
            cancelAnimationFrame(animationRef.current);
            resizeCanvas();
            animate();
          }, 100);
        };

        window.addEventListener('resize', handleResize);

        return () => {
          cancelAnimationFrame(animationRef.current);
          window.removeEventListener('resize', handleResize);
        };
      }, [glitchSpeed, smooth]);

      const containerStyle = {
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#000000',
        overflow: 'hidden'
      };

      const canvasStyle = {
        display: 'block',
        width: '100%',
        height: '100%'
      };

      const outerVignetteStyle = {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        background: 'radial-gradient(circle, rgba(0,0,0,0) 60%, rgba(0,0,0,1) 100%)'
      };

      const centerVignetteStyle = {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        background: 'radial-gradient(circle, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 60%)'
      };

      return (
        <div style={containerStyle} className={className}>
          <canvas ref={canvasRef} style={canvasStyle} />
          {outerVignette && <div style={outerVignetteStyle}></div>}
          {centerVignette && <div style={centerVignetteStyle}></div>}
        </div>
      );
    };

    // --- Loading Screen Component ---
    const LoadingScreen = ({ onComplete }) => {
      const targetText = "OPENING BHARAT KRYPTA...";
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*";
      const [text, setText] = useState("");
      const [showStart, setShowStart] = useState(false);
      const [blasting, setBlasting] = useState(false);
      const [preBoot, setPreBoot] = useState(true);
      const canvasRef = useRef(null);
      
      useEffect(() => {
        if (preBoot) return;
        
        // Matrix Rain
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const letters = '01'.split('');
        const fontSize = 14;
        const columns = canvas.width / fontSize;
        const drops = Array(Math.floor(columns)).fill(1);
        
        const draw = () => {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = '#00FF41';
          ctx.font = fontSize + 'px monospace';
          
          for(let i = 0; i < drops.length; i++) {
            const text = letters[Math.floor(Math.random() * letters.length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);
            if(drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
          }
        };
        const matrixInterval = setInterval(draw, 33);

        // Typing Effect
        let iteration = 0;
        const typeInterval = setInterval(() => {
          setText(prev => {
            return targetText.split("").map((char, index) => {
              if (index < iteration) return targetText[index];
              return chars[Math.floor(Math.random() * chars.length)];
            }).join("");
          });
          
          if (iteration >= targetText.length) {
            clearInterval(typeInterval);
            setShowStart(true);
          }
          iteration += 1 / 3;
        }, 50);
        
        return () => { clearInterval(matrixInterval); clearInterval(typeInterval); };
      }, [preBoot]);

      const handleInit = () => {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(e => console.log("Fullscreen request failed", e));
        } else if (document.documentElement.webkitRequestFullscreen) { /* Safari */
          document.documentElement.webkitRequestFullscreen().catch(e => console.log("Fullscreen request failed", e));
        }
        setPreBoot(false);
      };

      const handleStart = () => {
        setBlasting(true);
        setTimeout(onComplete, 1000);
      };

      if (preBoot) {
        return (
          <div style={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#000000', color: 'var(--fg)', cursor: 'pointer', flexDirection: 'column', position: 'relative' }} onClick={handleInit}>
             <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.25, pointerEvents: 'none' }}>
                <LetterGlitch glitchSpeed={50} centerVignette={true} outerVignette={false} smooth={true} glitchColors={['#00FF41', '#008F11', '#003B00']} />
             </div>
             <div className="terminal-btn" style={{fontSize: '1.2rem', padding: '1.5rem 3rem', zIndex: 1, backgroundColor: 'rgba(0,0,0,0.8)'}}>
               [ INITIALIZE SYSTEM ]
           </div>
             <div style={{marginTop: '2rem', color: 'var(--dim)', fontSize: '0.9rem', fontStyle: 'italic', opacity: 0.7, zIndex: 1}}>
               (Click anywhere to unlock Fullscreen Interface)
             </div>
          </div>
        );
      }

      return (
        <div id="loading-screen" style={{
          background: 'linear-gradient(135deg, #000000 0%, #000000 100%)', 
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
        }}>
          <canvas ref={canvasRef} id="matrix-canvas" style={{opacity: 0.15}}></canvas>
          <div style={{
            position: 'absolute', zIndex: 3, top: 0, left: 0, right: 0, bottom: 0, 
            display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'
          }}>
             <div style={{
               background: 'rgba(0, 255, 65, 0.03)', backdropFilter: 'blur(10px)', 
               border: '1px solid rgba(0, 255, 65, 0.2)', padding: '3rem', borderRadius: '16px',
               display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'auto',
               boxShadow: '0 0 50px rgba(0, 255, 65, 0.1)'
             }}>
               <svg viewBox="0 0 24 24" width="80" height="80" stroke="var(--fg)" strokeWidth="1" fill="none" style={{marginBottom: '2rem', filter: 'drop-shadow(0 0 10px #00FF41)'}}>
                 <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                 <path d="M7 11V7a5 5 0 0 1 10 0v4" />
               </svg>
               <div className="status-bar" style={{marginBottom: '1rem', letterSpacing: '4px', background: 'transparent', color: 'var(--fg)'}}>SYSTEM BOOT SEQUENCE</div>
               <div className="matrix-text" style={{marginBottom: '1rem', fontSize: '1.5rem', color: 'var(--fg)'}}>
                 {text}{!showStart && <span className="terminal-cursor"></span>}
               </div>
               <div style={{
                 width: '100%', height: '4px', background: 'rgba(0,255,65,0.1)', borderRadius: '2px', overflow: 'hidden', marginBottom: '2rem'
               }}>
                 <div style={{
                   height: '100%', background: 'var(--fg)', width: showStart ? '100%' : '30%', transition: 'width 2s cubic-bezier(0.4, 0, 0.2, 1)',
                   boxShadow: '0 0 10px var(--fg)'
                 }}></div>
               </div>
               {showStart ? (
                 <button onClick={handleStart} className="terminal-btn" style={{fontSize: '1.2rem', padding: '1rem 3rem', background: 'var(--fg)', color: '#000', fontWeight: 'bold'}}>
                   [ ENTER SYSTEM ]
                 </button>
               ) : (
                 <div style={{color: 'var(--dim)', fontStyle: 'italic', height: '48px', display: 'flex', alignItems: 'center'}}>
                   decrypting neural pathways...
                 </div>
               )}
             </div>
          </div>
          {blasting && <div className="blast-wave"></div>}
        </div>
      );
    };

    // --- AI Module Logic ---
    const callAI = async (type, payload, beginnerMode, onComplete, onError) => {
      try {
        const res = await fetch(`/api/cryptographer`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            type: type,
            data: payload,
            beginnerMode: beginnerMode
          })
        });
        const data = await res.json();
        if(res.status !== 200) throw new Error(data.detail || "Server error");
        onComplete(data); // data is now a JSON object with summary, analysis, etc.
      } catch(e) {
        onError(e.message);
      }
    };

    const AITerminal = ({ type, data, beginnerMode, isHindi = false }) => {
      const [output, setOutput] = useState(null);
      const [error, setError] = useState("");
      const [loading, setLoading] = useState(false);
      
      const handleAnalyze = () => {
        setLoading(true); setOutput(null); setError("");
        
        let enrichedData = {...data};
        if (isHindi) {
          // Hack to force Hindi without touching backend
          enrichedData.language_instruction = "CRITICAL: You MUST answer in HINDI language entirely (हिंदी में उत्तर दें).";
        }

        callAI(type, enrichedData, beginnerMode, 
          (res) => { setOutput(res); setLoading(false); }, 
          (err) => { setError(`[ERROR]: ${err}`); setLoading(false); }
        );
      };

      return (
        <div className="terminal-card mt-4 flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <div style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// AI_CRYPTANALYST</div>
            <button onClick={handleAnalyze} disabled={loading} className="terminal-btn">EXECUTE_ANALYSIS</button>
          </div>
          <div style={{color:'var(--fg)', fontSize:'0.8rem', whiteSpace:'pre-wrap', minHeight:'80px', background:'rgba(0,255,65,0.02)', padding:'1rem', border:'1px dashed var(--dim)'}}>
            {!output && !error && !loading && "AWAITING INSTRUCTION..."}
            {loading && <span className="terminal-cursor" style={{height:'0.8rem'}}></span>}
            {error && <span style={{color: 'red'}}>{error}</span>}
            {output && (
              <div>
                <p><strong>SUMMARY:</strong> {output.summary}</p><br/>
                <p><strong>ANALYSIS:</strong> {output.analysis}</p><br/>
                <p><strong>MATHEMATICS:</strong> {output.mathematical_insights}</p><br/>
                <p><strong>DID YOU KNOW?</strong> {output.interesting_fact}</p><br/>
                <p><strong>RECOMMENDATION:</strong> {output.recommendations}</p>
              </div>
            )}
          </div>
        </div>
      );
    };

    // --- Core Cryptography Logic ---
    const caesar = (text, shift, decrypt = false) => {
      shift = ((decrypt ? -shift : shift) % 26 + 26) % 26;
      return text.replace(/[a-zA-Z]/g, c => {
        const base = c <= 'Z' ? 65 : 97;
        return String.fromCharCode(((c.charCodeAt(0) - base + shift) % 26) + base);
      });
    };
    const vigenere = (text, key, decrypt = false) => {
      key = key.toUpperCase().replace(/[^A-Z]/g, '') || 'A';
      let ki = 0;
      return text.replace(/[a-zA-Z]/g, c => {
        const base = c <= 'Z' ? 65 : 97;
        const shift = key.charCodeAt(ki % key.length) - 65;
        ki++;
        const finalShift = ((decrypt ? -shift : shift) % 26 + 26) % 26;
        return String.fromCharCode(((c.charCodeAt(0) - base + finalShift) % 26) + base);
      });
    };
    
    // --- Steganography Logic ---
    const embedLSB = (canvas, message) => {
      const ctx = canvas.getContext('2d');
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      
      const msgBytes = new TextEncoder().encode(message + '\0');
      let dataIdx = 0;
      
      for (let i = 0; i < msgBytes.length; i++) {
        const byte = msgBytes[i];
        for (let b = 0; b < 8; b++) {
          if (dataIdx >= data.length) break;
          if (dataIdx % 4 === 3) dataIdx++;
          const bit = (byte >> (7 - b)) & 1;
          data[dataIdx] = (data[dataIdx] & 254) | bit;
          dataIdx++;
        }
      }
      ctx.putImageData(imgData, 0, 0);
      return canvas.toDataURL('image/png');
    };

    const extractLSB = (canvas) => {
      const ctx = canvas.getContext('2d');
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      
      let bytes = [];
      let currentByte = 0;
      let bitIdx = 0;
      
      for (let i = 0; i < data.length; i++) {
        if (i % 4 === 3) continue;
        const bit = data[i] & 1;
        currentByte = (currentByte << 1) | bit;
        bitIdx++;
        
        if (bitIdx === 8) {
          if (currentByte === 0) break;
          bytes.push(currentByte);
          currentByte = 0;
          bitIdx = 0;
        }
      }
      return new TextDecoder().decode(new Uint8Array(bytes));
    };

    // --- Pages ---
    
    const CipherStudio = ({ beginnerMode, isHindi }) => {
      const [cipher, setCipher] = useState('caesar');
      const [shift, setShift] = useState(3);
      const [vKey, setVKey] = useState('KEY');
      const [plain, setPlain] = useState('Hello World');
      const [action, setAction] = useState('encrypt');
      
      const ciphertext = cipher === 'caesar' ? caesar(plain, shift, action==='decrypt')
                       : cipher === 'vigenere' ? vigenere(plain, vKey, action==='decrypt')
                       : caesar(plain, 13, action==='decrypt');

      const mapping = plain.split("").slice(0, 18).map((c, i) => ({
        p: c, e: ciphertext[i] || c, changed: c !== (ciphertext[i] || c)
      }));

      // Calculate Rotation Animation for SVG Wheel
      let rotationAngle = 0;
      if (cipher === 'caesar') rotationAngle = shift * (360/26);
      if (cipher === 'rot13') rotationAngle = 13 * (360/26);
      if (cipher === 'vigenere') {
          const char = (vKey.charAt(0) || 'A').toUpperCase();
          rotationAngle = (char.charCodeAt(0) - 65) * (360/26);
      }
      if (action === 'decrypt') rotationAngle = -rotationAngle;

      return (
        <div>
          <div className="text-center mb-4">
            <div className="status-bar">MODULE: CIPHER_STUDIO</div>
            <h1 className="title">Cipher Studio</h1>
            <p className="subtitle">Execute classical encryption algorithms.</p>
          </div>

          <div className="grid-3">
            <div className="terminal-card flex-col flex justify-between">
              <div>
                <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// SELECT_ALGORITHM</div>
                <div className="flex flex-col gap-2 mb-4">
                  {['caesar', 'vigenere', 'rot13'].map(c => (
                    <button key={c} onClick={() => setCipher(c)} className={`terminal-btn ${cipher === c ? 'active' : ''}`}>
                      &gt; {c}
                    </button>
                  ))}
                </div>
                
                <div className="mb-2 mt-4" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// CONFIGURE_PARAMETERS</div>
                {cipher === 'caesar' && (
                  <div>
                    <div className="flex justify-between mb-2"><span>SHIFT</span> <span>{shift}</span></div>
                    <div className="flex" style={{gap: '1rem', alignItems: 'center'}}>
                      <input type="range" min="-100" max="100" value={shift} onChange={e=>setShift(+e.target.value)} style={{flex: 1, cursor: 'pointer', accentColor: '#00FF41'}} />
                      <input type="number" value={shift} onChange={e=>setShift(+e.target.value)} className="terminal-input" style={{width: '80px', padding: '0.2rem 0.5rem', textAlign: 'center'}} />
                    </div>
                  </div>
                )}
                {cipher === 'vigenere' && (
                  <input value={vKey} onChange={e=>setVKey(e.target.value.toUpperCase())} className="terminal-input" placeholder="ENTER KEY" />
                )}
                {cipher === 'rot13' && <p style={{color: 'var(--dim)'}}>Shift fixed at 13.</p>}
              </div>
              <div>
                <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// THE_MATHEMATICAL_MODEL</div>
                <div style={{borderTop: '1px solid var(--dim)', paddingTop: '1rem', marginTop: '0.5rem'}}>
                  <div style={{color: 'var(--dim)', fontSize: '0.8rem', marginBottom: '4px'}}>Formula</div>
                  <div style={{color: 'var(--fg)', fontFamily: 'monospace', marginBottom: '1rem', fontWeight: 'bold'}}>
                    {cipher === 'caesar' ? `E(x) = (x ${action==='decrypt'?'-':'+'} ${shift}) mod 26` : 
                     cipher === 'rot13' ? `E(x) = (x + 13) mod 26` : 
                     `E(x) = (x ${action==='decrypt'?'-':'+'} K_i) mod 26`}
                  </div>
                  
                  <div style={{color: 'var(--dim)', fontSize: '0.8rem', marginBottom: '4px'}}>Key Space</div>
                  <div style={{color: '#9d4edd', fontFamily: 'monospace', marginBottom: '1rem', fontWeight: 'bold'}}>
                    {cipher === 'caesar' ? '26 (Trivial)' : cipher === 'rot13' ? '1 (None)' : '26^L'}
                  </div>
                  
                  <div style={{color: 'var(--dim)', fontSize: '0.8rem', marginBottom: '4px'}}>Modulus</div>
                  <div style={{color: 'var(--fg)', fontFamily: 'monospace', fontWeight: 'bold'}}>
                    26 (Length of English Alphabet)
                  </div>
                </div>
              </div>
            </div>

            <div className="terminal-card text-center overflow-hidden flex flex-col justify-between">
              <div>
                <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem', textAlign:'left'}}>// TRANSFORMATION_MATRIX</div>
                <div style={{display:'flex', flexWrap:'wrap', gap:'8px', justifyContent:'center', marginBottom:'2rem'}}>
                  {mapping.map((m, i) => (
                    <div key={i} style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'4px'}}>
                      <div style={{border:'1px solid var(--dim)', borderRadius:'6px', width:'32px', height:'32px', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold', background:'rgba(255,255,255,0.05)'}}>{m.p===' '?'_':m.p.toUpperCase()}</div>
                      <div style={{fontSize:'12px', color:'var(--dim)'}}>↓</div>
                      <div style={{border:`1px solid ${m.changed ? 'var(--fg)' : 'var(--dim)'}`, borderRadius:'6px', width:'32px', height:'32px', display:'flex', alignItems:'center', justifyContent:'center', color: m.changed ? 'var(--fg)' : 'var(--dim)', fontWeight:'bold', background: m.changed ? 'rgba(0,255,65,0.05)' : 'rgba(255,255,255,0.05)'}}>{m.e===' '?'_':m.e.toUpperCase()}</div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div style={{display:'flex', justifyContent:'center'}}>
                <svg viewBox="-110 -110 220 220" width="200" height="200">
                  {/* Outer Plaintext Ring */}
                  <circle cx="0" cy="0" r="100" fill="none" stroke="var(--dim)" />
                  {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l, i) => {
                    const a = (i/26)*2*Math.PI - Math.PI/2;
                    const hi = plain.toUpperCase().includes(l);
                    return (
                        <text key={`out-${i}`} x={90*Math.cos(a)} y={90*Math.sin(a)} fill={hi?"var(--fg)":"var(--dim)"} fontSize="12" textAnchor="middle" dominantBaseline="middle" fontFamily="monospace" fontWeight={hi?"bold":"normal"}>{l}</text>
                    )
                  })}

                  {/* Inner Ciphertext Ring (ROTATES) */}
                  <g style={{transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)', transform: `rotate(${rotationAngle}deg)`, transformOrigin: '0 0'}}>
                    <circle cx="0" cy="0" r="65" fill="none" stroke="var(--fg)" />
                    {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l, i) => {
                      const a = (i/26)*2*Math.PI - Math.PI/2;
                      return (
                          <text key={`in-${i}`} x={55*Math.cos(a)} y={55*Math.sin(a)} fill="var(--fg)" fontSize="10" textAnchor="middle" dominantBaseline="middle" fontFamily="monospace" transform={`rotate(${-rotationAngle}, ${55*Math.cos(a)}, ${55*Math.sin(a)})`}>
                            {l}
                          </text>
                      )
                    })}
                  </g>
                </svg>
              </div>
            </div>

            <div className="terminal-card flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <div style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// INPUT_DATA</div>
                <div className="flex gap-2">
                  <button onClick={()=>setAction('encrypt')} className={`terminal-btn ${action==='encrypt'?'active':''}`}>ENC</button>
                  <button onClick={()=>setAction('decrypt')} className={`terminal-btn ${action==='decrypt'?'active':''}`}>DEC</button>
                </div>
              </div>
              <textarea value={plain} onChange={e=>setPlain(e.target.value)} className="terminal-input mb-4" style={{height:'100px', resize:'none'}}></textarea>
              
              <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// OUTPUT_DATA</div>
              <div className="terminal-card" style={{wordBreak: 'break-all', minHeight:'80px', padding:'1rem', background:'transparent'}}>
                {ciphertext}
              </div>

              <AITerminal type="cipher" data={{cipher, key: cipher==='caesar'?shift:cipher==='rot13'?13:vKey, action, plaintext: plain, ciphertext}} beginnerMode={beginnerMode} isHindi={isHindi} />
            </div>
          </div>
        </div>
      );
    };

    const PasswordStudio = ({ beginnerMode, isHindi }) => {
      const [pw, setPw] = useState('correct-horse-battery-staple');
      
      const res = zxcvbn(pw);
      const score = (res.score / 4) * 100;
      const bits = Math.min(res.guesses_log10 * Math.log2(10), 120);
      
      let alertLevel = score < 25 ? 'CRITICAL' : score < 50 ? 'WARNING' : score < 75 ? 'NOMINAL' : 'SECURE';

      const warnings = res.feedback?.warning;
      const suggestions = res.feedback?.suggestions || [];

      // SVG Chart data
      const chartData = Array.from({length:32}, (_,i) => {
        const charset = /[A-Z]/.test(pw) && /[0-9]/.test(pw) && /[^a-zA-Z0-9]/.test(pw) ? 94 : 
                        /[A-Z]/.test(pw) && /[0-9]/.test(pw) ? 62 : 
                        /[a-z]/.test(pw) ? 26 : 10;
        return (i+1) * Math.log2(charset);
      });
      const maxBits = Math.max(...chartData, 1);

      return (
        <div>
          <div className="text-center mb-4">
            <div className="status-bar">MODULE: PASSWORD_PHYSICS</div>
            <h1 className="title">Entropy Analyzer</h1>
            <p className="subtitle">Calculate theoretical brute force resistance and attack vectors.</p>
          </div>

          <div className="grid-2">
            <div className="terminal-card">
              <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// TARGET_STRING</div>
              <input type="text" value={pw} onChange={e=>setPw(e.target.value)} className="terminal-input mb-4" />
              
              <div className="flex justify-between items-end mb-2">
                <div>
                  <span style={{fontSize:'3rem', fontWeight:'bold', lineHeight:'1'}}>{bits.toFixed(1)}</span>
                  <span style={{color:'var(--dim)', marginLeft:'10px'}}>BITS</span>
                </div>
                <div className="text-right">
                  <div style={{color:'var(--dim)', fontSize:'0.8rem'}}>STATUS</div>
                  <div style={{fontWeight:'bold'}}>[ {alertLevel} ]</div>
                </div>
              </div>
              
              <div className="progress-track">
                <div className="progress-fill" style={{width: `${Math.max(score, 2)}%`}}></div>
              </div>
              
              <div style={{display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap:'1rem'}}>
                <div className="terminal-card" style={{padding:'1rem'}}>
                  <div style={{fontSize:'0.7rem', color:'var(--dim)', marginBottom:'0.5rem'}}>LENGTH</div>
                  <div style={{fontWeight:'bold'}}>{pw.length} CHARS</div>
                </div>
                <div className="terminal-card" style={{padding:'1rem'}}>
                  <div style={{fontSize:'0.7rem', color:'var(--dim)', marginBottom:'0.5rem'}}>SEARCH_SPACE</div>
                  <div style={{fontWeight:'bold', overflow:'hidden', textOverflow:'ellipsis'}}>10^{res.guesses_log10.toFixed(1)}</div>
                </div>
              </div>

              <div className="terminal-card mt-4" style={{background: 'rgba(0,0,0,0.5)'}}>
                <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// VULNERABILITY_REPORT</div>
                {warnings ? <div style={{color:'#ff4444', fontWeight:'bold', marginBottom:'0.5rem'}}>[!] {warnings}</div> : <div style={{color:'var(--fg)', marginBottom:'0.5rem'}}>[OK] NO CRITICAL WARNINGS</div>}
                {suggestions.length > 0 && (
                  <ul style={{color:'var(--dim)', fontSize:'0.9rem', listStyleType:'square', paddingLeft:'1.5rem'}}>
                    {suggestions.map((s,i) => <li key={i}>{s}</li>)}
                  </ul>
                )}
              </div>

              <div className="terminal-card mt-4" style={{background: 'rgba(255, 0, 60, 0.05)', border: '1px dashed var(--accent-orange)'}}>
                <div className="mb-2" style={{color: 'var(--accent-orange)', fontSize: '0.8rem'}}>// NATIONAL_ID_SCENARIO (AADHAAR VID)</div>
                <div style={{fontSize: '0.9rem', color: '#aaa', marginBottom: '1rem'}}>
                  An Aadhaar Virtual ID is exactly 16 digits long.
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span style={{color: 'var(--dim)', fontSize: '0.85rem'}}>Search Space</span>
                  <span style={{fontWeight: 'bold', fontFamily: 'monospace'}}>10^16 (10 Quadrillion)</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span style={{color: 'var(--dim)', fontSize: '0.85rem'}}>Brute Force Time</span>
                  <span style={{fontWeight: 'bold', color: 'var(--accent-green)'}}>&gt; 3.17 Years (at 100M/sec)</span>
                </div>
                <div style={{marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed var(--dim)', fontSize: '0.85rem', color: '#ccc'}}>
                  <span style={{color: 'var(--accent-orange)', fontWeight: 'bold'}}>[!] VULNERABILITY:</span> If an attacker knows your birth year (e.g., 1995) and the last 4 digits of your phone number (e.g., 9876), the search space drops from 10^16 to just 10^8. Brute force time becomes <strong style={{color: 'var(--accent-orange)'}}>1 second</strong>.
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="terminal-card">
                <div className="mb-4" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// ENTROPY_GROWTH_CHART</div>
                <div style={{width:'100%', height:'120px', borderLeft:'1px solid var(--dim)', borderBottom:'1px solid var(--dim)'}}>
                  <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="-5 -5 320 110">
                    <polyline fill="none" stroke="var(--fg)" strokeWidth="2" points={chartData.map((v,i) => `${i*10},${100 - (v/maxBits)*100}`).join(' ')} />
                  </svg>
                </div>
                
                <div className="mt-4 mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// THREAT_MODEL_SURVIVAL_TIME</div>
                <div className="flex flex-col gap-2">
                  {Object.entries(res.crack_times_display).slice(1,4).map(([k,v]) => (
                    <div key={k} className="flex justify-between" style={{borderBottom:'1px dashed var(--dim)', paddingBottom:'0.5rem'}}>
                      <span style={{textTransform:'uppercase', fontSize:'0.9rem'}}>{k.replace(/_/g, ' ')}</span>
                      <span style={{fontWeight:'bold'}}>&gt; {v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <AITerminal type="password" data={{password: pw, metrics: {entropyBits: bits, score: res.score, crackTime: res.crack_times_display.offline_fast_hashing_1e10_per_second, warnings}}} beginnerMode={beginnerMode} isHindi={isHindi} />
              
              <div className="terminal-card mt-4">
                <div className="mb-4" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// REALTIME_ATTACK_TRACE</div>
                <div className="flex flex-col gap-4">
                  {res.sequence.length === 0 ? <div style={{color:'var(--dim)'}}>NO PATTERNS DETECTED.</div> : res.sequence.map((item, index) => (
                    <div key={index} style={{borderLeft: '2px solid var(--dim)', paddingLeft: '1rem'}}>
                      <div className="flex justify-between items-center mb-1">
                        <span style={{fontWeight: 'bold', fontSize: '0.9rem', color: item.pattern === 'dictionary' ? '#ff4444' : 'var(--fg)'}}>&gt; {item.token}</span>
                        <span style={{fontSize: '0.8rem', color: 'var(--dim)'}}>[ {(item.guesses_log10 * Math.log2(10)).toFixed(1)} bits ]</span>
                      </div>
                      <div style={{fontSize: '0.8rem', color: 'var(--dim)'}}>
                        {item.pattern.toUpperCase()} MATCH 
                        {item.dictionary_name ? ` (Found in ${item.dictionary_name} dictionary)` : ''}
                        {item.l33t ? ' (Leetspeak substitution detected)' : ''}
                        {item.reversed ? ' (Reversed word)' : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const SteganographyStudio = ({ beginnerMode, isHindi }) => {
      const [origImg, setOrigImg] = useState(null);
      const [stegoImg, setStegoImg] = useState(null);
      const [message, setMessage] = useState('DATA_HIDDEN_SUCCESSFULLY');
      const [extracted, setExtracted] = useState(null);
      const canvas1 = useRef(null);
      const canvas2 = useRef(null);

      const handleUpload = e => {
        if(e.target.files[0]) {
          const url = URL.createObjectURL(e.target.files[0]);
          setOrigImg(url); setStegoImg(null); setExtracted(null);
        }
      };

      const handleEmbed = () => {
        const img = new Image();
        img.onload = () => {
          const cvs = document.createElement('canvas');
          cvs.width = img.width; cvs.height = img.height;
          cvs.getContext('2d').drawImage(img,0,0);
          const dataURL = embedLSB(cvs, message);
          setStegoImg(dataURL);
        };
        img.src = origImg;
      };

      const handleExtract = () => {
        const img = new Image();
        img.onload = () => {
          const cvs = document.createElement('canvas');
          cvs.width = img.width; cvs.height = img.height;
          cvs.getContext('2d').drawImage(img,0,0);
          setExtracted(extractLSB(cvs));
        };
        img.src = stegoImg || origImg;
      };

      useEffect(() => {
        if(origImg && stegoImg && canvas1.current && canvas2.current) {
          const draw = (url, cvs, diffUrl) => {
            const img = new Image();
            img.onload = () => {
              const ctx = cvs.getContext('2d');
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(img, 0, 0, 16, 16, 0, 0, cvs.width, cvs.height);
              
              if(diffUrl) {
                const img2 = new Image();
                img2.onload = () => {
                  const tc1 = document.createElement('canvas'); tc1.width=16; tc1.height=16;
                  tc1.getContext('2d').drawImage(img,0,0,16,16);
                  const d1 = tc1.getContext('2d').getImageData(0,0,16,16).data;
                  
                  const tc2 = document.createElement('canvas'); tc2.width=16; tc2.height=16;
                  tc2.getContext('2d').drawImage(img2,0,0,16,16);
                  const d2 = tc2.getContext('2d').getImageData(0,0,16,16).data;
                  
                  ctx.strokeStyle = '#00FF41'; ctx.lineWidth = 1;
                  const scale = cvs.width / 16;
                  for(let i=0; i<d1.length; i+=4) {
                    if(d1[i]!==d2[i] || d1[i+1]!==d2[i+1] || d1[i+2]!==d2[i+2]) {
                      const px = i/4;
                      ctx.strokeRect((px%16)*scale, Math.floor(px/16)*scale, scale, scale);
                    }
                  }
                };
                img2.src = diffUrl;
              }
            };
            img.src = url;
          };
          draw(origImg, canvas1.current, null);
          draw(stegoImg, canvas2.current, origImg);
        }
      }, [origImg, stegoImg]);

      return (
        <div>
          <div className="text-center mb-4">
            <div className="status-bar">MODULE: STEGANOGRAPHY</div>
            <h1 className="title">Pixel Injection</h1>
            <p className="subtitle">Hide data in plain sight using LSB modification.</p>
          </div>
          
          <div className="grid-2 mb-4">
            <div className="terminal-card">
              <div className="flex justify-between items-center mb-4">
                <div style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// SOURCE_IMAGE</div>
                <label className="terminal-btn">
                  [ LOAD_FILE ]
                  <input type="file" accept="image/png, image/jpeg" style={{display:'none'}} onChange={handleUpload}/>
                </label>
              </div>
              <div style={{border:'1px dashed var(--dim)', minHeight:'250px', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem'}}>
                {origImg ? <img src={origImg} style={{maxHeight:'250px', objectFit:'contain'}} /> : <div style={{color:'var(--dim)'}}>AWAITING_IMAGE...</div>}
              </div>
            </div>

            <div className="terminal-card flex flex-col">
              <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// PAYLOAD_DATA</div>
              <textarea value={message} onChange={e=>setMessage(e.target.value)} className="terminal-input mb-4" style={{flexGrow:1, resize:'none'}} placeholder="ENTER SECRET..."></textarea>
              <div className="flex gap-4 mb-4">
                <button onClick={handleEmbed} disabled={!origImg} className="terminal-btn" style={{flex:1}}>INJECT_DATA</button>
                <button onClick={handleExtract} disabled={!origImg} className="terminal-btn" style={{flex:1}}>EXTRACT_DATA</button>
              </div>
              <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// EXTRACTION_BUFFER</div>
              <div className="terminal-card" style={{minHeight:'60px', padding:'1rem', background:'transparent'}}>
                {extracted || <span style={{color:'var(--dim)'}}>EMPTY</span>}
              </div>
            </div>
          </div>

          {stegoImg && (
            <div className="grid-2">
              <div className="terminal-card">
                <div className="flex justify-between items-center mb-4">
                  <div style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// COMPILED_STEGO_IMAGE</div>
                  <a href={stegoImg} download="secret_image.png" className="terminal-btn" style={{textDecoration: 'none'}}>
                    [ DOWNLOAD ]
                  </a>
                </div>
                <div style={{border:'1px dashed var(--dim)', minHeight:'250px', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem'}}>
                  <img src={stegoImg} style={{maxHeight:'250px', objectFit:'contain'}} />
                </div>
              </div>
              <div className="terminal-card flex flex-col justify-between">
                <div>
                  <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// PIXEL_DIFF_ANALYSIS (12X ZOOM)</div>
                  <p style={{fontSize:'0.8rem', color:'var(--dim)', marginBottom:'1rem'}}>Highlighting modified LSB pixels in 16x16 crop.</p>
                  <div className="flex gap-4 mb-4">
                    <div style={{flex:1}}>
                      <div className="text-center mb-2" style={{fontSize:'0.8rem'}}>ORIGINAL</div>
                      <canvas ref={canvas1} width="192" height="192" style={{width:'100%', aspectRatio:'1/1', border:'1px solid var(--dim)'}}></canvas>
                    </div>
                    <div style={{flex:1}}>
                      <div className="text-center mb-2" style={{fontSize:'0.8rem'}}>MODIFIED</div>
                      <canvas ref={canvas2} width="192" height="192" style={{width:'100%', aspectRatio:'1/1', border:'1px solid var(--fg)'}}></canvas>
                    </div>
                  </div>
                </div>
                <AITerminal type="stego" data={{message: message, note: "Analyze LSB capacity and entropy impacts."}} beginnerMode={beginnerMode} isHindi={isHindi} />
              </div>
            </div>
          )}
        </div>
      );
    }
    const ChallengeStudio = ({ beginnerMode, isHindi }) => {
      const [mission, setMission] = useState(null);
      const [loading, setLoading] = useState(false);
      const [shift, setShift] = useState(0);
      
      const fetchMission = async () => {
        setLoading(true); setMission(null);
        try {
          const res = await fetch(`/api/mission`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ topic: 'caesar', difficulty: 'easy', beginner_mode: beginnerMode })
          });
          const data = await res.json();
          setMission(data);
        } catch(e) {
          setMission({error: true});
        }
        setLoading(false);
      };

      let decrypted = "";
      if (mission && mission.ciphertext) {
        decrypted = caesar(mission.ciphertext, shift, true);
      }

      return (
        <div>
          <div className="text-center mb-4">
            <div className="status-bar">MODULE: FIELD_OPERATIONS</div>
            <h1 className="title">Challenge Mode</h1>
            <p className="subtitle">Intercept and crack AI-generated communications.</p>
          </div>
          
          <div className="grid-2">
            <div className="terminal-card">
              <div className="flex justify-between items-center mb-4">
                <div style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// INTERCEPTED_TRANSMISSION</div>
                <button onClick={fetchMission} disabled={loading} className="terminal-btn">
                  {loading ? 'INTERCEPTING...' : 'NEW_INTERCEPT'}
                </button>
              </div>
              
              {mission?.error ? <div style={{color: '#ff4444'}}>COMMUNICATION FAILED.</div> : 
               !mission ? <div style={{color: 'var(--dim)'}}>AWAITING MISSION...</div> : (
                <div className="flex flex-col gap-4">
                  <div style={{fontWeight: 'bold', fontSize: '1.1rem'}}>&gt; {mission.title}</div>
                  <div style={{fontSize: '0.9rem', color: 'var(--dim)', fontStyle: 'italic'}}>{mission.story}</div>
                  
                  <div className="terminal-card" style={{wordBreak: 'break-all', minHeight:'60px', padding:'1rem', background:'rgba(0,255,65,0.05)', fontWeight:'bold'}}>
                    {mission.ciphertext}
                  </div>
                  
                  <div style={{fontSize: '0.9rem'}}><span style={{color:'var(--dim)'}}>GOAL:</span> {mission.goal}</div>
                </div>
              )}
            </div>

            <div className="terminal-card text-center overflow-hidden flex flex-col justify-between">
              <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem', textAlign:'left'}}>// CAESAR_DECRYPTOR</div>
              
              <div style={{display:'flex', justifyContent:'center', margin: '1rem 0'}}>
                <svg viewBox="-110 -110 220 220" width="180" height="180">
                  <circle cx="0" cy="0" r="100" fill="none" stroke="var(--dim)" />
                  {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l, i) => {
                    const a = (i/26)*2*Math.PI - Math.PI/2;
                    return <text key={`out-${i}`} x={90*Math.cos(a)} y={90*Math.sin(a)} fill="var(--dim)" fontSize="12" textAnchor="middle" dominantBaseline="middle" fontFamily="monospace">{l}</text>;
                  })}
                  <g style={{transition: 'transform 0.2s linear', transform: `rotate(${-shift * (360/26)}deg)`, transformOrigin: '0 0'}}>
                    <circle cx="0" cy="0" r="65" fill="none" stroke="var(--fg)" />
                    {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l, i) => {
                      const a = (i/26)*2*Math.PI - Math.PI/2;
                      return <text key={`in-${i}`} x={55*Math.cos(a)} y={55*Math.sin(a)} fill="var(--fg)" fontSize="10" textAnchor="middle" dominantBaseline="middle" fontFamily="monospace" transform={`rotate(${shift * (360/26)}, ${55*Math.cos(a)}, ${55*Math.sin(a)})`}>{l}</text>;
                    })}
                  </g>
                </svg>
              </div>
              
              <div>
                <div className="flex justify-between mb-2"><span>SHIFT</span> <span>{shift}</span></div>
                <div className="flex" style={{gap: '1rem', alignItems: 'center'}}>
                  <input type="range" min="-100" max="100" value={shift} onChange={e=>setShift(+e.target.value)} style={{flex: 1, cursor: 'pointer', accentColor: '#00FF41'}} />
                  <input type="number" value={shift} onChange={e=>setShift(+e.target.value)} className="terminal-input" style={{width: '80px', padding: '0.2rem 0.5rem', textAlign: 'center'}} />
                </div>
              </div>
              
              <div className="terminal-card mt-4" style={{wordBreak: 'break-all', minHeight:'80px', padding:'1rem', background:'transparent'}}>
                <div style={{color:'var(--dim)', fontSize:'0.7rem', marginBottom:'0.5rem'}}>// LIVE_DECRYPTION_BUFFER</div>
                {decrypted}
              </div>
            </div>
          </div>
        </div>
      );
    };

    const CipherBharati = ({ beginnerMode, isHindi }) => {
      const [plain, setPlain] = useState("नमस्ते");
      const [shift, setShift] = useState(3);
      
      const hindiAlphabet = "अआइईउऊऋएऐओऔअंअःकखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह".split("");
      
      const shiftDevanagari = (text, s) => {
        return text.split('').map(c => {
          const code = c.charCodeAt(0);
          if (code >= 0x0900 && code <= 0x097F) {
            return String.fromCharCode(((code - 0x0900 + s) % 128 + 128) % 128 + 0x0900);
          }
          return c;
        }).join('');
      };

      return (
        <div>
          <div className="text-center mb-4">
            <div className="status-bar" style={{color: 'var(--accent-purple)'}}>MODULE: CIPHER_BHARATI</div>
            <h1 className="title" style={{color: 'var(--accent-purple)'}}>Devanagari Cipher</h1>
            <p className="subtitle">World's first Hindi cryptographic visual engine.</p>
          </div>
          
          <div className="terminal-card mb-4" style={{border: '1px solid var(--accent-purple)', background: 'var(--panel-bg)'}}>
             <div className="mb-2" style={{color: 'var(--accent-purple)', fontSize: '0.8rem'}}>// THE_CONCEPT</div>
             <p style={{color: '#aaa', fontSize: '0.95rem', lineHeight: '1.6'}}>
               Most classical ciphers (like the Caesar Cipher) are designed for the 26-letter English alphabet. But what happens when we apply modular arithmetic to the 46 core characters of the Devanagari script?
               <br/><br/>
               The <b>Devanagari Cipher Wheel</b> maps the ancient Sanskrit/Hindi alphabet onto a cryptographic rotor. By sliding the inner wheel, you create a <i>polyalphabetic substitution</i> that scrambles vowels, consonants, and matras in real-time, demonstrating that cryptography is independent of language.
             </p>
          </div>

          <div className="grid-2">
            <div className="terminal-card text-center flex flex-col justify-between" style={{border: '1px solid var(--dim)'}}>
              <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem', textAlign:'left'}}>// DEVANAGARI_WHEEL</div>
              <div style={{display:'flex', justifyContent:'center', margin: '2rem 0'}}>
                <svg viewBox="-150 -150 300 300" width="220" height="220">
                  <circle cx="0" cy="0" r="140" fill="none" stroke="var(--dim)" />
                  {hindiAlphabet.map((l, i) => {
                    const a = (i/46)*2*Math.PI - Math.PI/2;
                    return <text key={`out-${i}`} x={125*Math.cos(a)} y={125*Math.sin(a)} fill="var(--dim)" fontSize="12" textAnchor="middle" dominantBaseline="middle">{l}</text>;
                  })}
                  <g style={{transition: 'transform 0.2s linear', transform: `rotate(${-shift * (360/46)}deg)`, transformOrigin: '0 0'}}>
                    <circle cx="0" cy="0" r="105" fill="none" stroke="var(--accent-purple)" />
                    {hindiAlphabet.map((l, i) => {
                      const a = (i/46)*2*Math.PI - Math.PI/2;
                      return <text key={`in-${i}`} x={90*Math.cos(a)} y={90*Math.sin(a)} fill="var(--accent-purple)" fontSize="12" textAnchor="middle" dominantBaseline="middle" transform={`rotate(${shift * (360/46)}, ${90*Math.cos(a)}, ${90*Math.sin(a)})`}>{l}</text>;
                    })}
                  </g>
                </svg>
              </div>
              <div>
                <div className="flex justify-between mb-2"><span>SHIFT VALUE</span> <span style={{color: 'var(--accent-purple)', fontWeight: 'bold'}}>{shift}</span></div>
                <input type="range" min="-46" max="46" value={shift} onChange={e=>setShift(+e.target.value)} style={{width: '100%', cursor: 'pointer', accentColor: 'var(--accent-purple)'}} />
              </div>
            </div>
            
            <div className="terminal-card flex flex-col" style={{border: '1px solid var(--dim)'}}>
              <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// INDIC_INPUT</div>
              <textarea value={plain} onChange={e=>setPlain(e.target.value)} className="terminal-input mb-4" style={{height:'100px', resize:'none', fontSize:'1.5rem', borderColor: 'var(--accent-purple)'}} />
              
              <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// INDIC_CIPHERTEXT</div>
              <div className="terminal-card" style={{fontSize: '2rem', padding:'1rem', background:'rgba(177, 0, 255, 0.05)', minHeight: '120px', wordBreak: 'break-all', color: 'var(--accent-purple)', border: '1px dashed var(--accent-purple)'}}>
                {shiftDevanagari(plain, shift)}
              </div>
            </div>
          </div>
        </div>
      );
    };

    const KautilyaModule = () => {
      const milestones = [
        { year: "1900 BC", title: "Egypt: Non-standard Hieroglyphs", desc: "The oldest known example of cryptography. Scribes used unusual hieroglyphs on the tomb of Khnumhotep II to add mystery and authority, not necessarily for secrecy." },
        { year: "1500 BC", title: "Mesopotamia: Encrypted Glazes", desc: "A potter encrypts his secret recipe for pottery glazes, protecting his intellectual property." },
        { year: "600 BC", title: "Hebrew: Atbash Cipher", desc: "A substitution cipher originally used for the Hebrew alphabet, where the first letter is replaced by the last, the second by the second to last, etc." },
        { year: "400 BC", title: "Sparta: The Scytale", desc: "A transposition cipher device consisting of a cylinder with a strip of parchment wound around it. Messages were written across the parchment, making it unreadable when unwound." },
        { year: "300 BC", title: "India: Mlecchita Vikalpa", desc: "Kautilya's Arthashastra mentions a sophisticated spy network (Gudhapurusha). One of the 64 classical arts (Kalas) is Mlecchita Vikalpa: the art of secret writing using phonetic pairings." },
        { year: "100 BC", title: "Rome: Caesar Cipher", desc: "Julius Caesar uses a simple shift cipher (shifting letters by 3 positions) to communicate securely with his generals." },
        { year: "800 AD", title: "Arabia: Frequency Analysis", desc: "Al-Kindi invents cryptanalysis by analyzing the frequency of letters in the Quran, allowing polymaths to break monoalphabetic substitution ciphers." },
        { year: "1467 AD", title: "Italy: Alberti Cipher Disk", desc: "Leon Battista Alberti invents the first polyalphabetic cipher using a mechanical disk, vastly increasing cryptographic security." },
        { year: "1553 AD", title: "France: Vigenère Cipher", desc: "A polyalphabetic cipher using a series of interwoven Caesar ciphers based on a keyword. It remained unbroken for three centuries." },
        { year: "1917 AD", title: "USA: One-Time Pad", desc: "Gilbert Vernam invents the One-Time Pad. If the key is truly random, as long as the message, and never reused, it is mathematically unbreakable." },
        { year: "1940s", title: "Bletchley Park: Enigma", desc: "Alan Turing and his team build the Bombe machine to break the Enigma cipher used by the Axis powers during WWII, ushering in the era of computational cryptanalysis." },
        { year: "1970s", title: "The Modern Era: RSA", desc: "Rivest, Shamir, and Adleman (RSA) invent the first practical public-key cryptosystem, securing the foundation of the modern internet." }
      ];

      const [visibleIndexes, setVisibleIndexes] = useState(new Set());
      const observerRef = useRef(null);
      const itemsRef = useRef([]);

      useEffect(() => {
        observerRef.current = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const idx = Number(entry.target.getAttribute('data-idx'));
              setVisibleIndexes(prev => new Set(prev).add(idx));
            }
          });
        }, { threshold: 0.2 });
        
        itemsRef.current.forEach(item => {
          if (item) observerRef.current.observe(item);
        });
        
        return () => {
          if (observerRef.current) observerRef.current.disconnect();
        };
      }, []);

      return (
        <div>
          <div className="text-center mb-8">
            <div className="status-bar" style={{color: 'var(--accent-orange)'}}>MODULE: HERITAGE_TIMELINE</div>
            <h1 className="title" style={{color: 'var(--accent-orange)'}}>The History of Secrecy</h1>
            <p className="subtitle">From Egyptian tombs to the Modern Era, tracking 4000 years of cryptography.</p>
          </div>
          
          <div style={{maxWidth: '800px', margin: '0 auto', paddingLeft: '2rem', borderLeft: '2px solid var(--dim)'}}>
            {milestones.map((m, i) => {
               const isVisible = visibleIndexes.has(i);
               const isIndia = m.title.includes("India");
               
               return (
                 <div 
                   key={i} 
                   ref={el => itemsRef.current[i] = el}
                   data-idx={i}
                   style={{
                     marginBottom: '4rem', 
                     position: 'relative',
                     opacity: isVisible ? 1 : 0,
                     transform: isVisible ? 'translateX(0)' : 'translateX(-50px)',
                     transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                     transitionDelay: `${(i % 3) * 0.1}s`
                   }}
                 >
                   {/* Timeline Node */}
                   <div style={{
                     position: 'absolute', 
                     left: '-2.65rem', 
                     top: '0.2rem', 
                     width: '1.2rem', 
                     height: '1.2rem', 
                     borderRadius: '50%', 
                     background: isIndia ? 'var(--accent-orange)' : 'var(--bg)',
                     border: `2px solid ${isIndia ? 'var(--accent-orange)' : 'var(--fg)'}`,
                     boxShadow: isIndia ? '0 0 10px var(--accent-orange)' : 'none',
                     transition: 'all 0.3s'
                   }}></div>
                   
                   <div className="terminal-card" style={{
                     border: `1px solid ${isIndia ? 'var(--accent-orange)' : 'var(--dim)'}`,
                     background: isIndia ? 'rgba(255, 81, 0, 0.05)' : 'var(--panel-bg)'
                   }}>
                     <div style={{color: isIndia ? 'var(--accent-orange)' : 'var(--dim)', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 'bold'}}>{m.year}</div>
                     <h3 style={{color: isIndia ? 'var(--accent-orange)' : 'var(--fg)', marginBottom: '0.5rem', fontSize: '1.2rem'}}>{m.title}</h3>
                     <p style={{color: '#aaa', fontSize: '1rem', lineHeight: '1.6'}}>{m.desc}</p>
                     
                     {isIndia && (
                        <div style={{marginTop: '1.5rem', padding: '1rem', background: 'rgba(0,0,0,0.5)', border: '1px dashed var(--accent-orange)'}}>
                          <div style={{color: 'var(--accent-orange)', fontSize: '0.8rem', marginBottom: '0.5rem'}}>// THE_ARTHASHASTRA_SPY_NETWORK</div>
                          <p style={{color: '#ddd', fontSize: '0.9rem'}}>Kautilya's statecraft relied heavily on Gudhapurusha (spies). They used secret writing to transmit vital state secrets across the Mauryan Empire. Mlecchita Vikalpa is one of the earliest documented substitution ciphers in human history, demonstrating India's advanced understanding of linguistics and obfuscation.</p>
                        </div>
                     )}
                   </div>
                 </div>
               );
            })}
          </div>
        </div>
      );
    };

    const FactModule = ({ beginnerMode, isHindi }) => {
      const [fact, setFact] = useState("LOADING KNOWLEDGE BASE...");
      
      useEffect(() => {
        const fetchFact = async () => {
          try {
            const res = await fetch(`/api/fact`, {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({ action: 'exploring', cipher: 'cryptography', beginner_mode: beginnerMode, isHindi: isHindi })
            });
            const data = await res.json();
            setFact(data.fact || "No fact available.");
          } catch(e) {
            setFact("CONNECTION TO UNIVERSITY ARCHIVE FAILED.");
          }
        };
        fetchFact();
        const interval = setInterval(fetchFact, 120000); // Fetch a new fact every 2 minutes
        return () => clearInterval(interval);
      }, [beginnerMode]);

      return (
        <div className="terminal-card mt-8 flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <div style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// BROADCAST: DID_YOU_KNOW</div>
          </div>
          <div style={{color:'var(--fg)', fontSize:'0.9rem', whiteSpace:'pre-wrap'}}>
            &gt; {fact}
          </div>
        </div>
      );
    };
    const KryptaGuru = () => {
      const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || 'AQ.Ab8RN6I5tBnL36TUSgwAnGutxgj5FNAAvpXZGAU9DzcmJibVEw');
      const [messages, setMessages] = useState([
        { role: 'model', parts: [{ text: "Greetings! I am Krypta Guru. Ask me anything about cryptography, and I will explain it to you from the ground up, Feynman-style! 🚀" }] }
      ]);
      const [input, setInput] = useState('');
      const [loading, setLoading] = useState(false);
      const chatEndRef = useRef(null);

      const saveKey = (e) => {
        const val = e.target.value;
        setApiKey(val);
        localStorage.setItem('gemini_api_key', val);
      };

      const sendMessage = async () => {
        if (!input.trim() || !apiKey) return;
        
        const userMsg = { role: 'user', parts: [{ text: input }] };
        const newHistory = [...messages, userMsg];
        setMessages(newHistory);
        setInput('');
        setLoading(true);

        try {
          const payload = {
            system_instruction: {
              parts: [{ text: "You are Krypta Guru, an AI cryptography tutor. Explain concepts in a Feynman style—from very basics to advanced—and in a fun, engaging way. You are part of the Bharat Krypta OS platform. Keep responses formatted in clean markdown, avoiding overly long text blocks." }]
            },
            contents: newHistory.map(m => ({ role: m.role, parts: m.parts }))
          };

          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          const data = await res.json();
          if (data.error) throw new Error(data.error.message);
          
          const aiText = data.candidates[0].content.parts[0].text;
          setMessages(prev => [...prev, { role: 'model', parts: [{ text: aiText }] }]);
        } catch (err) {
          setMessages(prev => [...prev, { role: 'model', parts: [{ text: `[ERROR] Connection failed: ${err.message}` }] }]);
        } finally {
          setLoading(false);
        }
      };

      useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, [messages]);

      return (
        <div>
          <div className="text-center mb-8">
            <div className="status-bar" style={{color: 'var(--accent-green)'}}>MODULE: KRYPTA_GURU</div>
            <h1 className="title">AI Tutor</h1>
            <p className="subtitle">Feynman-style cryptography explanations.</p>
          </div>

          <div className="terminal-card mb-4" style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
            <div style={{color: 'var(--dim)', fontSize: '0.8rem', whiteSpace: 'nowrap'}}>// GEMINI_API_KEY</div>
            <input type="password" value={apiKey} onChange={saveKey} className="terminal-input" placeholder="Paste your Gemini API key here to initialize link..." style={{flexGrow: 1}} />
          </div>

          <div className="terminal-card flex flex-col" style={{height: '60vh'}}>
            <div style={{flexGrow: 1, overflowY: 'auto', paddingRight: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem'}}>
              {messages.map((m, i) => (
                <div key={i} style={{alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%'}}>
                  <div style={{fontSize: '0.8rem', color: m.role === 'user' ? 'var(--accent-orange)' : 'var(--fg)', marginBottom: '0.2rem'}}>
                    {m.role === 'user' ? '> OPERATIVE' : '> KRYPTA_GURU'}
                  </div>
                  <div style={{
                    padding: '1rem', 
                    border: `1px solid ${m.role === 'user' ? 'var(--accent-orange)' : 'var(--dim)'}`,
                    background: m.role === 'user' ? 'rgba(255,0,60,0.05)' : 'rgba(0,255,65,0.05)',
                    color: '#ddd',
                    lineHeight: '1.5'
                  }}>
                    {m.parts[0].text}
                  </div>
                </div>
              ))}
              {loading && (
                <div style={{alignSelf: 'flex-start'}}>
                  <div style={{fontSize: '0.8rem', color: 'var(--fg)', marginBottom: '0.2rem'}}>&gt; KRYPTA_GURU</div>
                  <div style={{padding: '1rem', border: '1px dashed var(--fg)', color: 'var(--fg)'}}>PROCESSING_QUERY <span className="terminal-cursor"></span></div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div style={{display: 'flex', gap: '1rem'}}>
              <input 
                type="text" 
                value={input} 
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                className="terminal-input" 
                placeholder="Ask a question..." 
                style={{flexGrow: 1}} 
                disabled={!apiKey || loading}
              />
              <button className="terminal-btn" onClick={sendMessage} disabled={!apiKey || loading}>
                [ TRANSMIT ]
              </button>
            </div>
          </div>
        </div>
      );
    };
    const UniverseCanvas = ({ password }) => {
      const mountRef = useRef(null);
      const passwordRef = useRef(password);

      useEffect(() => {
        passwordRef.current = password;
      }, [password]);

      useEffect(() => {
        if (!mountRef.current || !window.THREE) return;
        const currentMount = mountRef.current;
        
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x050505);

        const camera = new THREE.PerspectiveCamera(45, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
        camera.position.z = 20;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        currentMount.appendChild(renderer.domElement);

        const ambient = new THREE.AmbientLight(0x222222);
        scene.add(ambient);
        const pointLight = new THREE.PointLight(0xffffff, 1.5, 100);
        pointLight.position.set(10, 10, 10);
        scene.add(pointLight);

        const geom = new THREE.IcosahedronGeometry(4, 4);
        const positionAttribute = geom.attributes.position;
        const originalPositions = new Float32Array(positionAttribute.count * 3);
        for (let i = 0; i < positionAttribute.count; i++) {
          originalPositions[i*3] = positionAttribute.getX(i);
          originalPositions[i*3+1] = positionAttribute.getY(i);
          originalPositions[i*3+2] = positionAttribute.getZ(i);
        }
        
        const mat = new THREE.MeshPhongMaterial({
          color: 0x00ff41,
          emissive: 0x003300,
          wireframe: true,
          transparent: true,
          opacity: 0.8
        });
        const core = new THREE.Mesh(geom, mat);
        scene.add(core);

        const rings = new THREE.Group();
        scene.add(rings);
        
        const createRing = (color, radius) => {
          const g = new THREE.TorusGeometry(radius, 0.05, 16, 100);
          const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 });
          return new THREE.Mesh(g, m);
        };

        const upperRing = createRing(0x00ffff, 6);
        const lowerRing = createRing(0x00ff41, 7);
        const numRing = createRing(0xff003c, 8);
        const symRing = createRing(0x9d00ff, 9);

        rings.add(upperRing);
        rings.add(lowerRing);
        rings.add(numRing);
        rings.add(symRing);

        let animationId;
        let targetSpikiness = 0;
        let currentSpikiness = 0;

        const animate = () => {
          animationId = requestAnimationFrame(animate);
          
          const pw = passwordRef.current || "";
          const zxc = typeof zxcvbn === 'function' ? zxcvbn(pw) : { score: 0 };
          
          const numUpper = (pw.match(/[A-Z]/g) || []).length;
          const numLower = (pw.match(/[a-z]/g) || []).length;
          const numDigit = (pw.match(/[0-9]/g) || []).length;
          const numSym = (pw.match(/[^a-zA-Z0-9]/g) || []).length;
          
          targetSpikiness = zxc.score;
          
          currentSpikiness += (targetSpikiness - currentSpikiness) * 0.05;

          const time = Date.now() * 0.001;
          const pos = core.geometry.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            const ox = originalPositions[i*3];
            const oy = originalPositions[i*3+1];
            const oz = originalPositions[i*3+2];
            
            const noise = Math.sin(ox * 2 + time) * Math.cos(oy * 2 + time) * Math.sin(oz * 2 + time);
            const displacement = 1 + (noise * currentSpikiness * 0.2) + (pw.length * 0.02);

            pos.setXYZ(i, ox * displacement, oy * displacement, oz * displacement);
          }
          pos.needsUpdate = true;

          core.rotation.x += 0.005;
          core.rotation.y += 0.005;

          upperRing.visible = numUpper > 0;
          lowerRing.visible = numLower > 0;
          numRing.visible = numDigit > 0;
          symRing.visible = numSym > 0;
          
          upperRing.rotation.x = time * 0.5;
          upperRing.rotation.y = time * 0.3;
          lowerRing.rotation.x = time * -0.4;
          lowerRing.rotation.y = time * 0.6;
          numRing.rotation.x = time * 0.7;
          numRing.rotation.y = time * -0.2;
          symRing.rotation.x = time * -0.3;
          symRing.rotation.y = time * -0.5;

          upperRing.scale.setScalar(1 + numUpper * 0.05);
          lowerRing.scale.setScalar(1 + numLower * 0.02);
          numRing.scale.setScalar(1 + numDigit * 0.05);
          symRing.scale.setScalar(1 + numSym * 0.1);

          renderer.render(scene, camera);
        };

        animate();

        const handleResize = () => {
          camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        };
        window.addEventListener('resize', handleResize);

        return () => {
          cancelAnimationFrame(animationId);
          window.removeEventListener('resize', handleResize);
          currentMount.removeChild(renderer.domElement);
          geom.dispose();
          mat.dispose();
          renderer.dispose();
        };
      }, []);

      return <div ref={mountRef} style={{ width: '100%', height: '100%', minHeight: '400px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--dim)' }} />;
    };

    const TopologicalAnalysis = () => {
      const [pwLeft, setPwLeft] = useState('Krypta2026!');
      const [pwRight, setPwRight] = useState('password123');
      const [compareMode, setCompareMode] = useState(false);

      const getStats = (pw) => {
        const z = typeof zxcvbn === 'function' ? zxcvbn(pw) : { score: 0, guesses_log10: 0 };
        return {
          entropy: z.guesses_log10 * Math.log2(10),
          score: z.score,
          len: pw.length,
          diversity: new Set(pw).size
        };
      };

      const renderPanel = (pw, setPw, title) => {
        const stats = getStats(pw);
        return (
          <div className="flex flex-col gap-4" style={{ flex: 1 }}>
            <div className="terminal-card" style={{ padding: '1rem', background: 'rgba(0, 0, 0, 0.5)', border: '1px solid var(--dim)' }}>
              <div style={{ color: 'var(--accent-green)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>// {title}</div>
              <input 
                type="text" 
                value={pw} 
                onChange={e => setPw(e.target.value)} 
                className="terminal-input mb-4" 
                style={{ fontSize: '1.2rem', width: '100%' }}
              />
              <div className="grid-2" style={{ fontSize: '0.8rem', color: '#aaa' }}>
                <div>ENTROPY: <span style={{ color: 'var(--fg)', fontWeight: 'bold' }}>{stats.entropy.toFixed(1)} bits</span></div>
                <div>DIVERSITY: <span style={{ color: 'var(--fg)', fontWeight: 'bold' }}>{stats.diversity} chars</span></div>
                <div>LENGTH: <span style={{ color: 'var(--fg)', fontWeight: 'bold' }}>{stats.len}</span></div>
                <div>SCORE: <span style={{ color: 'var(--accent-orange)', fontWeight: 'bold' }}>{stats.score}/4</span></div>
              </div>
              
              <div className="mt-4 flex gap-2 flex-wrap">
                <button className="terminal-btn" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }} onClick={() => setPw(pw + '!')}>[+ SYMBOL]</button>
                <button className="terminal-btn" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }} onClick={() => setPw(pw + '9')}>[+ NUMBER]</button>
                <button className="terminal-btn" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }} onClick={() => setPw(pw.split('').sort(()=>0.5-Math.random()).join(''))}>[SHUFFLE]</button>
              </div>
            </div>
            
            <div style={{ flexGrow: 1, position: 'relative' }}>
              <UniverseCanvas password={pw} />
            </div>
          </div>
        );
      };

      return (
        <div>
          <div className="text-center mb-6">
            <div className="status-bar" style={{color: 'var(--accent-green)'}}>MODULE: TOPOLOGICAL_ANALYSIS</div>
            <h1 className="title">Password Universe</h1>
            <p className="subtitle">3D Password Geometry Explorer. Morph structure via entropy.</p>
          </div>

          <div className="flex justify-center mb-6">
            <button 
              className={`terminal-btn ${compareMode ? 'active' : ''}`} 
              onClick={() => setCompareMode(!compareMode)}
            >
              {compareMode ? '[ DISABLE COMPARISON ]' : '[ ENABLE COMPARISON MODE ]'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '2rem', flexDirection: compareMode ? 'row' : 'column' }}>
            {renderPanel(pwLeft, setPwLeft, 'PRIMARY_STRUCTURE')}
            {compareMode && renderPanel(pwRight, setPwRight, 'SECONDARY_STRUCTURE')}
          </div>
          
          <div className="terminal-card mt-6" style={{ border: '1px dashed var(--accent-orange)' }}>
            <div style={{ color: 'var(--accent-orange)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>// VISUAL_EXPLANATION</div>
            <div style={{ color: '#ddd', fontSize: '0.9rem', lineHeight: '1.6' }}>
              <span style={{ color: 'var(--fg)', fontWeight: 'bold' }}>Core Pulsation:</span> The central geometry reacts to overall entropy. A chaotic, highly secure password forces the core into extreme structural variations, representing difficulty of traversal.<br/>
              <span style={{ color: 'var(--accent-green)', fontWeight: 'bold' }}>Orbital Rings:</span> Each orbital plane represents a character class (Upper, Lower, Number, Symbol). As you add diverse characters, new rings emerge and accelerate, demonstrating an expanded search space.<br/>
              <span style={{ color: '#aaa' }}>This is an educational visualization. The exact topology is procedurally determined by the cryptographic hash of the input interacting with length and entropy parameters.</span>
            </div>
          </div>
        </div>
      );
    };

    const UserDashboard = ({ progress }) => {
      const allModules = [
        { id: 'cipher', name: 'CIPHER STUDIO', icon: '🔠', desc: 'Classical Encryption Algorithms' },
        { id: 'password', name: 'PASSWORD PHYSICS', icon: '🛡️', desc: 'Entropy & Attack Vectors' },
        { id: 'stego', name: 'PIXEL INJECTION', icon: '👁️', desc: 'LSB Steganography' },
        { id: 'bharati', name: 'CIPHER BHARATI', icon: '🕉️', desc: 'Devanagari Cryptography' },
        { id: 'kautilya', name: 'KAUTILYA HERITAGE', icon: '📜', desc: 'The History of Secrecy' },
        { id: 'kryptaguru', name: 'KRYPTA GURU', icon: '🤖', desc: 'AI Cryptography Tutor' },
        { id: 'learnacademy', name: 'LEARN ACADEMY', icon: '🎓', desc: 'Interactive Crypto Curriculum' },
        { id: 'topological', name: 'PASSWORD UNIVERSE', icon: '🌌', desc: '3D Topological Analysis' }
      ];

      const completedCount = allModules.filter(m => progress.includes(m.id)).length;
      const progressPercent = Math.round((completedCount / allModules.length) * 100);

      return (
        <div>
          <div className="text-center mb-8">
            <div className="status-bar" style={{color: 'var(--accent-orange)'}}>MODULE: USER_DASHBOARD</div>
            <h1 className="title">Operative Profile</h1>
            <p className="subtitle">Track your cryptographic training progress.</p>
          </div>

          <div className="grid-2">
            <div className="terminal-card">
              <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// OVERALL_COMPLETION</div>
              <div className="flex justify-between items-end mb-2">
                <div>
                  <span style={{fontSize:'3rem', fontWeight:'bold', lineHeight:'1'}}>{progressPercent}%</span>
                </div>
                <div className="text-right">
                  <div style={{color:'var(--dim)', fontSize:'0.8rem'}}>RANK</div>
                  <div style={{fontWeight:'bold', color: progressPercent === 100 ? 'var(--fg)' : 'var(--accent-orange)'}}>
                    {progressPercent === 100 ? '[ MASTER CRYPTOGRAPHER ]' : '[ INITIATE ]'}
                  </div>
                </div>
              </div>
              <div className="progress-track" style={{marginBottom: '2rem'}}>
                <div className="progress-fill" style={{width: `${progressPercent}%`, background: progressPercent === 100 ? 'var(--fg)' : 'var(--accent-orange)'}}></div>
              </div>

              <div className="mb-2" style={{color: 'var(--dim)', fontSize: '0.8rem'}}>// MODULE_STATUS</div>
              <div className="flex flex-col gap-2">
                {allModules.map(m => {
                  const isDone = progress.includes(m.id);
                  return (
                    <div key={m.id} style={{padding: '1rem', border: `1px solid ${isDone ? 'var(--fg)' : 'var(--dim)'}`, background: isDone ? 'rgba(0,255,65,0.05)' : 'transparent', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <div className="flex items-center gap-3">
                        <span style={{fontSize: '1.5rem'}}>{m.icon}</span>
                        <div>
                          <div style={{fontWeight: 'bold', color: isDone ? 'var(--fg)' : 'var(--dim)'}}>{m.name}</div>
                          <div style={{fontSize: '0.8rem', color: '#aaa'}}>{m.desc}</div>
                        </div>
                      </div>
                      <div style={{fontWeight: 'bold', color: isDone ? 'var(--fg)' : 'var(--dim)'}}>
                        {isDone ? '[ VERIFIED ]' : '[ PENDING ]'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="terminal-card flex flex-col justify-between" style={{border: '1px solid var(--accent-orange)'}}>
              <div>
                <div className="mb-2" style={{color: 'var(--accent-orange)', fontSize: '0.8rem'}}>// ACHIEVEMENTS_LOG</div>
                <div className="flex flex-col gap-4">
                  <div style={{padding: '1rem', borderLeft: '2px solid var(--fg)', background: 'rgba(0,255,65,0.05)'}}>
                    <div style={{fontWeight: 'bold', color: 'var(--fg)'}}>SYSTEM BOOT COMPLETE</div>
                    <div style={{fontSize: '0.85rem', color: '#aaa'}}>Successfully initialized the Krypta OS terminal.</div>
                  </div>
                  {progress.includes('kautilya') && (
                    <div style={{padding: '1rem', borderLeft: '2px solid var(--fg)', background: 'rgba(0,255,65,0.05)'}}>
                      <div style={{fontWeight: 'bold', color: 'var(--fg)'}}>HISTORIAN</div>
                      <div style={{fontSize: '0.85rem', color: '#aaa'}}>Reviewed the 4000-year history of cryptography.</div>
                    </div>
                  )}
                  {progress.includes('password') && (
                    <div style={{padding: '1rem', borderLeft: '2px solid var(--fg)', background: 'rgba(0,255,65,0.05)'}}>
                      <div style={{fontWeight: 'bold', color: 'var(--fg)'}}>ENTROPY ANALYST</div>
                      <div style={{fontSize: '0.85rem', color: '#aaa'}}>Calculated brute-force resistance models.</div>
                    </div>
                  )}
                </div>
              </div>
              
              {progressPercent === 100 && (
                <div className="mt-8 text-center p-4" style={{background: 'rgba(0,255,65,0.1)', border: '1px dashed var(--fg)'}}>
                  <div style={{fontWeight: 'bold', color: 'var(--fg)', marginBottom: '0.5rem'}}>[!] CERTIFICATE UNLOCKED</div>
                  <button className="terminal-btn" onClick={() => alert('Certificate generation initiated! (Hackathon Demo)')}>DOWNLOAD CERTIFICATE</button>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    };
    const INITIAL_MODULES = [
      {
        id: 1, level: "Basic", title: "1. The Concept of Secrecy",
        content: "Cryptography is the science of keeping information secret. Imagine you want to send a locked box to a friend, but anyone can intercept it. If you both have a copy of the key, your friend can open it safely. In cryptography, the box is your message (plaintext), and the key is a secret rule used to scramble it (ciphertext)."
      },
      {
        id: 2, level: "Basic", title: "2. The Caesar Cipher",
        content: "Used by Julius Caesar, this is one of the simplest encryption techniques. It's a substitution cipher where each letter in the plaintext is replaced by a letter some fixed number of positions down the alphabet. For example, with a shift of 1, A would be replaced by B, B would become C, and so on."
      },
      {
        id: 3, level: "Basic", title: "3. Frequency Analysis",
        content: "If you just shift letters (like the Caesar Cipher), the underlying language's patterns remain. In English, 'E' is the most common letter. If 'X' is the most common letter in a ciphertext, 'X' is probably 'E'. This technique, discovered by Al-Kindi in the 9th century, broke all simple substitution ciphers."
      },
      {
        id: 4, level: "Basic", title: "4. The Vigenere Cipher",
        content: "To defeat frequency analysis, the Vigenere cipher uses a keyword to shift letters by different amounts. If your keyword is 'CAT' (shifts: C=2, A=0, T=19), the first letter of your message is shifted by 2, the second by 0, the third by 19, then it repeats. This flattens the frequency distribution."
      },
      {
        id: 5, level: "Intermediate", title: "5. One-Time Pad",
        content: "The One-Time Pad is the only truly unbreakable cipher in existence. It requires a random key that is exactly as long as the message itself, never reused, and kept completely secret. Because every letter is shifted by a truly random amount, the ciphertext contains no patterns at all."
      },
      {
        id: 6, level: "Intermediate", title: "6. Mechanical Encryption (The Enigma)",
        content: "During WWII, the Germans used the Enigma machine. It used a series of electromechanical rotors to change the substitution alphabet with every single keypress. Typing 'A' might output 'K' the first time, and 'T' the next time. It was cracked by Alan Turing and his team at Bletchley Park using early computers."
      },
      {
        id: 7, level: "Intermediate", title: "7. The Key Distribution Problem",
        content: "For thousands of years, cryptography had a fatal flaw: how do you get the secret key to your friend without someone intercepting it? If you can securely meet to share a key, why not just share the message? This paradox haunted cryptographers until the 1970s."
      },
      {
        id: 8, level: "Intermediate", title: "8. Diffie-Hellman Key Exchange",
        content: "In 1976, Whitfield Diffie and Martin Hellman solved the key distribution problem. Using modular arithmetic (clock math), two people can publicly exchange numbers and mix them with their own secret numbers to independently arrive at the exact same shared secret, even if a spy is watching everything!"
      },
      {
        id: 9, level: "Intermediate", title: "9. Public Key Cryptography (Asymmetric)",
        content: "Instead of one shared key, you have two mathematically linked keys: a Public Key and a Private Key. You share your Public Key with the world. Anyone can use it to lock a box (encrypt a message) and send it to you. But ONLY your Private Key can unlock it."
      },
      {
        id: 10, level: "Advanced", title: "10. RSA Algorithm",
        content: "RSA (Rivest-Shamir-Adleman) is the most famous public-key system. It relies on the mathematical fact that it's very easy to multiply two large prime numbers together, but incredibly difficult for a computer to factor the result back into the original primes. This one-way function powers internet security."
      },
      {
        id: 11, level: "Advanced", title: "11. Hash Functions",
        content: "A hash function is like a digital fingerprint machine. It takes any amount of data (a password, a file) and squashes it into a fixed-length string of characters (like SHA-256). You can't reverse a hash to get the file back, and changing even one pixel of an image completely changes its hash."
      },
      {
        id: 12, level: "Advanced", title: "12. Digital Signatures",
        content: "By reversing the Public Key concept, you can 'sign' a document. You hash a document and encrypt the hash with your Private Key. Anyone can use your Public Key to decrypt it and verify the hash matches the document. This proves two things: You wrote it (Authentication), and it hasn't been altered (Integrity)."
      },
      {
        id: 13, level: "Advanced", title: "13. Symmetric Block Ciphers (AES)",
        content: "Public Key cryptography is amazing but slow. In practice, we use it just to securely exchange a temporary 'session key'. Then, we switch to a fast symmetric algorithm like AES (Advanced Encryption Standard). AES encrypts data in fixed 'blocks' using complex rounds of substitution and permutation."
      },
      {
        id: 14, level: "Advanced", title: "14. Perfect Forward Secrecy",
        content: "If a spy records your encrypted internet traffic today and steals your private key 10 years from now, can they decrypt the old traffic? Not if you use Perfect Forward Secrecy! PFS ensures that a unique, temporary key is generated for every single session. Compromising a long-term key doesn't compromise past sessions."
      },
      {
        id: 15, level: "Advanced", title: "15. Quantum Cryptography Threat",
        content: "Quantum computers use qubits to perform calculations in ways classical computers can't. A sufficiently powerful quantum computer running Shor's Algorithm could easily factor the massive prime numbers that secure RSA and Diffie-Hellman. The world is currently racing to develop 'Post-Quantum Cryptography' before this happens!"
      }
    ];

    const LearnAcademy = () => {
      const [modules, setModules] = useState(() => {
        try {
          const saved = JSON.parse(localStorage.getItem('krypta_learn_modules'));
          return saved && saved.length >= 15 ? saved : INITIAL_MODULES;
        } catch(e) { return INITIAL_MODULES; }
      });
      const [currentIndex, setCurrentIndex] = useState(0);
      const [generating, setGenerating] = useState(false);
      const [error, setError] = useState('');
      const apiKey = localStorage.getItem('gemini_api_key') || 'AQ.Ab8RN6I5tBnL36TUSgwAnGutxgj5FNAAvpXZGAU9DzcmJibVEw';

      const currentModule = modules[currentIndex];
      const isLast = modules.length === 0 ? true : currentIndex === modules.length - 1;

      if (!currentModule) {
        return (
          <div className="text-center p-8">
            <div style={{color: '#ff4444', marginBottom: '1rem'}}>[!] ERROR: MODULE DATA NOT FOUND</div>
            <p style={{color: 'var(--dim)'}}>Could not load modules.js. If you are running locally via file://, ensure modules.js is in the same directory, or try serving via a local web server.</p>
          </div>
        );
      }

      const generateNext = async () => {
        if (!apiKey) {
          setError('Please configure your Gemini API Key in the KRYPTA_GURU tab first.');
          return;
        }
        setGenerating(true);
        setError('');
        try {
          const prompt = `The user just completed a cryptography module titled "${currentModule.title}" at the "${currentModule.level}" level. 
Generate the NEXT logical module in the sequence, progressing towards a PhD level understanding of cryptography. 
Return ONLY a valid JSON object with no markdown fences, no backticks, and exactly these three keys:
"title" (string, e.g., "16. Elliptic Curve Cryptography"),
"level" (string, e.g., "PhD / Advanced"),
"content" (string, Feynman-style explanation, engaging and accessible but technically deep).`;

          const payload = {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
          };

          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (data.error) throw new Error(data.error.message);
          
          let aiText = data.candidates[0].content.parts[0].text;
          const newMod = JSON.parse(aiText);
          newMod.id = modules.length + 1;

          const updatedModules = [...modules, newMod];
          setModules(updatedModules);
          localStorage.setItem('krypta_learn_modules', JSON.stringify(updatedModules));
          setCurrentIndex(currentIndex + 1);
        } catch (err) {
          setError('Failed to generate next module. ' + err.message);
        } finally {
          setGenerating(false);
        }
      };

      return (
        <div>
          <div className="text-center mb-8">
            <div className="status-bar" style={{color: 'var(--accent-green)'}}>MODULE: LEARN_ACADEMY</div>
            <h1 className="title">Cryptography Curriculum</h1>
            <p className="subtitle">Infinite progression from basics to PhD.</p>
          </div>

          <div className="terminal-card mb-4">
            <div className="flex justify-between items-center mb-4 pb-2" style={{borderBottom: '1px dashed var(--dim)'}}>
              <div style={{color: 'var(--accent-orange)', fontWeight: 'bold'}}>[ {currentModule.level.toUpperCase()} ]</div>
              <div style={{color: 'var(--dim)'}}>MODULE {currentIndex + 1} / {modules.length}</div>
            </div>
            
            <h2 style={{color: 'var(--fg)', fontSize: '1.5rem', marginBottom: '1rem'}}>{currentModule.title}</h2>
            
            <div style={{fontSize: '1rem', lineHeight: '1.6', color: '#ddd', whiteSpace: 'pre-wrap'}}>
              {currentModule.content}
            </div>
            
            {error && (
              <div className="mt-4 p-2" style={{border: '1px solid #ff4444', color: '#ff4444'}}>
                [!] ERROR: {error}
              </div>
            )}
          </div>

          <div className="flex justify-between mt-4">
            <button 
              className="terminal-btn" 
              disabled={currentIndex === 0 || generating} 
              onClick={() => setCurrentIndex(currentIndex - 1)}
            >
              [ PREVIOUS ]
            </button>
            
            {isLast ? (
              <button 
                className="terminal-btn" 
                style={{borderColor: 'var(--accent-green)', color: 'var(--accent-green)'}}
                onClick={generateNext}
                disabled={generating}
              >
                {generating ? '[ GENERATING... ]' : '[ GENERATE NEXT MODULE (AI) ]'}
              </button>
            ) : (
              <button 
                className="terminal-btn" 
                onClick={() => setCurrentIndex(currentIndex + 1)}
              >
                [ NEXT MODULE ]
              </button>
            )}
          </div>
        </div>
      );
    };

    const App = () => {
      const [loading, setLoading] = useState(true);
      const [page, setPage] = useState('dashboard');
      const [beginnerMode, setBeginnerMode] = useState(false);
      const [isHindi, setIsHindi] = useState(false);
      const [progress, setProgress] = useState(() => {
        try { 
          const parsed = JSON.parse(localStorage.getItem('krypta_progress'));
          return Array.isArray(parsed) ? parsed : [];
        }
        catch(e) { return []; }
      });

      useEffect(() => {
        if (page !== 'dashboard' && page !== 'challenge' && !progress.includes(page)) {
          const newProg = [...progress, page];
          setProgress(newProg);
          localStorage.setItem('krypta_progress', JSON.stringify(newProg));
        }
      }, [page, progress]);

      if (loading) {
        return (
          <>
            <div className="logo-container"><div className="logo-mask"></div></div>
            <LoadingScreen onComplete={() => setLoading(false)} />
          </>
        );
      }

      return (
        <div>
          <div className="logo-container"><div className="logo-mask"></div></div>
          <header className="header" style={{paddingLeft: '120px', flexWrap: 'wrap', gap: '1rem'}}>
            <div style={{fontWeight:'bold', fontSize:'1.2rem', letterSpacing:'2px'}}>BHARAT KRYPTA_OS v2.0</div>
            <nav className="nav-tabs" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              {[
                { id: 'dashboard', label: 'DASHBOARD' },
                { id: 'cipher', label: 'CIPHER' },
                { id: 'password', label: 'PASSWORD' },
                { id: 'stego', label: 'STEGO' },
                { id: 'challenge', label: 'CHALLENGE' },
                { id: 'bharati', label: 'CIPHER_BHARATI' },
                { id: 'kautilya', label: 'KAUTILYA_HERITAGE' },
                { id: 'learnacademy', label: 'LEARN_ACADEMY' },
                { id: 'topological', label: 'PASSWORD_UNIVERSE' },
                { id: 'kryptaguru', label: 'KRYPTA_GURU' }
              ].map(item => (
                <button 
                  key={item.id} 
                  onClick={() => setPage(item.id)}
                  className={`terminal-btn ${page === item.id ? 'active' : ''}`}
                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                >
                  [{item.label}]
                </button>
              ))}
            </nav>
          </header>
          
          <main className="container">
            {page === 'dashboard' && <UserDashboard progress={progress} />}
            {page === 'cipher' && <CipherStudio beginnerMode={beginnerMode} isHindi={isHindi} />}
            {page === 'password' && <PasswordStudio beginnerMode={beginnerMode} isHindi={isHindi} />}
            {page === 'stego' && <SteganographyStudio beginnerMode={beginnerMode} isHindi={isHindi} />}
            {page === 'challenge' && <ChallengeStudio beginnerMode={beginnerMode} isHindi={isHindi} />}
            { page === 'bharati' && <CipherBharati beginnerMode={beginnerMode} isHindi={isHindi} /> }
            { page === 'kautilya' && <KautilyaModule beginnerMode={beginnerMode} isHindi={isHindi} /> }
            { page === 'learnacademy' && <LearnAcademy /> }
            { page === 'topological' && <TopologicalAnalysis /> }
            { page === 'kryptaguru' && <KryptaGuru /> }
            
            {page !== 'challenge' && (
              <FactModule beginnerMode={beginnerMode} isHindi={isHindi} />
            )}
          </main>
        </div>
      );
    };

    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(<App />);
  