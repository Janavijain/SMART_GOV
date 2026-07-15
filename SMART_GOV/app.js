/* =============================================
   SmartGov — app.js
   Frontend logic + calls to DB mock backend
   ============================================= */

var currentUser   = null;
var activeLang    = 'en';
var chatLang      = 'en';
var activeFilter  = 'all';
var savedSchemes  = DB.getSaved();

// ═══════════════════════════════════════════════
// PAGE NAVIGATION
// ═══════════════════════════════════════════════
function showPage(name) {
  document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
  document.querySelectorAll('.nav-link').forEach(function(l) { l.classList.remove('active'); });

  var page = document.getElementById('page-' + name);
  if (page) page.classList.add('active');

  var link = document.getElementById('tab-' + name) || document.querySelector('[onclick*="showPage(\'' + name + '\')"].nav-link');
  if (link) link.classList.add('active');

  // Mark active nav link
  document.querySelectorAll('.nav-link').forEach(function(l) {
    if (l.getAttribute('onclick') && l.getAttribute('onclick').indexOf("'" + name + "'") > -1) {
      l.classList.add('active');
    }
  });

  if (name === 'schemes')   renderSchemes(activeFilter);
  if (name === 'dashboard') renderDashboard();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ═══════════════════════════════════════════════
// LANGUAGE SWITCH
// ═══════════════════════════════════════════════
var langLabels = {
  en: { hero_badge:'AI-Powered · Multilingual · Eligibility-Aware', hero_title:'Discover Government<br/><span class="gradient-text">Schemes Made for You</span>' },
  hi: { hero_badge:'AI-संचालित · बहुभाषी · पात्रता-आधारित', hero_title:'सरकारी योजनाएँ<br/><span class="gradient-text">आपके लिए बनाई गई</span>' },
  mr: { hero_badge:'AI-चालित · बहुभाषिक · पात्रता-जागरूक', hero_title:'सरकारी योजना<br/><span class="gradient-text">तुमच्यासाठी बनवल्या</span>' }
};

function switchLang(lang) {
  activeLang = lang;
  var l = langLabels[lang] || langLabels.en;
  var badge = document.querySelector('.hero-badge');
  var title = document.querySelector('.hero-title');
  if (badge) badge.innerHTML = '<i class="fas fa-robot"></i> ' + l.hero_badge;
  if (title) title.innerHTML = l.hero_title;
  showToast('Language switched to ' + (lang === 'en' ? 'English' : lang === 'hi' ? 'हिंदी' : 'मराठी'));
}

// ═══════════════════════════════════════════════
// PROFILE COMPLETENESS
// ═══════════════════════════════════════════════
function updateCompleteness() {
  var fields = ['e-age', 'e-gender', 'e-state', 'e-income', 'e-category', 'e-edu', 'e-employ'];
  var filled = 0;
  fields.forEach(function(id) {
    var el = document.getElementById(id);
    if (el && el.value && el.value.trim() !== '') filled++;
  });
  var pct = Math.round((filled / fields.length) * 100);
  var fill = document.getElementById('complete-fill');
  var pctEl = document.getElementById('complete-pct');
  var msg   = document.getElementById('complete-msg');
  if (fill) fill.style.width = pct + '%';
  if (pctEl) pctEl.textContent = pct + '%';
  if (msg) {
    if (pct >= 70) { msg.textContent = '✓ Ready to check eligibility!'; msg.style.color = '#34d399'; }
    else { msg.textContent = 'Fill at least 70% to get recommendations (' + filled + '/' + fields.length + ' fields)'; msg.style.color = ''; }
  }
}

// Attach change listeners
window.addEventListener('DOMContentLoaded', function() {
  var fields = ['e-age','e-gender','e-state','e-income','e-category','e-edu','e-employ'];
  fields.forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', updateCompleteness);
    if (el) el.addEventListener('change', updateCompleteness);
  });

  renderSchemes('all');
  updateDashboardStats();
  loadSavedSession();
});

