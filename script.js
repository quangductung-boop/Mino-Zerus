// --- STATE & UTILS ---
const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const CREDENTIALS = { user: 'mino', pass: 'minodemov2' };
let currentScreen = 'splash-screen';
let isOptimized = false;

// --- DOM ELEMENTS ---
const splashScreen = $('#splash-screen');
const loginScreen = $('#login-screen');
const dashboardScreen = $('#dashboard-screen');

// --- PARTICLE SYSTEM (HOA RƠI) ---
const canvas = $('#particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let maxParticles = 30; // Default count
let animationId;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * -canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedY = Math.random() * 1.5 + 0.5;
        this.angle = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.05;
        this.opacity = Math.random() * 0.5 + 0.2;
        this.color = `rgba(255, ${Math.floor(Math.random()*100 + 150)}, 255, ${this.opacity})`;
    }
    update(speedMultiplier = 1) {
        this.y += this.speedY * speedMultiplier;
        this.angle += this.spin;
        this.x += Math.sin(this.angle) * 0.5;
        if (this.y > canvas.height) {
            this.y = -10;
            this.x = Math.random() * canvas.width;
        }
    }
    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < 50; i++) particles.push(new Particle()); // Init pool
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Adjust speed based on performance mode
    let speedMult = document.body.classList.contains('perf-mode') ? 0.5 : 1;
    
    // Draw only up to maxParticles
    for (let i = 0; i < maxParticles; i++) {
        if(particles[i]) {
            particles[i].update(speedMult);
            particles[i].draw();
        }
    }
    animationId = requestAnimationFrame(animateParticles);
}
initParticles();
animateParticles();


// --- SCREEN MANAGEMENT ---
function switchScreen(targetId) {
    $$('.screen').forEach(el => el.classList.remove('active'));
    $(`#${targetId}`).classList.add('active');
    currentScreen = targetId;
}


// --- LOGIN LOGIC ---
const btnLogin = $('#btn-login');
const userInput = $('#username');
const passInput = $('#password');
const errorMsg = $('#login-error');
const togglePwd = $('#toggle-pwd');

togglePwd.addEventListener('click', () => {
    if (passInput.type === 'password') {
        passInput.type = 'text';
        togglePwd.textContent = '🙈';
    } else {
        passInput.type = 'password';
        togglePwd.textContent = '👁';
    }
});

btnLogin.addEventListener('click', handleLogin);
passInput.addEventListener('keypress', (e) => e.key === 'Enter' && handleLogin());

function handleLogin() {
    const u = userInput.value.trim();
    const p = passInput.value.trim();
    
    if (u === CREDENTIALS.user && p === CREDENTIALS.pass) {
        // Success
        btnLogin.innerHTML = '<div class="splash-spinner" style="width:20px;height:20px;margin:0;border-width:2px;"></div>';
        errorMsg.style.display = 'none';
        setTimeout(() => {
            localStorage.setItem('mino_logged_in', 'true');
            switchScreen('dashboard-screen');
            btnLogin.textContent = 'LOGIN';
            userInput.value = ''; passInput.value = '';
        }, 800);
    } else {
        // Fail
        errorMsg.style.display = 'block';
        $('.login-form').classList.add('shake', 'input-error');
        setTimeout(() => $('.login-form').classList.remove('shake', 'input-error'), 400);
    }
}

$('#btn-logout').addEventListener('click', () => {
    localStorage.removeItem('mino_logged_in');
    switchScreen('login-screen');
});


// --- PERFORMANCE TOGGLES (REAL EFFECTS) ---
const toggles = {
    nhetam: $('#toggle-nhetam'),
    hz120: $('#toggle-120hz'),
    lammuot: $('#toggle-lammuot'),
    perfmode: $('#toggle-perfmode')
};

function updatePerformanceState() {
    let newMax = 30; // Default
    
    // Nhẹ tâm
    if (toggles.nhetam.checked) {
        document.body.classList.add('nhe-tam');
        newMax = Math.min(newMax, 15);
    } else document.body.classList.remove('nhe-tam');

    // 120Hz Buff
    if (toggles.hz120.checked) document.body.classList.add('buff-120hz');
    else document.body.classList.remove('buff-120hz');

    // Làm mượt
    if (toggles.lammuot.checked) {
        document.body.classList.add('lam-muot');
        newMax = Math.min(newMax, 10);
    } else document.body.classList.remove('lam-muot');

    // Performance Mode (Overrides all)
    if (toggles.perfmode.checked) {
        document.body.classList.add('perf-mode');
        newMax = 0; // Turn off particles completely for max perf
        // Auto check others
        ['nhetam', 'hz120', 'lammuot'].forEach(k => { toggles[k].checked = true; toggles[k].disabled = true; });
    } else {
        document.body.classList.remove('perf-mode');
        ['nhetam', 'hz120', 'lammuot'].forEach(k => toggles[k].disabled = false);
    }
    
    // Apply Optimization State if active
    if (isOptimized && !toggles.perfmode.checked) {
        newMax = Math.min(newMax, 8);
        document.body.classList.add('lam-muot', 'nhe-tam');
    }

    maxParticles = newMax;
    
    // Save state
    const state = {};
    Object.keys(toggles).forEach(k => state[k] = toggles[k].checked);
    state.optimized = isOptimized;
    localStorage.setItem('mino_toggles', JSON.stringify(state));
}

Object.values(toggles).forEach(t => t.addEventListener('change', updatePerformanceState));


// --- TỐI ƯU MÁY PROGRESS PANEL ---
const btnOptimize = $('#btn-optimize');
const modal = $('#optimize-modal');

btnOptimize.addEventListener('click', async () => {
    if (isOptimized) return;
    
    modal.classList.add('active');
    const fill = $('.progress-fill');
    const steps = [$('#step-1'), $('#step-2'), $('#step-3'), $('#step-4')];
    
    const wait = (ms) => new Promise(res => setTimeout(res, ms));
    
    fill.style.width = '0%';
    
    for(let i=0; i<steps.length; i++) {
        steps[i].classList.add('step-active');
        fill.style.width = `${(i+1)*25}%`;
        await wait(800);
        steps[i].classList.remove('step-active');
        steps[i].classList.add('step-done');
        steps[i].textContent += ' ✓';
    }
    
    $('#optimize-done').style.display = 'block';
    
    await wait(1000);
    modal.classList.remove('active');
    isOptimized = true;
    
    // Update UI Button
    btnOptimize.textContent = 'Đã Tối Ưu';
    btnOptimize.classList.add('btn-optimized');
    
    updatePerformanceState();
});


// --- INITIALIZATION ---
window.addEventListener('DOMContentLoaded', () => {
    // Check PWA / Standalone mode styling
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
        // App is running as PWA
    }

    // Load saved states
    const savedToggles = JSON.parse(localStorage.getItem('mino_toggles') || '{}');
    Object.keys(toggles).forEach(k => { if(savedToggles[k]) toggles[k].checked = true; });
    if(savedToggles.optimized) {
        isOptimized = true;
        btnOptimize.textContent = 'Đã Tối Ưu';
        btnOptimize.classList.add('btn-optimized');
    }
    updatePerformanceState();

    // App Startup Flow
    setTimeout(() => {
        if (localStorage.getItem('mino_logged_in') === 'true') {
            switchScreen('dashboard-screen');
        } else {
            switchScreen('login-screen');
        }
    }, 2000);

    // Register Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(console.error);
    }
});