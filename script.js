// translations is loaded from data.js

let currentLang = 'ar';

// Initialize Language
function init() {
    // Detect language or default to AR
    const urlParams = new URLSearchParams(window.location.search);
    const lang = urlParams.get('lang') || 'ar';
    changeLang(lang);

    // Initialize Audio Players FIRST
    initAudioPlayers();

    // Setup Scroll Animations AFTER content is injected
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

window.changeLang = (lang) => {
    currentLang = lang;
    const data = translations[lang];

    // Set Direction
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);

    // Update Text Content
    updateText('hero-name', data.name);
    updateText('hero-title', data.title);
    updateText('cta-contact', lang === 'ar' ? 'تواصل معنا' : (lang === 'fr' ? 'Contact' : 'Contact Me'));
    updateText('cta-behance', data.cta.behance);
    updateText('section-profile', data.profile_title);
    updateText('profile-text', data.profile_text);
    updateText('section-voiceover', data.sections.voiceover);
    updateText('section-portfolio', data.sections.portfolio);
    updateText('section-experience', data.sections.experience);
    updateText('section-projects', data.sections.projects);
    updateText('section-skills', data.sections.skills);
    updateText('section-education', data.sections.education);
    updateText('section-contact', data.sections.contact);
    updateText('float-cta', data.cta.whatsapp);

    // Update Lists
    renderExperience(data.experience_list);
    renderProjects(data.projects_list);
    renderSkills(data.skills_categories);
    renderEducation(data.education_list);

    // Re-init audio titles if already rendered
    updateAudioTitles(data);

    // Highlight active lang btn
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('bg-emerald-500', btn.innerText.toLowerCase() === lang);
        btn.classList.toggle('bg-dark-700', btn.innerText.toLowerCase() !== lang);
    });
};

function updateText(id, text) {
    const el = document.getElementById(id);
    if (el) el.innerText = text;
}

function renderExperience(list) {
    const container = document.getElementById('experience-list');
    container.innerHTML = list.map(item => `
        <div class="reveal relative">
            <div class="absolute -left-[41px] rtl:-right-[41px] top-1 w-4 h-4 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
            <h3 class="text-xl font-bold text-emerald-400">${item.role}</h3>
            <p class="text-sm text-gray-500 mb-2">${item.company} | ${item.period}</p>
            <ul class="list-disc list-inside space-y-2 text-gray-400">
                ${item.bullets.map(b => `<li>${b}</li>`).join('')}
            </ul>
        </div>
    `).join('');
}

function renderProjects(list) {
    const container = document.getElementById('projects-list');
    container.innerHTML = list.map(item => `
        <div class="reveal glass p-6 rounded-xl hover:border-emerald-500/50 transition-colors">
            <h3 class="text-lg font-bold text-emerald-400 mb-2">${item.title}</h3>
            <p class="text-gray-400 text-sm">${item.desc}</p>
        </div>
    `).join('');
}