// ═══════════════════════════════════════════════
// ELIGIBILITY ENGINE
// ═══════════════════════════════════════════════
function runEligibility() {
  var age     = parseInt(document.getElementById('e-age').value);
  var gender  = document.getElementById('e-gender').value;
  var income  = parseInt(document.getElementById('e-income').value);
  var cat     = document.getElementById('e-category').value;
  var edu     = document.getElementById('e-edu').value;
  var employ  = document.getElementById('e-employ').value;

  // Validation
  var ok = true;
  if (!age || isNaN(age)) { document.getElementById('err-age').textContent = 'Please enter your age.'; ok = false; } else { document.getElementById('err-age').textContent = ''; }
  if (!income || isNaN(income)) { document.getElementById('err-income').textContent = 'Please enter annual income.'; ok = false; } else { document.getElementById('err-income').textContent = ''; }
  if (!ok) return;

  var extras = [];
  document.querySelectorAll('input[name="extra"]:checked').forEach(function(cb) { extras.push(cb.value); });

  var profile = { age: age, gender: gender, income: income, category: cat, education: edu, employ: employ, extras: extras };

  // Run engine
  var btn = document.getElementById('check-btn');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';
  btn.disabled = true;

  setTimeout(function() {
    var results = DB.checkEligibility(profile);
    DB.saveResults(results);

    btn.innerHTML = '<i class="fas fa-microchip"></i> Run Eligibility Check';
    btn.disabled = false;

    renderEligibilityResults(results);
    updateDashboardStats(results);
    showToast('Found ' + results.length + ' matching schemes!');
  }, 800);
}

function renderEligibilityResults(results) {
  var container = document.getElementById('results-content');
  var placeholder = document.getElementById('results-placeholder');

  placeholder.style.display = 'none';
  container.style.display = 'block';

  if (results.length === 0) {
    container.innerHTML = '<div class="results-placeholder"><i class="fas fa-exclamation-circle"></i><p>No matching schemes found. Try broadening your criteria.</p></div>';
    return;
  }

  var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem"><strong style="color:var(--white);font-size:.9rem">' + results.length + ' Matching Schemes</strong><span style="font-size:.72rem;color:var(--text-muted)">Ranked by eligibility score</span></div>';

  results.forEach(function(r, i) {
    var pct = Math.round(r.score * 100);
    var isSaved = savedSchemes.indexOf(r.scheme.id) > -1;
    var fillClass = r.status === 'eligible' ? 'fill-green' : 'fill-amber';
    var badgeClass = r.status === 'eligible' ? 'score-eligible' : 'score-partial';
    var badgeText = r.status === 'eligible' ? '✓ Eligible' : '~ Partial';

    html += '<div class="result-item" style="animation-delay:' + (i*0.08) + 's">' +
      '<div class="result-header">' +
        '<div class="result-name">' + r.scheme.name + '</div>' +
        '<span class="result-score-badge ' + badgeClass + '">' + badgeText + '</span>' +
      '</div>' +
      '<div class="score-bar-wrap">' +
        '<div class="score-bar-label"><span>Eligibility Score</span><span style="color:var(--gold);font-weight:700">' + pct + '%</span></div>' +
        '<div class="score-bar"><div class="score-fill ' + fillClass + '" style="width:' + pct + '%"></div></div>' +
      '</div>' +
      '<div class="result-benefit"><i class="fas fa-gift"></i> ' + r.scheme.benefit + '</div>' +
      '<div class="result-actions">' +
        '<button class="btn-outline-teal" onclick="openSchemeModal(\'' + r.scheme.id + '\')"><i class="fas fa-eye"></i> Details</button>' +
        '<button class="btn-outline-teal" onclick="toggleSave(\'' + r.scheme.id + '\', this)" style="' + (isSaved ? 'color:var(--gold);border-color:var(--gold)' : '') + '"><i class="fas fa-bookmark"></i> ' + (isSaved ? 'Saved' : 'Save') + '</button>' +
        '<a href="' + r.scheme.applyLink + '" target="_blank" rel="noopener" class="btn-outline-teal"><i class="fas fa-external-link-alt"></i> Apply</a>' +
      '</div>' +
    '</div>';
  });

  container.innerHTML = html;
}

