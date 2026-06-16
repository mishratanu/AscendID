/* =====================================================
   AscendID — Dashboard JavaScript
   ===================================================== */

/* ── Navbar scroll ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

/* ── Active sidebar nav ── */
const sbNavItems = document.querySelectorAll('.sb-nav-item');
sbNavItems.forEach(item => {
  item.addEventListener('click', function () {
    sbNavItems.forEach(i => i.classList.remove('active'));
    this.classList.add('active');
  });
});

/* ── Generate QR grids ── */
const QR_PATTERN = [
  1,1,1,0,1,1,1,
  1,0,1,0,1,0,1,
  1,0,1,1,0,0,1,
  0,0,0,1,0,1,0,
  1,0,1,1,1,0,1,
  1,0,0,0,0,0,1,
  1,1,1,0,1,1,1,
];

function buildQR(containerId) {
  const g = document.getElementById(containerId);
  if (!g) return;
  QR_PATTERN.forEach(bit => {
    const cell = document.createElement('div');
    cell.className = 'qr-cell' + (bit ? ' on' : '');
    g.appendChild(cell);
  });
}

buildQR('qr-grid');
buildQR('qr-grid-lg');

/* ── Toast utility ── */
function showToast(msg, duration = 3000) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-msg');
  if (!toast) return;
  msgEl.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* ── Share button ── */
document.getElementById('share-btn')?.addEventListener('click', (e) => {
  e.preventDefault();
  navigator.clipboard.writeText('https://ascendid.io/v/AID-2024-0347')
    .then(() => showToast('Passport link copied to clipboard!'))
    .catch(() => showToast('Link: ascendid.io/v/AID-2024-0347'));
});

/* ── Download button ── */
document.getElementById('download-btn')?.addEventListener('click', () => {
  showToast('Generating PDF passport… Ready in 3s');
});

/* ── Refresh Score ── */
const refreshBtn = document.getElementById('refresh-btn');
if (refreshBtn) {
  refreshBtn.addEventListener('click', function () {
    const orig = this.innerHTML;
    this.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation:rotate-ring 0.8s linear infinite"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg> Refreshing…`;
    this.disabled = true;
    setTimeout(() => {
      this.innerHTML = orig;
      this.disabled = false;
      showToast('Trust Score refreshed — still 9.8/10! 🎯');
    }, 2000);
  });
}

/* ── Add Credential button ── */
document.getElementById('add-cred-btn')?.addEventListener('click', () => {
  showToast('Credential upload portal coming soon!');
});

/* ── Credential card expand ── */
document.querySelectorAll('.cred-card').forEach(card => {
  card.style.cursor = 'pointer';
  card.addEventListener('click', function () {
    const desc = this.querySelector('.cred-desc');
    if (desc) {
      desc.style.maxHeight = desc.style.maxHeight === 'none' ? '3.3em' : 'none';
    }
  });
});

/* ── Intersection observer: slide-in animations ── */
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.animation = `slide-in-up 0.5s ease ${i * 0.1}s both`;
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll('.cred-card, .tl-content, .ds-card, .passport-card')
  .forEach(el => { el.style.opacity = '0'; observer.observe(el); });

/* ── Smooth scroll for sidebar nav links ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ── Ripple on buttons ── */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const ripple = document.createElement('span');
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.cssText = `position:absolute;width:${size}px;height:${size}px;
      left:${e.clientX - rect.left - size / 2}px;top:${e.clientY - rect.top - size / 2}px;
      background:rgba(255,255,255,0.12);border-radius:50%;transform:scale(0);
      animation:ripple-expand 0.5s ease-out forwards;pointer-events:none;`;
    if (!document.querySelector('#ripple-style')) {
      const style = document.createElement('style');
      style.id = 'ripple-style';
      style.textContent = '@keyframes ripple-expand{to{transform:scale(2.5);opacity:0;}}';
      document.head.appendChild(style);
    }
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  });
});

/* ── Score ring animation on load ── */
window.addEventListener('load', () => {
  const arc = document.getElementById('score-arc');
  if (arc) {
    arc.style.transition = 'stroke-dashoffset 1.8s cubic-bezier(0.4,0,0.2,1)';
    // We will control dashoffset via JS based on score now
  }
});

/* =====================================================
   Verification Engine & API Integration
   ===================================================== */
