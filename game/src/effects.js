// Visual effects layer: floating damage numbers, particle bursts, screen
// shake and victory confetti. Everything is DOM + CSS animation, no canvas.

const PARTICLE_COLORS = ['#ffd166', '#ef476f', '#4da3ff', '#7bd88a', '#ffffff'];

function layer() {
  return document.getElementById('effects-layer');
}

export function floatText(x, y, text, className) {
  const element = document.createElement('div');
  element.className = `float-text ${className || ''}`;
  element.textContent = text;
  element.style.left = `${x}px`;
  element.style.top = `${y}px`;
  layer().appendChild(element);
  setTimeout(() => element.remove(), 1250);
}

export function burst(x, y, count, colors) {
  const palette = colors || PARTICLE_COLORS;
  for (let i = 0; i < (count || 14); i += 1) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    const angle = (Math.PI * 2 * i) / (count || 14) + Math.random() * 0.4;
    const distance = 34 + Math.random() * 66;
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.background = palette[i % palette.length];
    particle.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    particle.style.setProperty('--dy', `${Math.sin(angle) * distance - 26}px`);
    layer().appendChild(particle);
    setTimeout(() => particle.remove(), 900);
  }
}

export function shakeStage(strength) {
  const stage = document.getElementById('stage');
  stage.classList.remove('shake-small', 'shake-big');
  // Restart the animation even if a shake just ran.
  void stage.offsetWidth;
  stage.classList.add(strength === 'big' ? 'shake-big' : 'shake-small');
  setTimeout(() => stage.classList.remove('shake-small', 'shake-big'), 480);
}

export function confettiRain(count) {
  const stage = document.getElementById('stage');
  for (let i = 0; i < (count || 90); i += 1) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 1240 + 10}px`;
    piece.style.background = PARTICLE_COLORS[i % PARTICLE_COLORS.length];
    piece.style.animationDelay = `${Math.random() * 0.9}s`;
    piece.style.animationDuration = `${2.1 + Math.random() * 1.6}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    stage.appendChild(piece);
    setTimeout(() => piece.remove(), 4600);
  }
}

// Centre of an element in stage coordinates, for anchoring floating text.
export function stagePoint(element) {
  const stage = document.getElementById('stage');
  const stageRect = stage.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  const scale = 1280 / stageRect.width;
  return {
    x: (rect.left + rect.width / 2 - stageRect.left) * scale,
    y: (rect.top + rect.height / 2 - stageRect.top) * scale,
  };
}
