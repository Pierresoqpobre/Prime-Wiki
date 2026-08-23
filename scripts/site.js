const pageLinks = [
    { title: 'Início', icon: '🏠', href: '/index.html' },
    { title: 'Login', icon: '🔐', href: '/paginas/login.html' },
    { title: 'Registrar', icon: '✍️', href: '/paginas/registrar.html' },
    { title: 'Ranking', icon: '🏁', href: '/paginas/ranking.html' },
    { title: 'Administração', icon: '⚙️', href: '/paginas/admin.html' },
    { title: 'Download', icon: '⬇️', href: '/paginas/download.html' }
];

function setPrimeState(key, value) {
    console.log('[PRIME STATE]', key, value);
    localStorage.setItem(key, JSON.stringify(value));
}

function getPrimeState(key, fallback = null) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
    } catch (error) {
        console.error('[PRIME STATE] invalid JSON for', key, error);
        return fallback;
    }
}

setPrimeState('primeActivePage', window.location.pathname);

function buildFooter() {
    const existing = document.querySelector('.site-footer');
    if (existing) return;
    const wrapper = document.querySelector('.page-wrapper') || document.body;
    const footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML = `
        <div class="site-footer-inner">
            <div class="social-links">
                <a class="social-link instagram" href="https://www.instagram.com/protocoloprime_/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4z" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="17.5" cy="6.5" r="0.9" fill="currentColor"/></svg>
                    <span class="social-text">Instagram</span>
                </a>
                <a class="social-link whatsapp" href="https://wa.me/5521976708448" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M21 11.5a9.5 9.5 0 1 0-2.6 6.2L21 21l-3.3-0.9A9.4 9.4 0 0 0 21 11.5z" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M16.2 13.3c-0.2 0.3-1 0.6-1.4 0.6-0.4 0-0.8-0.1-1.6-0.5-0.8-0.4-1.3-0.4-2.1 0-0.8 0.4-1.6 0.5-2.2 0.2-0.6-0.3-1.6-1.1-2.6-2.4-1-1.4-1.2-2-0.9-2.6 0.3-0.6 1-1 1.6-1.2 0.6-0.2 1.3-0.1 2.4 0.5 1.1 0.6 2 0.9 2.6 1.1 0.6 0.2 1 0.2 1.4-0.1s0.8-0.6 1.1-0.8c0.3-0.2 0.6-0.3 0.9-0.2 0.3 0.1 1 0.4 1.2 1.2 0.2 0.8 0 2.1-0.9 3.6-0.9 1.6-1.7 2.2-1.9 2.5z" fill="currentColor"/></svg>
                    <span class="social-text">WhatsApp</span>
                </a>
            </div>
            <div class="site-footer-note">Conteúdo disponível sob licença CC BY-NC-SA. Desenvolvido para a comunidade PRIME.</div>
        </div>
    `;
    wrapper.appendChild(footer);
}

function resolveLink(href) {
    if (window.location.pathname.includes('/paginas/')) {
        if (href === 'index.html') return '../index.html';
        if (href.startsWith('paginas/')) return href.replace('paginas/', '');
        return href;
    }
    return href;
}

function buildSidebar() {
    const sidebarNav = document.getElementById('sidebarNav');
    if (!sidebarNav) return;

    console.log('[SITE] Building sidebar for', window.location.pathname);
    const currentFile = window.location.pathname.split('/').pop();
    sidebarNav.innerHTML = '';

    const user = getLoggedUser();
    pageLinks.forEach(item => {
        // Only show the admin link when the logged user is admin
        if (item.title === 'Administração' && !(user && user.admin === true)) return;

        const link = document.createElement('a');
        link.href = resolveLink(item.href);
        link.innerHTML = `<span>${item.icon}</span><span>${item.title}</span>`;
        if (currentFile === item.href.split('/').pop() || (currentFile === '' && item.href === 'index.html')) {
            link.classList.add('active');
        }
        sidebarNav.appendChild(link);
    });
}

function openSidebar() {
    console.log('[SITE] Sidebar open');
    document.getElementById('sidebar')?.classList.add('open');
    document.getElementById('sidebarOverlay')?.classList.add('visible');
    setPrimeState('primeSidebarOpen', true);
}

function closeSidebar() {
    console.log('[SITE] Sidebar close');
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebarOverlay')?.classList.remove('visible');
    setPrimeState('primeSidebarOpen', false);
}

function applyTheme(theme) {
    const isLight = theme === 'light';
    console.log('[SITE] Applying theme', theme);
    document.body.classList.toggle('theme-light', isLight);
    setPrimeState('primeTheme', theme);

    const icon = document.getElementById('themeIcon');
    const text = document.getElementById('themeText');
    if (icon) {
        const basePath = window.location.pathname.includes('/paginas/') ? '../' : '';
        icon.src = basePath + 'imagens/background/' + (isLight ? 'sol.png' : 'lua.png');
    }
    if (text) {
        text.textContent = isLight ? 'Claro' : 'Escuro';
    }
}

function getLoggedUser() {
    try {
        return JSON.parse(localStorage.getItem('primeUser') || 'null');
    } catch {
        return null;
    }
}

