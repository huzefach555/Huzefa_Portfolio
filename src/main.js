import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// ==========================================================================
// PRELOADER & INITIAL ANIMATION
// ==========================================================================
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  const loaderProgress = document.querySelector('.loader-progress');
  
  // Force preloader progress finish and fade out
  gsap.to(loaderProgress, {
    width: '100%',
    duration: 0.5,
    onComplete: () => {
      gsap.to(preloader, {
        opacity: 0,
        visibility: 'hidden',
        duration: 0.6,
        ease: 'power2.inOut',
        onComplete: () => {
          preloader.style.display = 'none';
          initIntroAnimations();
        }
      });
    }
  });
});

function initIntroAnimations() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  
  tl.from('.header', { y: -80, opacity: 0, duration: 1 })
    .from('.hero-badge', { scale: 0.8, opacity: 0, duration: 0.6 }, '-=0.6')
    .from('.hero-title', { y: 40, opacity: 0, duration: 0.8 }, '-=0.5')
    .from('.hero-subtitle', { y: 30, opacity: 0, duration: 0.8 }, '-=0.6')
    .from('.hero-description', { y: 20, opacity: 0, duration: 0.8 }, '-=0.6')
    .from('.hero-ctas .btn', { y: 20, opacity: 0, duration: 0.8, stagger: 0.15 }, '-=0.7')
    .from('.hero-visual', { scale: 0.9, opacity: 0, duration: 1.2, ease: 'back.out(1.5)' }, '-=1')
    .from('.scroll-indicator', { y: 20, opacity: 0, duration: 0.6 }, '-=0.4')
    .eventCallback("onComplete", () => {
      ScrollTrigger.refresh();
    });
}

// ==========================================================================
// INTERACTIVE CANVAS PARTICLE BACKGROUND
// ==========================================================================
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let particlesArray = [];
const mouse = { x: null, y: null, radius: 120 };

// Resize Canvas
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Mouse Movement tracking
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});
window.addEventListener('mouseleave', () => {
  mouse.x = null;
  mouse.y = null;
});

// Particle Constructor
class Particle {
  constructor(x, y, directionX, directionY, size, color) {
    this.x = x;
    this.y = y;
    this.directionX = directionX;
    this.directionY = directionY;
    this.size = size;
    this.color = color;
  }
  
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
  
  update() {
    // Collision checking with canvas borders
    if (this.x > canvas.width || this.x < 0) {
      this.directionX = -this.directionX;
    }
    if (this.y > canvas.height || this.y < 0) {
      this.directionY = -this.directionY;
    }
    
    // Repel from cursor
    if (mouse.x !== null && mouse.y !== null) {
      let dx = mouse.x - this.x;
      let dy = mouse.y - this.y;
      let distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < mouse.radius) {
        let force = (mouse.radius - distance) / mouse.radius;
        let angle = Math.atan2(dy, dx);
        this.x -= Math.cos(angle) * force * 5;
        this.y -= Math.sin(angle) * force * 5;
      }
    }
    
    // Move particles
    this.x += this.directionX;
    this.y += this.directionY;
    this.draw();
  }
}

// Populate Particles
function initParticles() {
  particlesArray = [];
  // Reduce particle count on smaller screens for rendering speed
  const numberOfParticles = Math.min(Math.floor((canvas.width * canvas.height) / 14000), 100);
  
  for (let i = 0; i < numberOfParticles; i++) {
    let size = Math.random() * 2 + 1;
    let x = Math.random() * (canvas.width - size * 2) + size;
    let y = Math.random() * (canvas.height - size * 2) + size;
    let directionX = (Math.random() * 0.4) - 0.2;
    let directionY = (Math.random() * 0.4) - 0.2;
    
    // Theme-based colors
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    let color = isDark ? 'rgba(0, 245, 160, 0.15)' : 'rgba(0, 210, 255, 0.25)';
    
    particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
  }
}
initParticles();

