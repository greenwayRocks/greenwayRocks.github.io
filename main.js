// Typing animation for hero role
const phrases = [
  'Active Directory Exploitation',
  'Windows Privilege Escalation',
  'Linux Privilege Escalation',
  'Web Application Testing',
  'Network Pivoting & Tunneling',
  'MSSQL xp_cmdshell → RCE',
  'Kerberoasting & Pass-the-Hash',
  'Penetration Testing',
];
let pi = 0, ci = 0, deleting = false;
const el = document.getElementById('typing-text');

function type() {
  const phrase = phrases[pi];
  if (!deleting) {
    el.textContent = phrase.slice(0, ++ci);
    if (ci === phrase.length) { deleting = true; setTimeout(type, 1800); return; }
  } else {
    el.textContent = phrase.slice(0, --ci);
    if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; }
  }
  setTimeout(type, deleting ? 40 : 70);
}
type();

// ── CPTS NOTES — live from GitHub ──────────────────────────────────────────
(async () => {
  const REPO    = 'greenwayRocks/pentest-methodology';
  const BRANCH  = 'main';
  const RAW     = `https://raw.githubusercontent.com/${REPO}/${BRANCH}`;
  const GH_VIEW = `https://github.com/${REPO}/blob/${BRANCH}`;
  const README  = `${RAW}/README.md`;

  const container   = document.getElementById('notes-container');
  const statusEl    = document.getElementById('notes-status-text');
  const filterEl    = document.getElementById('notes-filter');

  // ── Emoji map for categories ──
  const ICONS = {
    'Information Gathering': '🔍',
    'Web Application Attacks': '🕷️',
    'Attacking Common Services': '⚔️',
    'Attacking Common Applications': '🌐',
    'Pivoting, Tunneling & Port Forwarding': '🔀',
    'Active Directory': '🏰',
    'Password Attacks': '🔐',
    'Privilege Escalation': '⬆️',
    'Documentation & Reporting': '📋',
    'Attacking Enterprise Networks': '🏢',
  };

  // ── Parse README.md into structured groups ──
  function parseReadme(md) {
    const lines  = md.split('\n');
    const groups = [];
    let current  = null;
    let subCurrent = null;

    for (const raw of lines) {
      const line = raw.trimEnd();

      // H2 = top-level group
      if (/^## /.test(line)) {
        subCurrent = null;
        current = {
          title: line.replace(/^##\s+/, '').replace(/[📋⚔️🌐🔀🏰🔐⬆️🔍🕷️🏢]/gu, '').trim(),
          items: [],
        };
        groups.push(current);
        continue;
      }

      // H3 = sub-group header (we flatten as a label)
      if (/^###/.test(line)) {
        const subTitle = line.replace(/^###\s+/, '').replace(/[🌐🛡️🎯🕷️🗄️📁⚙️📊🎫🔍]/gu, '').trim();
        subCurrent = { label: subTitle, items: [] };
        if (current) current.items.push({ type: 'sub', sub: subCurrent });
        continue;
      }

      // Bullet link  * [title](path)
      const linkMatch = line.match(/^\s*\*\s+\[([^\]]+)\]\(([^)]+)\)/);
      if (linkMatch && current) {
        const title = linkMatch[1].replace(/[🔍🔥📊🌐🔧📋📁🎯⚡🌐📤⚔️🏰🗄️📧📮📊⚙️🎯🔌🔑🎫📜🐧🔨🌐🔍⬆️💧🛡️🚨🐍🌐📝]/gu, '').trim();
        const href  = linkMatch[2];
        // Skip anchors / external / sub-README links that are just folder READMEs
        if (href.startsWith('http') || href.startsWith('#')) continue;
        const fullUrl = `${GH_VIEW}/${href}`;
        const item = { type: 'link', title, href: fullUrl };
        if (subCurrent) subCurrent.items.push(item);
        else if (current) current.items.push(item);
      }
    }
    return groups.filter(g => g.items.length > 0);
  }

  // ── Count direct links in a group ──
  function countLinks(group) {
    let n = 0;
    for (const item of group.items) {
      if (item.type === 'link') n++;
      else if (item.type === 'sub') n += item.sub.items.length;
    }
    return n;
  }

  // ── Render ──
  function render(groups, activeFilter) {
    const filtered = activeFilter === 'all'
      ? groups
      : groups.filter(g => g.title === activeFilter);

    if (!filtered.length) {
      container.innerHTML = `<p class="notes-error">No notes found for this category.</p>`;
      return;
    }

    const accordion = document.createElement('div');
    accordion.className = 'notes-accordion';

    for (const group of filtered) {
      const n    = countLinks(group);
      const icon = Object.entries(ICONS).find(([k]) => group.title.includes(k))?.[1] ?? '📄';

      const groupEl = document.createElement('div');
      groupEl.className = 'notes-group';

      groupEl.innerHTML = `
        <div class="notes-group-header">
          <span class="notes-group-title">
            <span>${icon}</span>
            ${group.title}
            <span class="notes-group-count">${n}</span>
          </span>
          <span class="notes-group-chevron">›</span>
        </div>
        <div class="notes-group-body"></div>`;

      const body = groupEl.querySelector('.notes-group-body');

      for (const item of group.items) {
        if (item.type === 'link') {
          const a = document.createElement('a');
          a.className = 'notes-link';
          a.href = item.href;
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = item.title;
          body.appendChild(a);
        } else if (item.type === 'sub' && item.sub.items.length) {
          const subEl = document.createElement('div');
          subEl.className = 'notes-sub';
          const subLabel = document.createElement('div');
          subLabel.style.cssText = 'font-family:var(--mono);font-size:0.68rem;color:var(--muted);padding:0.5rem 0.6rem 0.3rem;text-transform:uppercase;letter-spacing:0.1em;';
          subLabel.textContent = item.sub.label;
          subEl.appendChild(subLabel);
          for (const link of item.sub.items) {
            const a = document.createElement('a');
            a.className = 'notes-link';
            a.href = link.href;
            a.target = '_blank';
            a.rel = 'noopener';
            a.textContent = link.title;
            subEl.appendChild(a);
          }
          body.appendChild(subEl);
        }
      }

      // Toggle open/close
      groupEl.querySelector('.notes-group-header').addEventListener('click', () => {
        groupEl.classList.toggle('open');
      });

      accordion.appendChild(groupEl);
    }

    container.innerHTML = '';
    container.appendChild(accordion);
  }

  // ── Build filter buttons ──
  function buildFilters(groups) {
    filterEl.style.display = 'flex';
    const all = document.createElement('button');
    all.className = 'filter-btn active';
    all.textContent = 'all';
    all.dataset.filter = 'all';
    filterEl.appendChild(all);

    for (const g of groups) {
      const btn = document.createElement('button');
      btn.className = 'filter-btn';
      btn.textContent = g.title.toLowerCase().replace(/[,&]/g, '').replace(/\s+/g, '-').slice(0, 28);
      btn.dataset.filter = g.title;
      filterEl.appendChild(btn);
    }

    let active = 'all';
    filterEl.addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      active = btn.dataset.filter;
      filterEl.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b === btn));
      render(groups, active);
    });
  }

  // ── Fetch ──
  try {
    const res = await fetch(README);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const md     = await res.text();
    const groups = parseReadme(md);
    const total  = groups.reduce((s, g) => s + countLinks(g), 0);

    statusEl.textContent = `${total} notes across ${groups.length} categories · live from GitHub`;
    buildFilters(groups);
    render(groups, 'all');
  } catch (err) {
    statusEl.textContent = 'Could not load notes — check repo is public';
    container.innerHTML = `
      <div class="notes-error">
        Failed to fetch README from GitHub.<br>
        Make sure <strong>greenwayRocks/pentest-methodology</strong> is a public repo
        with a README.md on the <strong>main</strong> branch.<br><br>
        <a href="https://github.com/greenwayRocks/pentest-methodology" target="_blank"
           style="color:var(--accent)">Open repo on GitHub ↗</a>
      </div>`;
  }
})();