const TrustScoreEngine = {
  scores: { github: 0, orcid: 0, devto: 0, badge: 0, gravatar: 0 },
  verifiedPlatforms: new Set(),
  
  updateScore() {
    let total = Object.values(this.scores).reduce((a, b) => a + b, 0);
    total = Math.min(Math.max(total, 0), 100);
    const score10 = (total / 10).toFixed(1);
    
    // Update Score UI
    document.getElementById('sidebar-score-val').textContent = score10;
    document.getElementById('passport-score-val').textContent = score10;
    
    // Update badge text
    let badgeText = 'UNVERIFIED';
    let gaugeClass = 'gauge-red';
    
    if (score10 >= 7) { badgeText = 'ELITE'; gaugeClass = 'gauge-cyan'; }
    else if (score10 >= 4) { badgeText = 'ADVANCED'; gaugeClass = 'gauge-orange'; }
    else if (score10 > 0) { badgeText = 'BEGINNER'; gaugeClass = 'gauge-red'; }
    
    const pb = document.getElementById('passport-score-badge');
    pb.textContent = badgeText;
    
    // Update Gauge colors
    const grads = document.querySelectorAll('linearGradient stop:first-child');
    grads.forEach(g => {
      g.className.baseVal = ''; 
      g.classList.add(gaugeClass);
    });

    // Animate rings
    const offset = 314 - (314 * (total / 100)); // sidebar is 314 dasharray
    const pOffset = 364 - (364 * (total / 100)); // passport is 364 dasharray
    
    const sbArc = document.getElementById('score-arc');
    if(sbArc) sbArc.setAttribute('stroke-dashoffset', offset);
    
    const ppArc = document.querySelector('.pc-score-display svg circle:nth-child(2)');
    if(ppArc) ppArc.setAttribute('stroke-dashoffset', pOffset);
  },
  
  addBadge(platform, label, color) {
    if(this.verifiedPlatforms.has(platform)) return;
    this.verifiedPlatforms.add(platform);
    
    const container = document.getElementById('passport-badges-container');
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.style.background = `rgba(${hexToRgb(color)}, 0.12)`;
    badge.style.color = color;
    badge.style.border = `1px solid rgba(${hexToRgb(color)}, 0.25)`;
    badge.style.fontSize = '0.68rem';
    badge.innerHTML = `${label} <span style="margin-left:4px">✅</span>`;
    container.appendChild(badge);
  }
};

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '255,255,255';
}

function setBtnLoading(btnId, isLoading) {
  const btn = document.getElementById(btnId);
  if(!btn) return;
  if(isLoading) {
    btn.dataset.original = btn.innerHTML;
    btn.innerHTML = `<div class="vh-spinner"></div>`;
    btn.disabled = true;
  } else {
    btn.innerHTML = btn.dataset.original || 'Verify';
    btn.disabled = false;
  }
}

function setStatus(id, msg, type) {
  const el = document.getElementById(id);
  if(!el) return;
  el.className = 'vh-status ' + type;
  el.textContent = msg;
}

// 1. GitHub Verification
document.getElementById('btn-github')?.addEventListener('click', async () => {
  const input = document.getElementById('input-github');
  const username = input.value.trim();
  if(!username) return setStatus('status-github', 'Enter a username', 'error');
  
  setBtnLoading('btn-github', true);
  setStatus('status-github', 'Connecting to GitHub...', '');
  
  try {
    const res = await fetch(`https://api.github.com/users/${username}`);
    if(!res.ok) throw new Error('User not found');
    const data = await res.json();
    
    let score = (data.public_repos * 2) + (data.followers * 0.1);
    score = Math.min(score, 25);
    
    TrustScoreEngine.scores.github = score;
    TrustScoreEngine.addBadge('github', 'GitHub Verified', '#00FFFF');
    
    if(data.name) document.getElementById('passport-name').textContent = data.name;
    if(data.avatar_url) {
      document.getElementById('passport-avatar').innerHTML = `
        <img src="${data.avatar_url}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">
        <div class="pc-avatar-rings"><div class="pc-ring pc-ring-1"></div><div class="pc-ring pc-ring-2"></div></div>
      `;
    }
    
    setStatus('status-github', `Verified! ${data.public_repos} repos, ${data.followers} followers.`, 'success');
    TrustScoreEngine.updateScore();
  } catch(err) {
    setStatus('status-github', err.message, 'error');
  }
  setBtnLoading('btn-github', false);
});

