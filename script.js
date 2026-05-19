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

    // Initial Scroll Observer Setup
    initScrollObserver();

    // Safety fallback
    setTimeout(() => {
        document.querySelectorAll('.reveal:not(.active)').forEach(el => {
            el.classList.add('active');
        });
    }, 2000);
}

function initScrollObserver() {
    // Force show if observer fails or not supported
    if (!('IntersectionObserver' in window)) {
        document.querySelectorAll('.reveal').forEach(el => el.classList.add('active'));
        return;
    }

    const observerOption = {
        threshold: 0.01, // Very sensitive
        rootMargin: '100px' // Trigger way before
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOption);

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
    updateText('section-video', data.sections.video);
    updateText('section-contact', data.sections.contact);
    updateText('float-cta', data.cta.whatsapp);

    // Update Lists
    renderExperience(data.experience_list);
    renderProjects(data.projects_list);
    renderSkills(data.skills_categories);
    renderEducation(data.education_list);
    renderVideos(data.videos_list);

    // Re-init audio titles
    updateAudioTitles(data);

    // Highlight active lang btn
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('bg-emerald-500', btn.innerText.toLowerCase() === lang);
        btn.classList.toggle('bg-dark-700', btn.innerText.toLowerCase() !== lang);
    });

    // Re-observe
    initScrollObserver();
};

function updateText(id, text) {
    const el = document.getElementById(id);
    if (el) el.innerText = text || '';
}

function renderExperience(list) {
    const container = document.getElementById('experience-list');
    if (!container) return;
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
    if (!container) return;
    container.innerHTML = list.map(item => `
        <div class="reveal glass p-6 rounded-xl hover:border-emerald-500/50 transition-colors">
            <h3 class="text-lg font-bold text-emerald-400 mb-2">${item.title}</h3>
            <p class="text-gray-400 text-sm">${item.desc}</p>
        </div>
    `).join('');
}

function renderSkills(cats) {
    const container = document.getElementById('skills-list');
    if (!container) return;
    container.innerHTML = Object.entries(cats).map(([key, val]) => {
        const parts = val.split(':');
        const title = parts[0];
        const skillsContent = parts[1] || '';
        const skillArray = skillsContent.split(/[،,]/).filter(s => s.trim().length > 0);

        return `
            <div class="reveal">
                <h3 class="text-sm font-bold text-violet-400 uppercase tracking-widest mb-4">${title}</h3>
                <div class="flex flex-wrap gap-2">
                    ${skillArray.map(skill => `
                        <span class="px-3 py-1 bg-violet-500/10 border border-violet-500/20 rounded-full text-xs text-violet-300 font-medium">
                            ${skill.trim()}
                        </span>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
}

function renderEducation(list) {
    const container = document.getElementById('education-items');
    if (!container) return;
    container.innerHTML = list.map(item => `
        <div class="reveal glass p-6 rounded-xl text-center">
            <p class="text-gray-300">${item}</p>
        </div>
    `).join('');
}

function renderVideos(list) {
    const container = document.getElementById('video-container');
    if (!container) return;

    container.innerHTML = (list || []).map(video => {
        let embedHtml = '';
        const isVertical = video.aspect === 'vertical';
        const aspectClass = isVertical ? 'aspect-[9/16]' : 'aspect-video';
        const isRestricted = video.restricted === true;

        if (isRestricted) {
            embedHtml = `
                <div class="w-full h-full flex flex-col items-center justify-center bg-dark-900/50 group-hover:bg-dark-800/80 transition-all gap-4">
                    <div class="w-16 h-16 rounded-full bg-violet-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <svg class="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z"/>
                        </svg>
                    </div>
                </div>
            `;
        } else if (video.type === 'youtube') {
            let vidId = '';
            const url = video.url || '';
            if (url.includes('youtu.be/')) {
                vidId = url.split('youtu.be/')[1].split('?')[0];
            } else if (url.includes('v=')) {
                vidId = url.split('v=')[1].split('&')[0];
            } else {
                vidId = url.split('/').pop().split('?')[0];
            }
            embedHtml = `<iframe class="w-full h-full" src="https://www.youtube.com/embed/${vidId}" frameborder="0" allowfullscreen></iframe>`;
        } else if (video.type === 'facebook') {
            embedHtml = `<iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(video.url)}&show_text=0&width=500" class="w-full h-full" style="border:none;overflow:hidden" scrolling="no" frameborder="0" allowfullscreen="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>`;
        }

        return `
            <div class="reveal glass rounded-2xl overflow-hidden hover:border-violet-500/50 transition-all group ${isVertical ? 'md:row-span-2' : ''}">
                <div class="${aspectClass} bg-dark-700 relative overflow-hidden ${isRestricted ? 'cursor-pointer' : ''}" ${isRestricted ? `onclick="window.open('${video.url}', '_blank')"` : ''}>
                    ${embedHtml}
                    ${isRestricted ? '<div class="absolute bottom-2 right-2 px-2 py-1 bg-black/60 text-[10px] text-white rounded">Link ↗</div>' : ''}
                    <div class="absolute inset-0 pointer-events-none border-2 border-transparent group-hover:border-violet-500/20 transition-all"></div>
                </div>
                <div class="p-6">
                    <h3 class="font-bold text-emerald-400 mb-2">${video.title}</h3>
                    <p class="text-sm text-gray-500 mb-4">${video.desc}</p>
                    <a href="${video.url}" target="_blank" class="text-xs text-violet-400 font-bold uppercase tracking-widest hover:text-white transition-colors">
                        View on ${video.type === 'facebook' ? 'Facebook' : 'YouTube'} ↗
                    </a>
                </div>
            </div>
        `;
    }).join('');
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
    if (!container) return;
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
        audio.play().catch(e => console.log('Autoplay blocked'));
        card.classList.add('playing');
        icon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
        activeAudio = audio;
    } else {
        pauseAudio(id);
    }

    audio.ontimeupdate = () => {
        const progress = (audio.currentTime / audio.duration) * 100;
        const progEl = document.getElementById(`progress-${id}`);
        if (progEl) progEl.style.width = `${progress}%`;
        const currEl = document.getElementById(`current-${id}`);
        if (currEl) currEl.innerText = formatTime(audio.currentTime);
        if (!audio.paused) {
            card.querySelectorAll('.wave-bar').forEach(bar => {
                bar.style.height = `${Math.random() * 20 + 4}px`;
            });
        }
    };
    audio.onloadedmetadata = () => {
        const durEl = document.getElementById(`duration-${id}`);
        if (durEl) durEl.innerText = formatTime(audio.duration);
    };
    audio.onended = () => pauseAudio(id);
};

function pauseAudio(id) {
    const audio = document.getElementById(`audio-${id}`);
    const card = document.getElementById(`card-${id}`);
    const icon = document.getElementById(`icon-${id}`);
    if (audio) audio.pause();
    if (card) card.classList.remove('playing');
    if (icon) icon.innerHTML = '<path d="M8 5v14l11-7z"/>';
    if (card) card.querySelectorAll('.wave-bar').forEach(bar => bar.style.height = '4px');
    if (activeAudio === audio) activeAudio = null;
}

window.seek = (e, id) => {
    const audio = document.getElementById(`audio-${id}`);
    if (!audio || !audio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    audio.currentTime = percentage * audio.duration;
};

function formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

init();
window.addEventListener('load', () => document.body.classList.add('loaded'));