// ═══════════════════════════════════════════════
// SCHEMES BROWSER
// ═══════════════════════════════════════════════
function renderSchemes(filter) {
  activeFilter = filter || 'all';
  var query = document.getElementById('scheme-search') ? document.getElementById('scheme-search').value.toLowerCase() : '';
  var grid  = document.getElementById('schemes-grid');
  if (!grid) return;

  var list = DB.schemes.filter(function(s) {
    var matchFilter = filter === 'all' || s.category === filter;
    var matchQuery  = !query || s.name.toLowerCase().indexOf(query) > -1 ||
                      s.tags.join(' ').toLowerCase().indexOf(query) > -1 ||
                      s.description.toLowerCase().indexOf(query) > -1;
    return matchFilter && matchQuery;
  });

  if (list.length === 0) {
    grid.innerHTML = '<div class="results-placeholder" style="grid-column:1/-1"><i class="fas fa-search"></i><p>No schemes found. Try a different search or filter.</p></div>';
    return;
  }

  grid.innerHTML = list.map(function(s, i) {
    var isSaved   = savedSchemes.indexOf(s.id) > -1;
    var catClass  = 'badge-' + s.category;
    var catLabel  = { scholarship:'Scholarship', job:'Job', welfare:'Welfare', skill:'Skill Dev' }[s.category] || s.category;
    return '<div class="scheme-card" style="animation-delay:' + (i*0.06) + 's">' +
      '<div class="scheme-card-top">' +
        '<span class="scheme-cat-badge ' + catClass + '">' + catLabel + '</span>' +
        '<button class="scheme-save-btn ' + (isSaved ? 'saved' : '') + '" onclick="toggleSave(\'' + s.id + '\', this)" title="' + (isSaved ? 'Remove from saved' : 'Save scheme') + '"><i class="fas fa-bookmark"></i></button>' +
      '</div>' +
      '<div class="scheme-name">' + s.name + '</div>' +
      '<div class="scheme-ministry"><i class="fas fa-university" style="margin-right:.3rem;opacity:.5"></i>' + s.ministry + '</div>' +
      '<div class="scheme-benefit"><i class="fas fa-gift"></i> ' + s.benefit + '</div>' +
      '<div class="scheme-deadline"><i class="fas fa-calendar-alt"></i> Deadline: ' + (s.deadline === 'Ongoing' ? '<span style="color:#34d399">Ongoing</span>' : s.deadline) + '</div>' +
      '<div class="scheme-footer">' +
        '<button class="btn-outline-teal" onclick="openSchemeModal(\'' + s.id + '\')"><i class="fas fa-info-circle"></i> Details</button>' +
        '<a href="' + s.applyLink + '" target="_blank" rel="noopener" class="btn-primary btn-sm"><i class="fas fa-external-link-alt"></i> Apply</a>' +
      '</div>' +
    '</div>';
  }).join('');
}

function filterSchemes(type, btn) {
  activeFilter = type;
  if (btn) {
    document.querySelectorAll('.pill').forEach(function(p) { p.classList.remove('active'); });
    btn.classList.add('active');
  }
  renderSchemes(type);
}

function searchSchemes(query) { renderSchemes(activeFilter); }

// ═══════════════════════════════════════════════
// SCHEME DETAIL MODAL
// ═══════════════════════════════════════════════
function openSchemeModal(id) {
  var scheme = null;
  for (var i = 0; i < DB.schemes.length; i++) {
    if (DB.schemes[i].id === id) { scheme = DB.schemes[i]; break; }
  }
  if (!scheme) return;

  var catClass = 'badge-' + scheme.category;
  var catLabel = { scholarship:'Scholarship', job:'Job', welfare:'Welfare', skill:'Skill Dev' }[scheme.category] || scheme.category;
  var isSaved  = savedSchemes.indexOf(id) > -1;

  var docs = scheme.documents.map(function(d) { return '<li>' + d + '</li>'; }).join('');
  var tags = scheme.tags.map(function(t) { return '<span class="result-tag">' + t + '</span>'; }).join('');

  var html = '<div class="modal-inner">' +
    '<span class="modal-cat ' + catClass + '">' + catLabel + '</span>' +
    '<div class="modal-name">' + scheme.name + '</div>' +
    '<div class="modal-ministry"><i class="fas fa-university" style="margin-right:.4rem;opacity:.5"></i>' + scheme.ministry + '</div>' +
    '<div class="modal-highlights">' +
      '<div class="modal-highlight"><span>Benefit</span><strong>' + scheme.benefit + '</strong></div>' +
      '<div class="modal-highlight"><span>Deadline</span><strong>' + scheme.deadline + '</strong></div>' +
      '<div class="modal-highlight"><span>Scheme ID</span><strong style="font-size:.8rem">' + scheme.id + '</strong></div>' +
      '<div class="modal-highlight"><span>Category</span><strong>' + catLabel + '</strong></div>' +
    '</div>' +
    '<div class="modal-desc">' + scheme.description + '</div>' +
    '<div class="modal-docs"><h4><i class="fas fa-file-alt" style="margin-right:.4rem"></i>Required Documents</h4><ul>' + docs + '</ul></div>' +
    '<div style="margin-bottom:1.25rem"><div style="font-size:.65rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.08em;margin-bottom:.5rem">Tags</div><div style="display:flex;flex-wrap:wrap;gap:.4rem">' + tags + '</div></div>' +
    '<div class="modal-actions">' +
      '<a href="' + scheme.applyLink + '" target="_blank" rel="noopener" class="btn-primary"><i class="fas fa-external-link-alt"></i> Apply Now</a>' +
      '<button class="btn-ghost btn-sm" onclick="toggleSave(\'' + id + '\', this)" style="' + (isSaved ? 'border-color:var(--gold);color:var(--gold)' : '') + '"><i class="fas fa-bookmark"></i> ' + (isSaved ? 'Saved' : 'Save Scheme') + '</button>' +
      '<button class="btn-ghost btn-sm" onclick="showPage(\'eligibility\'); closeSchemeModal()"><i class="fas fa-check-circle"></i> Check My Eligibility</button>' +
    '</div>' +
  '</div>';

  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('scheme-modal').style.display = 'flex';
}