// 2. ORCID Verification
document.getElementById('btn-orcid')?.addEventListener('click', async () => {
  const input = document.getElementById('input-orcid');
  const orcid = input.value.trim();
  if(!orcid) return setStatus('status-orcid', 'Enter ORCID ID', 'error');
  
  setBtnLoading('btn-orcid', true);
  setStatus('status-orcid', 'Connecting to ORCID...', '');
  
  try {
    const res = await fetch(`https://pub.orcid.org/v3.0/${orcid}/record`, {
      headers: { 'Accept': 'application/json' }
    });
    if(!res.ok) throw new Error('ORCID not found or API error');
    const data = await res.json();
    
    const worksCount = data['activities-summary']?.works?.group?.length || 0;
    const nameData = data.person?.name;
    const fullName = nameData ? `${nameData['given-names']?.value || ''} ${nameData['family-name']?.value || ''}`.trim() : '';
    
    let score = worksCount * 3;
    score = Math.min(score, 25);
    
    TrustScoreEngine.scores.orcid = score;
    TrustScoreEngine.addBadge('orcid', 'Academic Verified', '#A6CE39');
    if(fullName && document.getElementById('passport-name').textContent === 'User Name') {
      document.getElementById('passport-name').textContent = fullName;
    }
    
    setStatus('status-orcid', `Verified! ${worksCount} works found.`, 'success');
    TrustScoreEngine.updateScore();
  } catch(err) {
    setStatus('status-orcid', err.message, 'error');
  }
  setBtnLoading('btn-orcid', false);
});

// 3. DEV.to Verification
document.getElementById('btn-devto')?.addEventListener('click', async () => {
  const input = document.getElementById('input-devto');
  const username = input.value.trim();
  if(!username) return setStatus('status-devto', 'Enter a username', 'error');
  
  setBtnLoading('btn-devto', true);
  setStatus('status-devto', 'Connecting to DEV.to...', '');
  
  try {
    const res = await fetch(`https://dev.to/api/articles?username=${username}&per_page=100`);
    if(!res.ok) throw new Error('User not found or API error');
    const data = await res.json();
    
    if(!data || data.length === 0) throw new Error('No articles found');
    
    const articlesCount = data.length;
    const totalReactions = data.reduce((sum, article) => sum + article.public_reactions_count, 0);
    
    let score = (articlesCount * 2) + (totalReactions * 0.05);
    score = Math.min(score, 20);
    
    TrustScoreEngine.scores.devto = score;
    TrustScoreEngine.addBadge('devto', 'Tech Writer Verified', '#00FFFF'); // #08090A is too dark for badge text
    
    setStatus('status-devto', `Verified! ${articlesCount} articles, ${totalReactions} reactions.`, 'success');
    TrustScoreEngine.updateScore();
  } catch(err) {
    setStatus('status-devto', err.message, 'error');
  }
  setBtnLoading('btn-devto', false);
});

// 4. Open Badge Verification
document.getElementById('btn-badge')?.addEventListener('click', () => {
  const fileInput = document.getElementById('input-badge');
  const file = fileInput.files[0];
  if(!file) return setStatus('status-badge', 'Upload a JSON file', 'error');
  
  setStatus('status-badge', 'Parsing Badge...', '');
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      // Basic validation for Open Badge JSON
      if(!data.badge || !data.recipient) throw new Error('Invalid Open Badge format');
      
      const badgeName = data.badge.name || 'Certificate';
      let score = TrustScoreEngine.scores.badge + 10;
      score = Math.min(score, 20);
      
      TrustScoreEngine.scores.badge = score;
      TrustScoreEngine.addBadge('badge_'+badgeName, 'Certificate Verified', '#FFD700');
      
      setStatus('status-badge', `Verified: ${badgeName}`, 'success');
      TrustScoreEngine.updateScore();
    } catch(err) {
      setStatus('status-badge', err.message, 'error');
    }
  };
  reader.readAsText(file);
});

// 5. Gravatar Verification
document.getElementById('btn-gravatar')?.addEventListener('click', async () => {
  const input = document.getElementById('input-gravatar');
  const email = input.value.trim().toLowerCase();
  if(!email) return setStatus('status-gravatar', 'Enter an email', 'error');
  
  if(typeof md5 === 'undefined') return setStatus('status-gravatar', 'MD5 library missing', 'error');
  
  setBtnLoading('btn-gravatar', true);
  setStatus('status-gravatar', 'Connecting to Gravatar...', '');
  
  try {
    const hash = md5(email);
    const url = `https://www.gravatar.com/avatar/${hash}?d=404`;
    
    const res = await fetch(url);
    if(!res.ok) throw new Error('Gravatar profile not found');
    
    TrustScoreEngine.scores.gravatar = 10;
    TrustScoreEngine.addBadge('gravatar', 'Identity Verified', '#1E8CBE');
    
    // Update avatar if passport avatar is not already set by Github
    if(document.getElementById('passport-avatar').innerHTML.includes('svg')) {
      document.getElementById('passport-avatar').innerHTML = `
        <img src="${url}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">
        <div class="pc-avatar-rings"><div class="pc-ring pc-ring-1"></div><div class="pc-ring pc-ring-2"></div></div>
      `;
    }
    
    setStatus('status-gravatar', `Verified! Profile image found.`, 'success');
    TrustScoreEngine.updateScore();
  } catch(err) {
    setStatus('status-gravatar', err.message, 'error');
  }
  setBtnLoading('btn-gravatar', false);
});

