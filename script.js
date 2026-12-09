/* ============ 0. YOUR DETAILS (edit only this part) ============ */
const PROFILE = {
  email: 'smakshaya2017@gmail.com',
  github: 'smakshaya2017-debug',          // your GitHub username
  linkedin: ''                             // e.g. 'akshaya-lakshmi-123abc' (the part after linkedin.com/in/). Leave '' to hide the link.
};

/* ============ 1. Mobile menu ============ */
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');

navToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', open);
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
nav.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  })
);

/* ============ 2. Dark / light theme ============ */
const root = document.documentElement;
const themeBtn = document.getElementById('themeToggle');

function setTheme(theme) {
  root.setAttribute('data-theme', theme);
  themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  try { localStorage.setItem('theme', theme); } catch (e) {}
}
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (e) {}
setTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

themeBtn.addEventListener('click', () => {
  setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

/* ============ 3. Rotating role text ============ */
const roles = ['AI & ML student', 'Python learner', 'web developer in the making'];
const roleEl = document.getElementById('roleText');
let roleIndex = 0;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setInterval(() => {
    roleIndex = (roleIndex + 1) % roles.length;
    roleEl.textContent = roles[roleIndex];
  }, 2600);
}

/* ============ 4. Hero: dots that cluster ============ */
(function dots() {
  const canvas = document.getElementById('dots');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, dpr, points = [], centers = [];
  const mouse = { x: -9999, y: -9999 };

  function colors() {
    const s = getComputedStyle(root);
    return [s.getPropertyValue('--leaf').trim(), s.getPropertyValue('--sun').trim(), s.getPropertyValue('--berry').trim()];
  }

  function resize() {
    dpr = window.devicePixelRatio || 1;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // three cluster centres, placed on the right / lower area so text stays readable
    const wide = w > 700;
    centers = wide
      ? [{ x: w * 0.68, y: h * 0.28 }, { x: w * 0.85, y: h * 0.62 }, { x: w * 0.6, y: h * 0.78 }]
      : [{ x: w * 0.75, y: h * 0.14 }, { x: w * 0.25, y: h * 0.9 }, { x: w * 0.78, y: h * 0.88 }];

    const count = wide ? 110 : 60;
    points = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: 0,
      vy: 0,
      group: i % 3,
      r: 2.5 + Math.random() * 2.5
    }));
  }

  function step() {
    const palette = colors();
    ctx.clearRect(0, 0, w, h);

    for (const p of points) {
      const c = centers[p.group];
      // pull toward own cluster centre (with a loose spread)
      const spread = 70 + p.r * 8;
      const dx = c.x - p.x, dy = c.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > spread) {
        p.vx += (dx / dist) * 0.05;
        p.vy += (dy / dist) * 0.05;
      }
      // random wobble
      p.vx += (Math.random() - 0.5) * 0.08;
      p.vy += (Math.random() - 0.5) * 0.08;

      // cursor pushes dots away
      const mx = p.x - mouse.x, my = p.y - mouse.y;
      const md = Math.hypot(mx, my);
      if (md < 110) {
        p.vx += (mx / md) * 0.9;
        p.vy += (my / md) * 0.9;
      }

      p.vx *= 0.92;
      p.vy *= 0.92;
      p.x += p.vx;
      p.y += p.vy;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = palette[p.group];
      ctx.globalAlpha = 0.75;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(step);
  }

  function setMouse(x, y) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = x - rect.left;
    mouse.y = y - rect.top;
  }
  window.addEventListener('mousemove', e => setMouse(e.clientX, e.clientY));
  window.addEventListener('touchmove', e => setMouse(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  window.addEventListener('mouseout', () => { mouse.x = mouse.y = -9999; });
  window.addEventListener('resize', resize);

  resize();
  if (reduce) {
    // place dots near their clusters and draw one still frame
    points.forEach(p => {
      const c = centers[p.group];
      p.x = c.x + (Math.random() - 0.5) * 140;
      p.y = c.y + (Math.random() - 0.5) * 140;
    });
  }
  step();
})();

