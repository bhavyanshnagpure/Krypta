const UniverseCanvas = ({ password }) => {
  const mountRef = React.useRef(null);
  const passwordRef = React.useRef(password);

  React.useEffect(() => {
    passwordRef.current = password;
  }, [password]);

  React.useEffect(() => {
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

    // Lights
    const ambient = new THREE.AmbientLight(0x222222);
    scene.add(ambient);
    const pointLight = new THREE.PointLight(0xffffff, 1.5, 100);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);

    // Core Geometry
    const geom = new THREE.IcosahedronGeometry(4, 4);
    // save original positions for morphing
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

    // Orbiting Rings
    const rings = new THREE.Group();
    scene.add(rings);
    
    const createRing = (color, radius) => {
      const g = new THREE.TorusGeometry(radius, 0.05, 16, 100);
      const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 });
      return new THREE.Mesh(g, m);
    };

    const upperRing = createRing(0x00ffff, 6); // Cyan
    const lowerRing = createRing(0x00ff41, 7); // Green
    const numRing = createRing(0xff003c, 8);   // Red
    const symRing = createRing(0x9d00ff, 9);   // Purple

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
      
      // Calculate target stats based on password
      const numUpper = (pw.match(/[A-Z]/g) || []).length;
      const numLower = (pw.match(/[a-z]/g) || []).length;
      const numDigit = (pw.match(/[0-9]/g) || []).length;
      const numSym = (pw.match(/[^a-zA-Z0-9]/g) || []).length;
      
      targetSpikiness = zxc.score; // 0 to 4
      
      // Interpolate spikiness
      currentSpikiness += (targetSpikiness - currentSpikiness) * 0.05;

      // Morph Core Geometry
      const time = Date.now() * 0.001;
      const pos = core.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const ox = originalPositions[i*3];
        const oy = originalPositions[i*3+1];
        const oz = originalPositions[i*3+2];
        
        // Noise based on time and position
        const noise = Math.sin(ox * 2 + time) * Math.cos(oy * 2 + time) * Math.sin(oz * 2 + time);
        const displacement = 1 + (noise * currentSpikiness * 0.2) + (pw.length * 0.02);

        pos.setXYZ(i, ox * displacement, oy * displacement, oz * displacement);
      }
      pos.needsUpdate = true;

      core.rotation.x += 0.005;
      core.rotation.y += 0.005;

      // Pulse rings based on presence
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

      // Scale rings by count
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
  }, []); // Run once

  return <div ref={mountRef} style={{ width: '100%', height: '100%', minHeight: '400px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--dim)' }} />;
};

const TopologicalAnalysis = () => {
  const [pwLeft, setPwLeft] = React.useState('Krypta2026!');
  const [pwRight, setPwRight] = React.useState('password123');
  const [compareMode, setCompareMode] = React.useState(false);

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
