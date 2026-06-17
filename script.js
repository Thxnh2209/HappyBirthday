  // Gentle ambient maple leaves / hearts drifting upward
  const layer = document.getElementById('floatingLayer');
  const symbols = ['🍁', '💛', '🍁', '💛', '🍁'];
  const count = window.innerWidth < 640 ? 8 : 18;

  for(let i = 0; i < count; i++){
    const el = document.createElement('span');
    el.className = 'drift';
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.fontSize = (1 + Math.random() * 1.1) + 'rem';
    el.style.setProperty('--drift-x', (Math.random() * 60 - 30) + 'px');
    const duration = 14 + Math.random() * 12;
    el.style.animationDuration = duration + 's';
    el.style.animationDelay = (Math.random() * duration) + 's';
    layer.appendChild(el);
  }

  // Scene navigation
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const order = scenes.map(s => s.dataset.scene);
  const dotsWrap = document.getElementById('progressDots');

  order.forEach((name, i) => {
    const d = document.createElement('div');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.dataset.scene = name;
    dotsWrap.appendChild(d);
  });

  function playTransitionSound(){
    try {
      const ctx = getAudioCtx();

      // Soft chime: two gentle tones
      [523.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
        gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + i * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.4);
        osc.start(ctx.currentTime + i * 0.1);
        osc.stop(ctx.currentTime + i * 0.1 + 0.4);
      });
    } catch(e) {}
  }

  function showScene(name){
    scenes.forEach(s => {
      const isActive = s.dataset.scene === name;
      s.classList.toggle('active', isActive);
      if(isActive) s.scrollTop = 0;
    });
    Array.from(dotsWrap.children).forEach(d => d.classList.toggle('active', d.dataset.scene === name));
    playTransitionSound();
  }

  document.querySelectorAll('[data-target]').forEach(btn => {
    btn.addEventListener('click', () => showScene(btn.dataset.target));
  });

  dotsWrap.addEventListener('click', (e) => {
    if(e.target.classList.contains('dot')) showScene(e.target.dataset.scene);
  });

  // Keyboard arrows
  document.addEventListener('keydown', (e) => {
    const current = order.indexOf(scenes.find(s => s.classList.contains('active')).dataset.scene);
    if(e.key === 'ArrowRight' && current < order.length - 1) showScene(order[current + 1]);
    if(e.key === 'ArrowLeft' && current > 0) showScene(order[current - 1]);
  });

  // Touch swipe support
  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if(Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50){
      const current = order.indexOf(scenes.find(s => s.classList.contains('active')).dataset.scene);
      if(dx < 0 && current < order.length - 1) showScene(order[current + 1]);
      if(dx > 0 && current > 0) showScene(order[current - 1]);
    }
  }, { passive: true });

  // Firework sound via Web Audio API
  let audioCtx = null;
  function getAudioCtx(){
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
  }

  function playFireworkSound(){
    try {
      const ctx = getAudioCtx();

      // Launch whistle: rising tone
      const whistle = ctx.createOscillator();
      const whistleGain = ctx.createGain();
      whistle.connect(whistleGain);
      whistleGain.connect(ctx.destination);
      whistle.type = 'sine';
      whistle.frequency.setValueAtTime(300, ctx.currentTime);
      whistle.frequency.linearRampToValueAtTime(1200, ctx.currentTime + 0.35);
      whistleGain.gain.setValueAtTime(0.18, ctx.currentTime);
      whistleGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.35);
      whistle.start(ctx.currentTime);
      whistle.stop(ctx.currentTime + 0.35);

      // Boom: noise burst
      const bufferSize = ctx.sampleRate * 0.6;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for(let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1);
      const boom = ctx.createBufferSource();
      boom.buffer = buffer;
      const boomFilter = ctx.createBiquadFilter();
      boomFilter.type = 'lowpass';
      boomFilter.frequency.setValueAtTime(800, ctx.currentTime + 0.3);
      boomFilter.frequency.linearRampToValueAtTime(150, ctx.currentTime + 0.9);
      const boomGain = ctx.createGain();
      boomGain.gain.setValueAtTime(0, ctx.currentTime + 0.3);
      boomGain.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 0.32);
      boomGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
      boom.connect(boomFilter);
      boomFilter.connect(boomGain);
      boomGain.connect(ctx.destination);
      boom.start(ctx.currentTime + 0.3);
      boom.stop(ctx.currentTime + 0.9);

      // Sparkle: high crackle
      const crackle = ctx.createBufferSource();
      const cBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const cData = cBuf.getChannelData(0);
      for(let i = 0; i < cBuf.length; i++) cData[i] = Math.random() < 0.04 ? (Math.random() * 2 - 1) : 0;
      crackle.buffer = cBuf;
      const crackleFilter = ctx.createBiquadFilter();
      crackleFilter.type = 'highpass';
      crackleFilter.frequency.value = 3000;
      const crackleGain = ctx.createGain();
      crackleGain.gain.setValueAtTime(0.3, ctx.currentTime + 0.35);
      crackleGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.85);
      crackle.connect(crackleFilter);
      crackleFilter.connect(crackleGain);
      crackleGain.connect(ctx.destination);
      crackle.start(ctx.currentTime + 0.35);
      crackle.stop(ctx.currentTime + 0.85);

    } catch(e) {}
  }

  // Fireworks
  const fwCanvas = document.getElementById('fireworksCanvas');
  const fwCtx = fwCanvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resizeFwCanvas(){
    fwCanvas.width = window.innerWidth;
    fwCanvas.height = window.innerHeight;
  }
  resizeFwCanvas();
  window.addEventListener('resize', resizeFwCanvas);

  const fwColors = ['#D9A441', '#E0888F', '#B0463A', '#F7EFE1', '#6FA089'];
  let fwParticles = [];
  let fwAnimId = null;

  function spawnBurst(x, y){
    const count = reduceMotion ? 14 : (28 + Math.floor(Math.random() * 14));
    const color = fwColors[Math.floor(Math.random() * fwColors.length)];
    for(let i = 0; i < count; i++){
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const speed = 1.8 + Math.random() * 2.8;
      fwParticles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.014 + Math.random() * 0.012,
        color,
        size: 1.6 + Math.random() * 1.8
      });
    }
  }

  function fwTick(){
    fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
    fwParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.025;
      p.vx *= 0.99;
      p.life -= p.decay;
    });
    fwParticles = fwParticles.filter(p => p.life > 0);
    fwParticles.forEach(p => {
      fwCtx.globalAlpha = Math.max(p.life, 0);
      fwCtx.fillStyle = p.color;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fwCtx.fill();
    });
    fwCtx.globalAlpha = 1;
    if(fwParticles.length > 0){
      fwAnimId = requestAnimationFrame(fwTick);
    } else {
      fwAnimId = null;
    }
  }

  function ensureFwAnimating(){
    if(!fwAnimId){
      fwAnimId = requestAnimationFrame(fwTick);
    }
  }

  function launchFireworks(){
    const bursts = reduceMotion ? 1 : 4;
    for(let b = 0; b < bursts; b++){
      setTimeout(() => {
        const x = fwCanvas.width * (0.18 + Math.random() * 0.64);
        const y = fwCanvas.height * (0.12 + Math.random() * 0.4);
        spawnBurst(x, y);
        ensureFwAnimating();
        playFireworkSound();
      }, b * 230);
    }
  }

  const fireworkBtn = document.getElementById('fireworkBtn');
  if(fireworkBtn){
    fireworkBtn.addEventListener('click', launchFireworks);
  }