function clearLoggedUser() {
    localStorage.removeItem('primeUser');
}

function renderUserStatus() {
    const user = getLoggedUser();
    console.log('[SITE] renderUserStatus user=', user);
    const header = document.querySelector('.main-header');
    const sidebar = document.querySelector('.sidebar');
    if (!header) return;

    const existingHeader = document.getElementById('userStatusHeader');
    existingHeader?.remove();

    const statusDiv = document.createElement('div');
    statusDiv.id = 'userStatusHeader';
    statusDiv.className = 'user-status';
    if (user) {
        statusDiv.textContent = `Bem Vindo, ${user.nome}!`;
        setPrimeState('primeProfileVisible', true);
        setPrimeState('primeUser', user);
    } else {
        statusDiv.textContent = 'Faça o login por favor';
        setPrimeState('primeProfileVisible', false);
    }
    header.appendChild(statusDiv);

    if (sidebar) {
        const existingSidebar = document.getElementById('userStatusSidebar');
        existingSidebar?.remove();
        const sidebarStatus = document.createElement('div');
        sidebarStatus.id = 'userStatusSidebar';
        sidebarStatus.className = 'sidebar-user-status';
        sidebarStatus.textContent = user ? `Bem Vindo, ${user.nome}!` : 'Faça o login por favor';
        
        const sidebarNav = sidebar.querySelector('.sidebar-nav');
        if (sidebarNav) {
            sidebarNav.insertAdjacentElement('beforebegin', sidebarStatus);
        }
    }
}

function renderProfileButton() {
    const user = getLoggedUser();
    console.log('[SITE] renderProfileButton user=', user);
    const header = document.querySelector('.main-header');
    if (!header) return;

    const existingButton = document.getElementById('profileButton');
    const existingMenu = document.getElementById('profileMenu');
    existingButton?.remove();
    existingMenu?.remove();

    if (!user) {
        setPrimeState('primeProfileVisible', false);
        return;
    }

    setPrimeState('primeProfileVisible', true);
    setPrimeState('primeUser', user);

    const button = document.createElement('button');
    button.id = 'profileButton';
    button.className = 'profile-button';
    button.type = 'button';
    button.innerHTML = `<span>${user.nome}</span><span class="profile-arrow">▾</span>`;

    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.insertAdjacentElement('afterend', button);
    } else {
        header.appendChild(button);
    }

    const menu = document.createElement('div');
    menu.id = 'profileMenu';
    menu.className = 'profile-menu';
    menu.innerHTML = `
        <div class="profile-card">
            <strong>${user.nome}</strong>
            <span>${user.email}</span>
        </div>
        <button type="button" id="logoutButton" class="profile-logout">Sair</button>
    `;
    header.appendChild(menu);

    button.addEventListener('click', event => {
        event.stopPropagation();
        menu.classList.toggle('visible');
    });

    menu.querySelector('#logoutButton')?.addEventListener('click', () => {
        clearLoggedUser();
        menu.classList.remove('visible');
        button.remove();
        menu.remove();
        window.location.reload();
    });

    document.addEventListener('click', event => {
        if (!header.contains(event.target)) {
            menu.classList.remove('visible');
        }
    });
}

function toggleTheme() {
    const current = localStorage.getItem('primeTheme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
}

window.addEventListener('DOMContentLoaded', () => {
    buildSidebar();

    document.getElementById('sidebarToggle')?.addEventListener('click', openSidebar);
    document.getElementById('sidebarClose')?.addEventListener('click', closeSidebar);
    document.getElementById('sidebarOverlay')?.addEventListener('click', closeSidebar);
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.style.display = 'none';
        themeToggle.removeEventListener('click', toggleTheme);
    }

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeSidebar();
    });

    const storedTheme = getPrimeState('primeTheme', 'dark');
    applyTheme(storedTheme);
    renderUserStatus();
    renderProfileButton();
    buildFooter();
    console.log('[SITE] Page initialized, state=', {
        page: window.location.pathname,
        theme: storedTheme,
        sidebarOpen: getPrimeState('primeSidebarOpen', false),
        loggedUser: getPrimeState('primeUser', null)
    });

    // Initialize scroll reveal for page elements
    setupScrollReveal();
});

function setupScrollReveal() {
    try {
        const selectors = [
            '.hero-panel', '.hero-copy',
            '.section-block', '.content-cell', '.community-card',
            '.auth-panel', '.rank-panel', '.about-panel', '.enemy-modal',
            '.story-modal', '.enemy-modal-content', '.panel-title-group'
        ];
        const elements = Array.from(document.querySelectorAll(selectors.join(',')));
        if (!elements.length) return;

        // Mark elements to be observed
        elements.forEach((el, i) => {
            if (!el.classList.contains('reveal-on-scroll')) el.classList.add('reveal-on-scroll');
            // optional stagger per element
            el.style.setProperty('--reveal-delay', `${Math.min(200, i * 35)}ms`);
        });

        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    // once revealed, unobserve to save work
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });

        elements.forEach(el => io.observe(el));
    } catch (e) {
        console.warn('Scroll reveal init failed', e);
    }
}