/* ============ 5. Skills accordion (built from data) ============ */
const skills = [
  { group: 'Programming', items: [['Python', 75], ['C', 55], ['Java', 45]] },
  { group: 'Web development', items: [['HTML', 85], ['CSS', 75], ['JavaScript', 60]] },
  { group: 'AI & ML', items: [['Machine learning basics', 60], ['Deep learning (CNN)', 50], ['NumPy / Pandas', 60]] },
  { group: 'Tools', items: [['Git & GitHub', 65], ['VS Code', 85], ['Streamlit', 65]] }
];
// Edit the names and numbers above so they honestly match your level.

const skillBox = document.getElementById('skillGroups');
skills.forEach((g, i) => {
  const wrap = document.createElement('div');
  wrap.className = 'skill-group';
  const rows = g.items.map(([name, level]) =>
    `<li class="skill-row"><span>${name}</span><div class="meter" role="img" aria-label="${name}: ${level} percent"><i data-level="${level}"></i></div></li>`
  ).join('');
  wrap.innerHTML = `<button type="button" aria-expanded="false">${g.group}</button><ul class="skill-list">${rows}</ul>`;
  skillBox.appendChild(wrap);

  const btn = wrap.querySelector('button');
  btn.addEventListener('click', () => {
    const open = wrap.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open);
    // animate bars after the list is visible
    wrap.querySelectorAll('.meter i').forEach(bar => {
      bar.style.width = open ? bar.dataset.level + '%' : '0';
    });
  });
  if (i === 0) btn.click(); // first group starts open
});

/* ============ 6. Projects (data-driven) + filter ============ */
const gh = name => `https://github.com/${PROFILE.github}/${name}`;
const profileLink = `https://github.com/${PROFILE.github}`;

// To add a project, copy one block and change it.
// type can hold several words: 'web', 'ai', 'chatbot'. art: 'ai' | 'web' | 'chat' | 'todo'
const projects = [
  {
    title: 'AI Plant Disease Detection',
    text: 'A Streamlit app where you upload a leaf photo and a trained model tells you which disease it likely has.',
    tags: ['Python', 'Deep learning', 'Streamlit'],
    type: 'ai', art: 'ai',
    link: gh('AI-plant-disease-detection')
  },
  {
    title: 'AI E-Commerce Chatbot using Grok',
    text: 'A shopping assistant chatbot powered by the Grok API that answers product questions and helps customers choose items.',
    tags: ['Chatbot', 'Grok API', 'AI'],
    type: 'ai chatbot', art: 'chat',
    link: profileLink
  },
  {
    title: 'E-Commerce Chatbot without Grok',
    text: 'A shopping chatbot built without an external AI API, using its own logic to answer common product and order questions.',
    tags: ['Chatbot', 'E-commerce'],
    type: 'chatbot', art: 'chat',
    link: profileLink
  },
  {
    title: 'Tourist Guide Chatbot',
    text: 'A chatbot that helps travellers find places to visit and get quick travel information.',
    tags: ['Chatbot', 'Travel'],
    type: 'chatbot', art: 'chat',
    link: profileLink
  },
  {
    title: 'Portfolio Website with Chatbot',
    text: 'A personal portfolio website with a built-in chatbot that answers visitors\' questions about my skills and projects.',
    tags: ['HTML', 'CSS', 'JavaScript', 'Chatbot'],
    type: 'web chatbot', art: 'web',
    link: profileLink
  },
  {
    title: 'To-Do List Application',
    text: 'A simple task manager where you can add, complete and delete tasks.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    type: 'web', art: 'todo',
    link: profileLink
  },
  {
    title: 'Personal Portfolio Website',
    text: 'This site. Built with plain HTML, CSS and JavaScript. Responsive, with a dark theme and a project filter.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    type: 'web', art: 'web',
    link: gh('portfolio')
  }
];