// Connect nearby dots with gradient lines
function connectParticles() {
  let maxDistance = 140;
  for (let a = 0; a < particlesArray.length; a++) {
    for (let b = a; b < particlesArray.length; b++) {
      let dx = particlesArray[a].x - particlesArray[b].x;
      let dy = particlesArray[a].y - particlesArray[b].y;
      let distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < maxDistance) {
        let alpha = (1 - (distance / maxDistance)) * 0.15;
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        ctx.strokeStyle = isDark 
          ? `rgba(0, 245, 160, ${alpha})` 
          : `rgba(0, 210, 255, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
        ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
        ctx.stroke();
      }
    }
  }
}

// Particle Loop Animation
function animateBackground() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < particlesArray.length; i++) {
    particlesArray[i].update();
  }
  connectParticles();
  requestAnimationFrame(animateBackground);
}
animateBackground();

// Update colors when theme changes
function updateParticleColors() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  particlesArray.forEach(p => {
    p.color = isDark ? 'rgba(0, 245, 160, 0.15)' : 'rgba(0, 210, 255, 0.25)';
  });
}

// ==========================================================================
// GLOWING CUSTOM CURSOR WITH SPRING TRAILING
// ==========================================================================
const cursorDot = document.querySelector('.custom-cursor-dot');
const cursorOutline = document.querySelector('.custom-cursor-outline');
let cursorX = 0, cursorY = 0; // actual cursor positions
let outlineX = 0, outlineY = 0; // trailing outline positions

window.addEventListener('mousemove', (e) => {
  cursorX = e.clientX;
  cursorY = e.clientY;
  
  // Dot position moves immediately
  cursorDot.style.left = `${cursorX}px`;
  cursorDot.style.top = `${cursorY}px`;
});

// Outlines follows cursor with a spring animation
function animateCursor() {
  outlineX += (cursorX - outlineX) * 0.12;
  outlineY += (cursorY - outlineY) * 0.12;
  
  cursorOutline.style.left = `${outlineX}px`;
  cursorOutline.style.top = `${outlineY}px`;
  
  requestAnimationFrame(animateCursor);
}
animateCursor();

// Set cursor hover active state
const interactiveElements = document.querySelectorAll('a, button, .magnetic-target, .skill-card, .project-card, input, textarea');
interactiveElements.forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});

// Magnetic effect on targeted elements
const magneticTargets = document.querySelectorAll('.magnetic-target');
magneticTargets.forEach(target => {
  target.addEventListener('mousemove', (e) => {
    const rect = target.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    // Pull the target button slightly
    gsap.to(target, {
      x: x * 0.35,
      y: y * 0.35,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    // Distort custom cursor slightly to align
    gsap.to(cursorOutline, {
      scale: 1.25,
      duration: 0.2
    });
  });
  
  target.addEventListener('mouseleave', () => {
    gsap.to(target, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: 'elastic.out(1, 0.3)'
    });
    gsap.to(cursorOutline, {
      scale: 1,
      duration: 0.2
    });
  });
});

// ==========================================================================
// HERO TEXT TYPING & MORPH
// ==========================================================================
const words = ["Web Developer", "UI/UX Designer", "Vim Exiter", "Bug Creator"];
let activeWordIndex = 0;
let activeCharIndex = 0;
let isDeleting = false;
const typingTextEl = document.getElementById('typing-text');

function typeEffect() {
  const currentWord = words[activeWordIndex];
  
  if (isDeleting) {
    activeCharIndex--;
  } else {
    activeCharIndex++;
  }
  
  typingTextEl.textContent = currentWord.substring(0, activeCharIndex);
  
  let speed = isDeleting ? 40 : 100;
  
  if (!isDeleting && activeCharIndex === currentWord.length) {
    // Hold at end
    speed = 1800;
    isDeleting = true;
  } else if (isDeleting && activeCharIndex === 0) {
    isDeleting = false;
    activeWordIndex = (activeWordIndex + 1) % words.length;
    speed = 400; // wait before next word
  }
  
  setTimeout(typeEffect, speed);
}
typeEffect();

// ==========================================================================
// AVATAR INTERACTIONS (SPINNER & FUN DIALOGUES)
// ==========================================================================
const avatarTrigger = document.getElementById('hero-avatar-trigger');
const avatarSpeechBubble = document.getElementById('avatar-speech-bubble');
const avatarMouth = document.getElementById('avatar-mouth');
const funnyQuotes = [
  "Ow! Don't click me so hard! I'm compiled, not concrete.",
  "Error 404: Brain not found. Please insert coffee. ☕",
  "Hello! I exit Vim in one try. No, really.",
  "Did you know? Code written at 3 AM is 90% bugs and 10% prayers.",
  "Stop clicking me and hire me already! 😉",
  "Fun fact: If you click me 10 more times, nothing happens.",
  "Running debugger... Yup, you're awesome!",
  "CSS centers divs inside my dreams. Otherwise, it's black magic.",
  "Don't worry, my code is 100% organic, locally grown bugs."
];
let isAvatarAnimating = false;

avatarTrigger.addEventListener('click', () => {
  if (isAvatarAnimating) return;
  isAvatarAnimating = true;
  
  // Pick random quote
  const randomQuote = funnyQuotes[Math.floor(Math.random() * funnyQuotes.length)];
  avatarSpeechBubble.textContent = randomQuote;
  
  // Animate speech bubble
  gsap.timeline()
    .to(avatarSpeechBubble, { scale: 1, duration: 0.3, ease: 'back.out(1.7)' })
    .to(avatarSpeechBubble, { scale: 0, duration: 0.3, delay: 3.5, ease: 'power2.in', onComplete: () => {
      isAvatarAnimating = false;
    }});
    
  // Change mouth path to an excited shape on click
  avatarMouth.setAttribute('d', 'M90,122 Q100,140 110,122');
  
  // Spin avatar
  gsap.to('.dev-avatar', {
    rotate: 360,
    scale: 1.1,
    duration: 0.8,
    ease: 'back.out(1.2)',
    onComplete: () => {
      gsap.to('.dev-avatar', { rotate: 0, scale: 1, duration: 0.4 });
      avatarMouth.setAttribute('d', 'M90,122 Q100,132 110,122'); // reset mouth smile
    }
  });
});

// ==========================================================================
// 3D HOVER TILT EFFECTS (NEUMORPH CARD DISTORTION)
// ==========================================================================
const tiltTargets = document.querySelectorAll('.tilt-target');
tiltTargets.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position inside element
    const y = e.clientY - rect.top;  // y position inside element
    
    // Set custom variables for hover radial gradient positions
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -10; // limit tilt angle to max 10deg
    const rotateY = ((x - centerX) / centerX) * 10;
    
    gsap.to(card, {
      rotateX: rotateX,
      rotateY: rotateY,
      transformPerspective: 800,
      scale: 1.02,
      duration: 0.3,
      ease: 'power2.out'
    });
  });
  
  card.addEventListener('mouseleave', () => {
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      duration: 0.6,
      ease: 'power3.out'
    });
  });
});

// ==========================================================================
// SKILLS INTERACTIVE TOOLTIP BOX
// ==========================================================================
const skillCards = document.querySelectorAll('.skill-card');
const skillDescText = document.getElementById('skill-desc-text');
const skillDescBox = document.getElementById('skill-desc-box');

skillCards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    const desc = card.getAttribute('data-desc');
    skillDescText.textContent = desc;
    
    gsap.fromTo(skillDescBox, 
      { borderLeftColor: 'var(--accent-secondary)', x: -10, opacity: 0.7 },
      { borderLeftColor: 'var(--accent-primary)', x: 0, opacity: 1, duration: 0.3 }
    );
  });
});

// Trigger skills animation when section is in viewport
ScrollTrigger.create({
  trigger: '#skills',
  start: 'top 70%',
  onEnter: () => {
    document.querySelectorAll('.skill-card').forEach(card => {
      card.classList.add('animated');
    });
  }
});

// ==========================================================================
// SCROLL-TRIGGER REVEALS & TIMELINE TRACKER
// ==========================================================================
// Sticky header transition
window.addEventListener('scroll', () => {
  const header = document.querySelector('.header');
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// Native IntersectionObserver for Scroll Reveals (100% robust)
const observerOptions = {
  root: null,
  rootMargin: '0px 0px -100px 0px', // trigger 100px before entering viewport
  threshold: 0.05
};

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target); // Stop observing once played
    }
  });
}, observerOptions);

// Observe all headers, project cards, and timeline items
document.querySelectorAll('.section-header, .project-card, .timeline-item').forEach(el => {
  revealObserver.observe(el);
});

// Connect experience scroll progress mapping
ScrollTrigger.create({
  trigger: '.timeline-container',
  start: 'top 60%',
  end: 'bottom 60%',
  scrub: true,
  animation: gsap.to('.timeline-progress', { height: '100%', ease: 'none' })
});

// Navigation links highlight on scroll
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  let currentSec = '';
  sections.forEach(sec => {
    const secTop = sec.offsetTop;
    const secHeight = sec.clientHeight;
    if (window.scrollY >= (secTop - 250)) {
      currentSec = sec.getAttribute('id');
    }
  });
  
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href').slice(1) === currentSec) {
      link.classList.add('active');
    }
  });
});

// ==========================================================================
// MOBILE MENU TOGGLE
// ==========================================================================
const mobileToggleBtn = document.querySelector('.mobile-toggle');
const headerEl = document.querySelector('.header');

mobileToggleBtn.addEventListener('click', () => {
  headerEl.classList.toggle('mobile-active');
});

// Close menu when clicking nav links
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    headerEl.classList.remove('mobile-active');
  });
});

// ==========================================================================
// THEME SWITCH TOGGLE (PREMIUM CIRCULAR CLIP-PATH TRANSITION)
// ==========================================================================
const themeToggleBtn = document.getElementById('theme-toggle');

themeToggleBtn.addEventListener('click', (e) => {
  // Get toggle coordinates
  const rect = themeToggleBtn.getBoundingClientRect();
  const clickX = rect.left + rect.width / 2;
  const clickY = rect.top + rect.height / 2;
  
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  // Create circular mask wipe overlay element
  const wipeOverlay = document.createElement('div');
  wipeOverlay.className = 'theme-wipe-overlay';
  document.body.appendChild(wipeOverlay);
  
  // Position the clip center at click point
  wipeOverlay.style.setProperty('--wipe-x', `${clickX}px`);
  wipeOverlay.style.setProperty('--wipe-y', `${clickY}px`);
  
  // Set overlay to represent target theme background
  if (newTheme === 'light') {
    wipeOverlay.style.background = 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)';
  } else {
    wipeOverlay.style.background = 'linear-gradient(135deg, #030712 0%, #0b1329 100%)';
  }
  
  // Trigger overlay wipe animation
  setTimeout(() => {
    wipeOverlay.classList.add('active');
  }, 10);
  
  // After wipe completes, swap document data theme variables and cleanup
  setTimeout(() => {
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('portfolio-theme', newTheme);
    updateParticleColors();
    
    // Fade out overlay
    gsap.to(wipeOverlay, {
      opacity: 0,
      duration: 0.5,
      onComplete: () => {
        wipeOverlay.remove();
      }
    });
  }, 800);
});

// Sync saved theme preference on start
const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

// ==========================================================================
// FUNNY INTERACTIVE EASTER EGGS
// ==========================================================================

// 1. Panic Button emergency overlay trigger
const panicBtn = document.getElementById('panic-btn');
let panicScreen = null;

panicBtn.addEventListener('click', () => {
  // Create full screen warning if not existing
  if (!panicScreen) {
    panicScreen = document.createElement('div');
    panicScreen.className = 'panic-screen-overlay';
    panicScreen.innerHTML = `
      <div class="panic-card">
        <h3 class="panic-title">⚠️ SYSTEM PANIC</h3>
        <p class="panic-msg">CRITICAL COMPILING FAIL: A DIV has refused to center! Body properties deformed to default browser values.</p>
        <button class="panic-close-btn font-space">DISMISS EMERGENCIES</button>
      </div>
    `;
    document.body.appendChild(panicScreen);
    
    panicScreen.querySelector('.panic-close-btn').addEventListener('click', () => {
      panicScreen.classList.remove('active');
      document.body.classList.remove('panic-active');
    });
  }
  
  // Toggle distortion animations
  document.body.classList.add('panic-active');
  panicScreen.classList.add('active');
});

// 2. Rocket Launcher Easter Egg
const rocketBtn = document.getElementById('rocket-easter-egg');
let isRocketFlying = false;

rocketBtn.addEventListener('click', () => {
  if (isRocketFlying) return;
  isRocketFlying = true;
  
  const rocket = document.createElement('div');
  rocket.className = 'flying-rocket';
  rocket.innerHTML = '🚀';
  document.body.appendChild(rocket);
  
  // Path flying from bottom to top off screen
  gsap.timeline()
    .fromTo(rocket, 
      { bottom: -100, scale: 0.8, rotate: 0 },
      { bottom: '110vh', rotate: -15, scale: 1.2, duration: 1.8, ease: 'power2.in',
        onUpdate: function() {
          // Spawn little combustion fire trail elements
          if (Math.random() < 0.15) {
            spawnFireTrail(rocket.getBoundingClientRect());
          }
        },
        onComplete: () => {
          rocket.remove();
          isRocketFlying = false;
        }
      }
    );
});

function spawnFireTrail(rocketRect) {
  const particle = document.createElement('div');
  particle.style.position = 'fixed';
  particle.style.left = `${rocketRect.left + rocketRect.width / 2}px`;
  particle.style.top = `${rocketRect.bottom}px`;
  particle.style.fontSize = '1.2rem';
  particle.style.pointerEvents = 'none';
  particle.style.zIndex = '1000';
  particle.innerHTML = Math.random() < 0.5 ? '🔥' : '💥';
  document.body.appendChild(particle);
  
  gsap.to(particle, {
    y: 40,
    opacity: 0,
    scale: 0.5,
    duration: 0.5,
    onComplete: () => particle.remove()
  });
}

// 3. Double-Click terminal window format code easter egg
const bioTerminal = document.querySelector('.bio-terminal-card');
bioTerminal.addEventListener('dblclick', () => {
  // Flash neon green
  gsap.fromTo(bioTerminal, 
    { boxShadow: '0 0 40px rgba(0, 245, 160, 0.8)' },
    { boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)', duration: 1 }
  );
  alert("Success: JSON stats formatted correctly. You are now 10% more productive!");
});

// 4. Secret developer console greeting
console.log(
  "%c🕵️‍♂️ Hey there, inspector! Are you trying to steal my code or just checking for bugs? Hire me and you can see all the secret repos! 🚀", 
  "color: #00f5a0; font-family: monospace; font-size: 14px; font-weight: bold; background: #0b1329; padding: 10px 16px; border-radius: 6px; border: 1px solid #00d2ff;"
);

// ==========================================================================
// FORM SUBMISSION HANDLER
// ==========================================================================
const contactForm = document.getElementById('portfolio-contact-form');
const formSubmitBtn = document.getElementById('form-submit-btn');
const feedbackCard = document.getElementById('form-feedback-card');
const feedbackText = document.getElementById('form-feedback-text');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const name = document.getElementById('form-name').value;
  const email = document.getElementById('form-email').value;
  const msg = document.getElementById('form-message').value;
  
  if (!name || !email || !msg) return;
  
  // Submit animation
  gsap.to(formSubmitBtn, { scale: 0.95, opacity: 0.8, duration: 0.2 });
  
  setTimeout(() => {
    // Reset btn
    gsap.to(formSubmitBtn, { scale: 1, opacity: 1, duration: 0.2 });
    
    // Select funny submission response
    const replies = [
      `Thanks, ${name}! Your email is safely stored in our servers (along with 500 spam emails). 🚀`,
      `Message sent! I'll read it right after I compile this infinite loop. 💻`,
      `Success, ${name}! Your thoughts are beamed to Huzefa. Expect a response soon! 📡`,
      `Done! Huzefa's cat has approved this email. 🐱`
    ];
    feedbackText.textContent = replies[Math.floor(Math.random() * replies.length)];
    
    // Show feedback popup card
    feedbackCard.classList.add('show');
    
    // Clear inputs
    contactForm.reset();
    
    // Hide feedback after 5s
    setTimeout(() => {
      feedbackCard.classList.remove('show');
    }, 5000);
  }, 1000);
});