function closeSchemeModal() {
  document.getElementById('scheme-modal').style.display = 'none';
}

// Close on overlay click
document.addEventListener('click', function(e) {
  if (e.target.id === 'scheme-modal') closeSchemeModal();
});
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeSchemeModal();
});

// ═══════════════════════════════════════════════
// SAVE / UNSAVE SCHEMES
// ═══════════════════════════════════════════════
function toggleSave(id, btn) {
  var nowSaved = DB.toggleSaved(id);
  savedSchemes = DB.getSaved();
  if (btn) {
    btn.innerHTML = nowSaved ? '<i class="fas fa-bookmark"></i> Saved' : '<i class="fas fa-bookmark"></i> Save';
    btn.style.color = nowSaved ? 'var(--gold)' : '';
    btn.style.borderColor = nowSaved ? 'var(--gold)' : '';
  }
  showToast(nowSaved ? '🔖 Scheme saved to Dashboard' : 'Scheme removed from saved');
  updateDashboardStats();
}

// ═══════════════════════════════════════════════
// CHATBOT
// ═══════════════════════════════════════════════
function setChatLang(lang, btn) {
  chatLang = lang;
  document.querySelectorAll('.chat-lang').forEach(function(b) { b.classList.remove('active'); });
  if (btn) btn.classList.add('active');
}

function sendQuick(msg) { sendChatMsg(msg); }

function sendChat() {
  var input = document.getElementById('chat-input');
  var msg = input.value.trim();
  if (!msg) return;
  input.value = '';
  sendChatMsg(msg);
}

function sendChatMsg(msg) {
  var win = document.getElementById('chat-window');
  if (!win) return;

  // User bubble
  var userTime = new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
  var userDiv = document.createElement('div');
  userDiv.className = 'chat-msg user';
  userDiv.innerHTML = '<div class="msg-avatar user-avatar"><i class="fas fa-user"></i></div><div class="msg-bubble">' + escapeHtml(msg) + '<span class="msg-time">' + userTime + '</span></div>';
  win.appendChild(userDiv);

  // Typing indicator
  var typingDiv = document.createElement('div');
  typingDiv.className = 'chat-msg bot';
  typingDiv.innerHTML = '<div class="msg-avatar bot-avatar"><i class="fas fa-robot"></i></div><div class="msg-bubble chat-typing"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>';
  win.appendChild(typingDiv);
  win.scrollTop = win.scrollHeight;

  // Simulate AI response delay
  setTimeout(function() {
    win.removeChild(typingDiv);
    var response = DB.getChatResponse(msg);
    var botTime = new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
    var botDiv = document.createElement('div');
    botDiv.className = 'chat-msg bot';
    botDiv.innerHTML = '<div class="msg-avatar bot-avatar"><i class="fas fa-robot"></i></div><div class="msg-bubble">' + formatChatMd(response) + '<span class="msg-time">' + botTime + '</span></div>';
    win.appendChild(botDiv);
    win.scrollTop = win.scrollHeight;
  }, 800 + Math.random() * 600);
}

function formatChatMd(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" style="color:var(--teal)">$1</a>');
}

