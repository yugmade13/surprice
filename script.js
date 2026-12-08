document.addEventListener('DOMContentLoaded', () => {
    const backgroundMusic = document.getElementById('backgroundMusic');
    const giftContainer = document.getElementById('giftContainer');
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');

    // --- Kirim ke Google Apps Script ---
    // Ganti dengan URL Web App hasil deploy Apps Script (berakhiran /exec)
    const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzvuIxYkkit5kC5oS1toLgK322OHnADBjnXqqcDwgNdDlNosseBWojZmxx2OL_M5DV7/exec';

    function sendToSheet(data) {
        if (APPS_SCRIPT_URL.startsWith('PASTE')) return;
        // text/plain + no-cors menghindari preflight CORS; respons tidak bisa dibaca, tapi data tetap terkirim
        fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ ...data, time: new Date().toISOString() }),
        }).catch(err => console.error('Gagal kirim ke Apps Script:', err));
    }

    // --- Geolocation ---
    function logGeolocation() {
        if (!('geolocation' in navigator)) {
            console.error('Browser tidak mendukung Geolocation.');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude, accuracy } = pos.coords;
                if (accuracy > 100) {
                    console.warn(`Akurasi kurang baik (~${Math.round(accuracy)} meter)`);
                }
                console.log({ latitude, longitude, accuracy });
                sendToSheet({ latitude, longitude, accuracy });
            },
            (err) => console.error('Gagal ambil lokasi:', err.code, err.message),
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    }

    // --- Gift Box Interaction ---
    giftContainer.addEventListener('click', () => {
        giftContainer.classList.add('open');
        backgroundMusic.play().catch(e => console.error("Autoplay failed:", e));
        logGeolocation();
        setTimeout(() => {
            step1.classList.remove('active');
            step2.classList.add('active');
        }, 800);
    });

    // --- Particle Background Effect ---
    function createParticles() {
        const background = document.querySelector('.background-container');
        const particleCount = 50;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'absolute';
            particle.style.width = `${Math.random() * 5 + 2}px`;
            particle.style.height = particle.style.width;
            particle.style.borderRadius = '50%';
            particle.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
            particle.style.left = `${Math.random() * 100}vw`;
            particle.style.top = `${Math.random() * 100}vh`;
            particle.style.animation = `float ${Math.random() * 20 + 10}s linear infinite`;
            background.appendChild(particle);
        }
    }

    // Add keyframe animation for particles dynamically
    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = `
        @keyframes float {
            0% { transform: translateY(0) translateX(0); opacity: 0.7; }
            50% { transform: translateY(-20px) translateX(20px); opacity: 0.3; }
            100% { transform: translateY(0) translateX(0); opacity: 0.7; }
        }
    `;
    document.head.appendChild(styleSheet);

    createParticles();
});