const artSvg = {
  ai: '<path d="M60 52C60 30 78 14 100 10c0 22-18 38-40 42z" fill="currentColor" opacity=".9"/><path d="M60 52C58 36 48 26 30 22c0 16 12 28 30 30z" fill="currentColor" opacity=".55"/>',
  web: '<rect x="20" y="12" width="80" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 22h80" stroke="currentColor" stroke-width="3"/><circle cx="28" cy="17" r="1.8" fill="currentColor"/><circle cx="35" cy="17" r="1.8" fill="currentColor"/>',
  chat: '<path d="M30 14h60a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H62l-14 10V46H30a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="46" cy="30" r="2.5" fill="currentColor"/><circle cx="60" cy="30" r="2.5" fill="currentColor"/><circle cx="74" cy="30" r="2.5" fill="currentColor"/>',
  todo: '<path d="M30 18l5 5 9-10M30 32l5 5 9-10M30 46l5 5 9-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M56 20h36M56 34h36M56 48h26" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'
};
const artClass = { ai: 'ai-art', web: 'web-art', chat: 'chat-art', todo: 'web-art' };

const grid = document.getElementById('projectGrid');
grid.innerHTML = projects.map(p => `
  <article class="project" data-type="${p.type}">
    <div class="project-top ${artClass[p.art]}" aria-hidden="true">
      <svg viewBox="0 0 120 60" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">${artSvg[p.art]}</svg>
    </div>
    <h3>${p.title}</h3>
    <p>${p.text}</p>
    <ul class="tags">${p.tags.map(t => `<li>${t}</li>`).join('')}</ul>
    <a class="text-link" href="${p.link}" target="_blank" rel="noopener">View code on GitHub</a>
  </article>`).join('');

const chips = document.querySelectorAll('.chip');
const cards = document.querySelectorAll('.project');
chips.forEach(chip =>
  chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('is-active'));
    chip.classList.add('is-active');
    const f = chip.dataset.filter;
    cards.forEach(card => {
      card.hidden = !(f === 'all' || card.dataset.type.split(' ').includes(f));
    });
  })
);

/* ============ 6b. Contact links (from PROFILE) ============ */
const contactList = document.getElementById('contactLinks');
contactList.innerHTML =
  `<li><a href="mailto:${PROFILE.email}">${PROFILE.email}</a></li>` +
  `<li><a href="https://github.com/${PROFILE.github}" target="_blank" rel="noopener">GitHub</a></li>` +
  (PROFILE.linkedin ? `<li><a href="https://www.linkedin.com/in/${PROFILE.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li>` : '');

/* ============ 7. Highlight current section in nav ============ */
const links = [...nav.querySelectorAll('a')];
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      links.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => observer.observe(s));

/* ============ 8. Contact form (validates, then opens email app) ============ */
const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');
const MY_EMAIL = PROFILE.email;

function showError(field, msg) {
  form.querySelector(`[data-for="${field.id}"]`).textContent = msg;
  field.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const name = form.name, email = form.email, message = form.message;
  let ok = true;

  if (name.value.trim().length < 2) { showError(name, 'Enter your name.'); ok = false; } else showError(name, '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { showError(email, 'Enter a valid email address.'); ok = false; } else showError(email, '');
  if (message.value.trim().length < 10) { showError(message, 'Write at least 10 characters.'); ok = false; } else showError(message, '');

  if (!ok) { status.textContent = ''; return; }

  const subject = encodeURIComponent('Portfolio message from ' + name.value.trim());
  const body = encodeURIComponent(message.value.trim() + '\n\nFrom: ' + name.value.trim() + ' (' + email.value.trim() + ')');
  window.location.href = `mailto:${MY_EMAIL}?subject=${subject}&body=${body}`;
  status.textContent = 'Opening your email app. Press send there to finish.';
  form.reset();
});

/* ============ 9. Footer year ============ */
document.getElementById('year').textContent = new Date().getFullYear();