// ═══════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════
function renderDashboard() {
  var saved  = DB.getSaved();
  var results = DB.getLastResults();

  document.getElementById('ds-saved').textContent = saved.length;
  document.getElementById('ds-eligible').textContent = results.length;

  // Top recs
  var recList = document.getElementById('dash-recs');
  if (results.length > 0) {
    recList.innerHTML = results.slice(0, 4).map(function(r) {
      var pct = Math.round(r.score * 100);
      var color = r.status === 'eligible' ? '#34d399' : 'var(--gold2)';
      return '<div class="dash-rec-item">' +
        '<div style="flex:1">' +
          '<div class="dash-rec-name">' + r.scheme.name + '</div>' +
          '<div class="dash-rec-meta">' + r.scheme.benefit + ' · <span style="color:' + color + ';font-weight:700">' + pct + '% match</span></div>' +
        '</div>' +
        '<button class="btn-outline-teal" onclick="openSchemeModal(\'' + r.scheme.id + '\')"><i class="fas fa-eye"></i></button>' +
      '</div>';
    }).join('');
  } else {
    recList.innerHTML = '<div class="dash-empty"><i class="fas fa-search"></i><p>Run eligibility check first</p><button class="btn-primary" style="margin-top:.75rem;padding:.5rem 1.25rem;font-size:.85rem" onclick="showPage(\'eligibility\')">Check Eligibility</button></div>';
  }

  // Saved schemes
  var savedList = document.getElementById('dash-saved-list');
  if (saved.length > 0) {
    var savedSchemeObjs = DB.schemes.filter(function(s) { return saved.indexOf(s.id) > -1; });
    savedList.innerHTML = savedSchemeObjs.map(function(s) {
      return '<div class="dash-rec-item">' +
        '<div style="flex:1">' +
          '<div class="dash-rec-name">' + s.name + '</div>' +
          '<div class="dash-rec-meta">' + s.benefit + '</div>' +
        '</div>' +
        '<button class="btn-outline-teal" onclick="openSchemeModal(\'' + s.id + '\')"><i class="fas fa-eye"></i></button>' +
        '<button class="btn-outline-teal" style="color:var(--red);border-color:var(--red)" onclick="toggleSave(\'' + s.id + '\', this); renderDashboard()"><i class="fas fa-trash"></i></button>' +
      '</div>';
    }).join('');
  } else {
    savedList.innerHTML = '<div class="dash-empty"><i class="fas fa-bookmark"></i><p>No saved schemes yet</p></div>';
  }
}

function updateDashboardStats(results) {
  if (!results) results = DB.getLastResults();
  var saved = DB.getSaved();
  var el1 = document.getElementById('ds-eligible');
  var el2 = document.getElementById('ds-saved');
  if (el1) el1.textContent = results.length;
  if (el2) el2.textContent = saved.length;
}

// ═══════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════
function switchAuth(mode, btn) {
  document.querySelectorAll('.auth-tab').forEach(function(t) { t.classList.remove('active'); });
  if (btn) btn.classList.add('active');
  document.getElementById('auth-login').style.display    = mode === 'login'    ? 'block' : 'none';
  document.getElementById('auth-register').style.display = mode === 'register' ? 'block' : 'none';
}

function doLogin() {
  var email = document.getElementById('l-email').value.trim();
  var pass  = document.getElementById('l-pass').value;
  if (!email || !pass) { showAuthToast('Please fill all fields.', 'error'); return; }

  // Mock: accept any credentials — in real app would call API
  var user = { email: email, name: email.split('@')[0], loginTime: new Date().toISOString() };
  DB.setSession(user);
  currentUser = user;
  showAuthToast('Welcome back, ' + user.name + '!', 'success');
  setTimeout(function() { showPage('home'); }, 1200);
}

function doRegister() {
  var fname  = document.getElementById('r-fname').value.trim();
  var lname  = document.getElementById('r-lname').value.trim();
  var email  = document.getElementById('r-email').value.trim();
  var mobile = document.getElementById('r-mobile').value.trim();
  var pass   = document.getElementById('r-pass').value;

  if (!fname || !email || !mobile || !pass) { showAuthToast('Please fill all required fields.', 'error'); return; }

  var users = DB.getUsers();
  var exists = users.some(function(u) { return u.email === email; });
  if (exists) { showAuthToast('Email already registered. Please sign in.', 'error'); return; }

  var user = { name: fname + ' ' + lname, email: email, mobile: mobile, joinedAt: new Date().toISOString() };
  users.push(user);
  DB.saveUsers(users);
  DB.setSession(user);
  currentUser = user;
  showAuthToast('Account created! Welcome, ' + fname + '!', 'success');
  setTimeout(function() { showPage('home'); }, 1200);
}

function loadSavedSession() {
  var session = DB.getSession();
  if (session) {
    currentUser = session;
    var btn = document.querySelector('.btn-login');
    if (btn) btn.innerHTML = '<i class="fas fa-user"></i> ' + (session.name ? session.name.split(' ')[0] : 'Profile');
  }
}

function showAuthToast(msg, type) {
  var t = document.getElementById('auth-toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'auth-toast ' + (type || '');
  t.style.display = 'block';
  setTimeout(function() { t.style.display = 'none'; }, 3500);
}

// ═══════════════════════════════════════════════
// TOAST NOTIFICATION
// ═══════════════════════════════════════════════
function showToast(msg) {
  var t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.style.display = 'block';
  clearTimeout(t._timer);
  t._timer = setTimeout(function() { t.style.display = 'none'; }, 2800);
}

// ═══════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════
function escapeHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