function renderSkills(cats) {
    const container = document.getElementById('skills-list');
    container.innerHTML = Object.entries(cats).map(([key, val]) => `
        <div class="reveal">
            <h3 class="text-sm font-bold text-violet-400 uppercase tracking-widest mb-4">${val.split(':')[0]}</h3>
            <div class="flex flex-wrap gap-2">
                ${val.split(':')[1].split('،').concat(val.split(':')[1].split(',')).filter(s => s.trim().length > 0 && !s.includes(':')).map(skill => `
                    <span class="px-3 py-1 bg-violet-500/10 border border-violet-500/20 rounded-full text-xs text-violet-300 font-medium">
                        ${skill.trim()}
                    </span>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function renderEducation(list) {
    const container = document.getElementById('education-items');
    container.innerHTML = list.map(item => `
        <div class="reveal glass p-6 rounded-xl text-center">
            <p class="text-gray-300">${item}</p>
        </div>
    `).join('');
}

// Audio Player System
const tracks = [
    { id: 'vo_1', file: 'audio1.mp3' },
    { id: 'vo_2', file: 'audio2.mp3' },
    { id: 'vo_3', file: 'audio3.mp3' },
    { id: 'vo_4', file: 'audio4.mp3' }
];

function initAudioPlayers() {
    const container = document.getElementById('audio-container');
    container.innerHTML = tracks.map(track => {
        const id = track.id;
        return `
            <div id="card-${id}" class="reveal audio-card glass p-6 rounded-2xl flex flex-col gap-4 border border-gray-800">
                <div class="flex justify-between items-start">
                    <div>
                        <span id="cat-${id}" class="text-[10px] uppercase tracking-widest text-emerald-400 font-bold px-2 py-0.5 bg-emerald-500/10 rounded"></span>
                        <h3 id="title-${id}" class="text-lg font-bold mt-2 text-white"></h3>
                    </div>
                    <button onclick="toggleAudio('${id}')" class="w-12 h-12 rounded-full bg-violet-500 flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform">
                        <svg id="icon-${id}" class="w-6 h-6 fill-current" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z"/>
                        </svg>
                    </button>
                </div>
                
                <div class="flex items-center gap-4">
                    <span id="current-${id}" class="text-[10px] text-gray-500 font-mono w-8">00:00</span>
                    <div class="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden relative cursor-pointer" onclick="seek(event, '${id}')">
                        <div id="progress-${id}" class="absolute top-0 left-0 h-full bg-violet-400 w-0 transition-all duration-100"></div>
                    </div>
                    <span id="duration-${id}" class="text-[10px] text-gray-500 font-mono w-8">00:00</span>
                </div>

                <div class="flex items-center gap-1 h-6">
                    ${Array(20).fill(0).map(() => `<div class="wave-bar"></div>`).join('')}
                </div>
                
                <audio id="audio-${id}" src="${track.file}" preload="metadata"></audio>
            </div>
        `;
    }).join('');

    // Inject initial titles
    updateAudioTitles(translations[currentLang]);
}

function updateAudioTitles(data) {
    tracks.forEach(track => {
        const titleEl = document.getElementById(`title-${track.id}`);
        const catEl = document.getElementById(`cat-${track.id}`);
        if (titleEl) titleEl.innerText = data.audio_titles[track.id];
        if (catEl) catEl.innerText = data.audio_categories[track.id];
    });
}

let activeAudio = null;

window.toggleAudio = (id) => {
    const audio = document.getElementById(`audio-${id}`);
    const card = document.getElementById(`card-${id}`);
    const icon = document.getElementById(`icon-${id}`);

    if (activeAudio && activeAudio !== audio) {
        pauseAudio(activeAudio.id.split('-')[1]);
    }

    if (audio.paused) {
        audio.play();
        card.classList.add('playing');
        icon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
        activeAudio = audio;
    } else {
        pauseAudio(id);
    }

    audio.ontimeupdate = () => {
        const progress = (audio.currentTime / audio.duration) * 100;
        document.getElementById(`progress-${id}`).style.width = `${progress}%`;
        document.getElementById(`current-${id}`).innerText = formatTime(audio.currentTime);

        // Randomize wave bars
        if (!audio.paused) {
            card.querySelectorAll('.wave-bar').forEach(bar => {
                bar.style.height = `${Math.random() * 20 + 4}px`;
            });
        }
    };

    audio.onloadedmetadata = () => {
        document.getElementById(`duration-${id}`).innerText = formatTime(audio.duration);
    };

    audio.onended = () => {
        pauseAudio(id);
    };
};

function pauseAudio(id) {
    const audio = document.getElementById(`audio-${id}`);
    const card = document.getElementById(`card-${id}`);
    const icon = document.getElementById(`icon-${id}`);
    audio.pause();
    card.classList.remove('playing');
    icon.innerHTML = '<path d="M8 5v14l11-7z"/>';
    card.querySelectorAll('.wave-bar').forEach(bar => bar.style.height = '4px');
    if (activeAudio === audio) activeAudio = null;
}

window.seek = (e, id) => {
    const audio = document.getElementById(`audio-${id}`);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    audio.currentTime = percentage * audio.duration;
};

function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

// Start
init();
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});
