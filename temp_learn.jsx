    const INITIAL_MODULES = [
      {
        id: 1, level: "Basic", title: "1. The Concept of Secrecy", icon: "🔐",
        content: "Cryptography is the science of keeping information secret. Imagine you want to send a locked box to a friend, but anyone can intercept it. If you both have a copy of the key, your friend can open it safely. In cryptography, the box is your message (plaintext), and the key is a secret rule used to scramble it (ciphertext)."
      },
      {
        id: 2, level: "Basic", title: "2. The Caesar Cipher", icon: "🏛️",
        content: "Used by Julius Caesar, this is one of the simplest encryption techniques. It's a substitution cipher where each letter in the plaintext is replaced by a letter some fixed number of positions down the alphabet. For example, with a shift of 1, A would be replaced by B, B would become C, and so on."
      },
      {
        id: 3, level: "Basic", title: "3. Frequency Analysis", icon: "📊",
        content: "If you just shift letters (like the Caesar Cipher), the underlying language's patterns remain. In English, 'E' is the most common letter. If 'X' is the most common letter in a ciphertext, 'X' is probably 'E'. This technique, discovered by Al-Kindi in the 9th century, broke all simple substitution ciphers."
      },
      {
        id: 4, level: "Basic", title: "4. The Vigenere Cipher", icon: "🔠",
        content: "To defeat frequency analysis, the Vigenere cipher uses a keyword to shift letters by different amounts. If your keyword is 'CAT' (shifts: C=2, A=0, T=19), the first letter of your message is shifted by 2, the second by 0, the third by 19, then it repeats. This flattens the frequency distribution."
      },
      {
        id: 5, level: "Intermediate", title: "5. One-Time Pad", icon: "📜",
        content: "The One-Time Pad is the only truly unbreakable cipher in existence. It requires a random key that is exactly as long as the message itself, never reused, and kept completely secret. Because every letter is shifted by a truly random amount, the ciphertext contains no patterns at all."
      },
      {
        id: 6, level: "Intermediate", title: "6. Mechanical Encryption", icon: "⚙️",
        content: "During WWII, the Germans used the Enigma machine. It used a series of electromechanical rotors to change the substitution alphabet with every single keypress. Typing 'A' might output 'K' the first time, and 'T' the next time. It was cracked by Alan Turing and his team at Bletchley Park using early computers."
      },
      {
        id: 7, level: "Intermediate", title: "7. The Key Distribution Problem", icon: "🗝️",
        content: "For thousands of years, cryptography had a fatal flaw: how do you get the secret key to your friend without someone intercepting it? If you can securely meet to share a key, why not just share the message? This paradox haunted cryptographers until the 1970s."
      },
      {
        id: 8, level: "Intermediate", title: "8. Diffie-Hellman Key Exchange", icon: "🤝",
        content: "In 1976, Whitfield Diffie and Martin Hellman solved the key distribution problem. Using modular arithmetic (clock math), two people can publicly exchange numbers and mix them with their own secret numbers to independently arrive at the exact same shared secret, even if a spy is watching everything!"
      },
      {
        id: 9, level: "Intermediate", title: "9. Public Key Cryptography", icon: "🔑",
        content: "Instead of one shared key, you have two mathematically linked keys: a Public Key and a Private Key. You share your Public Key with the world. Anyone can use it to lock a box (encrypt a message) and send it to you. But ONLY your Private Key can unlock it."
      },
      {
        id: 10, level: "Advanced", title: "10. RSA Algorithm", icon: "🔢",
        content: "RSA (Rivest-Shamir-Adleman) is the most famous public-key system. It relies on the mathematical fact that it's very easy to multiply two large prime numbers together, but incredibly difficult for a computer to factor the result back into the original primes. This one-way function powers internet security."
      },
      {
        id: 11, level: "Advanced", title: "11. Hash Functions", icon: "🗜️",
        content: "A hash function is like a digital fingerprint machine. It takes any amount of data (a password, a file) and squashes it into a fixed-length string of characters (like SHA-256). You can't reverse a hash to get the file back, and changing even one pixel of an image completely changes its hash."
      },
      {
        id: 12, level: "Advanced", title: "12. Digital Signatures", icon: "✍️",
        content: "By reversing the Public Key concept, you can 'sign' a document. You hash a document and encrypt the hash with your Private Key. Anyone can use your Public Key to decrypt it and verify the hash matches the document. This proves two things: You wrote it (Authentication), and it hasn't been altered (Integrity)."
      },
      {
        id: 13, level: "Advanced", title: "13. Symmetric Block Ciphers", icon: "🧱",
        content: "Public Key cryptography is amazing but slow. In practice, we use it just to securely exchange a temporary 'session key'. Then, we switch to a fast symmetric algorithm like AES (Advanced Encryption Standard). AES encrypts data in fixed 'blocks' using complex rounds of substitution and permutation."
      },
      {
        id: 14, level: "Advanced", title: "14. Perfect Forward Secrecy", icon: "🛡️",
        content: "If a spy records your encrypted internet traffic today and steals your private key 10 years from now, can they decrypt the old traffic? Not if you use Perfect Forward Secrecy! PFS ensures that a unique, temporary key is generated for every single session. Compromising a long-term key doesn't compromise past sessions."
      },
      {
        id: 15, level: "Advanced", title: "15. Quantum Cryptography Threat", icon: "⚛️",
        content: "Quantum computers use qubits to perform calculations in ways classical computers can't. A sufficiently powerful quantum computer running Shor's Algorithm could easily factor the massive prime numbers that secure RSA and Diffie-Hellman. The world is currently racing to develop 'Post-Quantum Cryptography' before this happens!"
      }
    ];

    const getLevelColor = (level) => {
      const lvl = level.toLowerCase();
      if (lvl.includes('basic') || lvl.includes('beginner')) return 'var(--accent-green)';
      if (lvl.includes('intermediate')) return 'var(--accent-orange)';
      if (lvl.includes('advanced') || lvl.includes('expert')) return '#ff4444';
      if (lvl.includes('phd')) return '#9d00ff';
      return 'var(--dim)';
    };

    const LearnAcademy = () => {
      const [modules, setModules] = React.useState(() => {
        try {
          const saved = JSON.parse(localStorage.getItem('krypta_learn_modules'));
          return saved && saved.length >= 15 ? saved : INITIAL_MODULES;
        } catch(e) { return INITIAL_MODULES; }
      });
      const [view, setView] = React.useState('grid'); // 'grid' or 'read'
      const [activeFilter, setActiveFilter] = React.useState('All');
      const [currentIndex, setCurrentIndex] = React.useState(0);
      const [generating, setGenerating] = React.useState(false);
      const [error, setError] = React.useState('');
      const apiKey = localStorage.getItem('gemini_api_key') || 'AQ.Ab8RN6I5tBnL36TUSgwAnGutxgj5FNAAvpXZGAU9DzcmJibVEw';

      const currentModule = modules[currentIndex];
      const isLast = modules.length === 0 ? true : currentIndex === modules.length - 1;

      // Filter logic
      const filteredModules = activeFilter === 'All' 
        ? modules 
        : modules.filter(m => m.level.toLowerCase().includes(activeFilter.toLowerCase()));

      const generateNext = async () => {
        if (!apiKey) {
          setError('Please configure your Gemini API Key in the KRYPTA_GURU tab first.');
          return;
        }
        setGenerating(true);
        setError('');
        try {
          const lastMod = modules[modules.length - 1];
          const prompt = `The user just completed a cryptography module titled "${lastMod.title}" at the "${lastMod.level}" level. 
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
          newMod.icon = "🔮"; // Default AI generated icon

          const updatedModules = [...modules, newMod];
          setModules(updatedModules);
          localStorage.setItem('krypta_learn_modules', JSON.stringify(updatedModules));
          
          if (view === 'grid') {
            setView('read');
            setCurrentIndex(updatedModules.length - 1);
          } else {
            setCurrentIndex(currentIndex + 1);
          }
        } catch (err) {
          setError('Failed to generate next module. ' + err.message);
        } finally {
          setGenerating(false);
        }
      };

      if (!currentModule) {
        return <div className="text-center p-8">[!] ERROR: MODULE DATA NOT FOUND</div>;
      }

      if (view === 'grid') {
        return (
          <div>
            <div className="mb-6">
              <h1 className="title" style={{fontSize: '2rem', marginBottom: '0.5rem'}}>Learning Modules <span style={{color: 'var(--accent-green)'}}>📚</span></h1>
              <p style={{color: 'var(--dim)'}}>Deep-dive into cryptography concepts. Each module: Learn → Simulate → Quiz.</p>
            </div>
            
            <div className="flex gap-4 mb-8 border-b pb-4" style={{borderBottom: '1px solid var(--dim)', flexWrap: 'wrap'}}>
              {['All', 'Basic', 'Intermediate', 'Advanced', 'PhD'].map(f => (
                <button 
                  key={f}
                  className="terminal-btn"
                  style={{
                    borderRadius: '20px', 
                    padding: '0.2rem 1rem', 
                    fontSize: '0.8rem',
                    background: activeFilter === f ? 'rgba(0,255,65,0.1)' : 'transparent',
                    borderColor: activeFilter === f ? 'var(--accent-green)' : 'var(--dim)',
                    color: activeFilter === f ? 'var(--accent-green)' : 'var(--fg)'
                  }}
                  onClick={() => setActiveFilter(f)}
                >
                  {f === 'All' ? f : <span style={{display: 'inline-flex', alignItems: 'center', gap: '0.3rem'}}>
                    <span style={{display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: getLevelColor(f)}}></span>
                    {f}
                  </span>}
                </button>
              ))}
            </div>

            {error && (
              <div className="mb-4 p-2" style={{border: '1px solid #ff4444', color: '#ff4444'}}>
                [!] ERROR: {error}
              </div>
            )}

            <div className="module-grid">
              {filteredModules.map((m, idx) => (
                <div 
                  key={m.id} 
                  className="module-card" 
                  onClick={() => { setCurrentIndex(modules.findIndex(mod => mod.id === m.id)); setView('read'); }}
                >
                  <div style={{color: getLevelColor(m.level), fontSize: '0.7rem', fontWeight: 'bold', marginBottom: '1rem', letterSpacing: '1px'}}>
                    {m.level.toUpperCase()}
                  </div>
                  <div style={{fontSize: '2rem', marginBottom: '0.5rem'}}>{m.icon || "📚"}</div>
                  <h3 style={{fontSize: '1.2rem', color: 'var(--fg)', marginBottom: '0.5rem', fontWeight: 'bold'}}>{m.title}</h3>
                  <p style={{color: 'var(--dim)', fontSize: '0.85rem', lineHeight: '1.4', flexGrow: 1, marginBottom: '1.5rem'}}>
                    {m.content.substring(0, 100)}...
                  </p>
                  
                  <div className="flex justify-between items-center" style={{marginTop: 'auto'}}>
                    <span style={{color: 'var(--accent-green)', fontSize: '0.8rem', fontWeight: 'bold'}}>+100 XP</span>
                    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(0,255,65,0.1)', color: 'var(--accent-green)'}}>
                      ▶
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Special Generation Card at the end */}
              {(activeFilter === 'All' || activeFilter === 'PhD') && (
                <div 
                  className="module-card generate-card" 
                  onClick={generating ? null : generateNext}
                  style={{borderColor: 'var(--accent-orange)', background: 'rgba(255, 170, 0, 0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}
                >
                  <div style={{fontSize: '3rem', marginBottom: '1rem'}}>{generating ? "⏳" : "🤖"}</div>
                  <h3 style={{fontSize: '1.2rem', color: 'var(--accent-orange)', marginBottom: '0.5rem', fontWeight: 'bold'}}>
                    {generating ? "Generating..." : "Generate Next (AI)"}
                  </h3>
                  <p style={{color: 'var(--dim)', fontSize: '0.85rem'}}>
                    Connect to Gemini and generate the next progressive cryptography module automatically.
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      }

      // Reading View
      return (
        <div>
          <div className="mb-4">
            <button className="terminal-btn" style={{border: 'none', color: 'var(--dim)', padding: 0}} onClick={() => setView('grid')}>
              ← BACK TO MODULES
            </button>
          </div>
          
          <div className="text-center mb-8">
            <div className="status-bar" style={{color: 'var(--accent-green)'}}>MODULE: LEARN_ACADEMY</div>
            <h1 className="title">Cryptography Curriculum</h1>
            <p className="subtitle">Infinite progression from basics to PhD.</p>
          </div>

          <div className="terminal-card mb-4">
            <div className="flex justify-between items-center mb-4 pb-2" style={{borderBottom: '1px dashed var(--dim)'}}>
              <div style={{color: getLevelColor(currentModule.level), fontWeight: 'bold'}}>[ {currentModule.level.toUpperCase()} ]</div>
              <div style={{color: 'var(--dim)'}}>MODULE {currentIndex + 1} / {modules.length}</div>
            </div>
            
            <h2 style={{color: 'var(--fg)', fontSize: '1.5rem', marginBottom: '1rem'}}>
              {currentModule.icon && <span className="mr-2">{currentModule.icon}</span>}
              {currentModule.title}
            </h2>
            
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
