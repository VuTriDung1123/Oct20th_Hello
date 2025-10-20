// === CÀI ĐẶT CHUNG ===
const audio = document.getElementById('audio-player');
const startOverlay = document.getElementById('start-overlay');
const startButton = document.getElementById('start-button');
const replayButton = document.getElementById('replay-button');

// DOM Nền
const bgScene1 = document.getElementById('bg-scene-1');
const bgScene2 = document.getElementById('bg-scene-2');

// DOM Cảnh 1 (Gốc)
const topBlock = document.getElementById('top-block');
const subtitleLine = document.getElementById('subtitle-line');
const scene1Decorations = document.getElementById('scene1-decorations'); // (MỚI)

// DOM Cảnh 2 (Lời chúc mới)
const scene2Container = document.getElementById('scene-2-container');
const scene2Letter = document.querySelector('.scene-2-letter');
const letterSignature = document.getElementById('letter-signature');
const heartsContainer = document.getElementById('hearts-container');

// Biến lưu trữ IDs để reset
let timeoutIds = [];
let intervalIds = [];

// === CÀI ĐẶT NỘI DUNG & THỜI GIAN ===
// (Giữ nguyên các mảng sự kiện: topBlockEvents, bottomBlockEvents, letterContent, letterEvents)
const topBlockEvents = [
    { timestamp: 1000, type: 'add', line: "CHÚC NHỮNG NGƯỜI PHỤ NỮ TUYỆT VỜI" },
    { timestamp: 2000, type: 'add', line: "ĐANG XEM CLIP NÀY" },
    { timestamp: 3500, type: 'add', line: "SẼ LUÔN TOẢ SÁNG" },
    { timestamp: 5000, type: 'add', line: "NHƯ..." },
    { timestamp: 6800, type: 'add', line: "NHƯ..." },
    { timestamp: 8000, type: 'clear' }
];
const bottomBlockEvents = [
    { timestamp: 1000, line: "Và sống hết mình, dẫu trái tim còn đầy bỡ ngỡ" },
    { timestamp: 5000, line: "Thênh thang bước đi giữa trời rực rỡ" },
    { timestamp: 9000, line: "Như một vì tinh tú, em lấp lánh trên bầu trời rộng lớn" },
    { timestamp: 13000, line: "Em chưa bao giờ quên đi mất rằng mình là ai" },
    { timestamp: 17000, line: "Vô tư và kiêu hãnh, em biết hiện tại này mình đang sống" },
    { timestamp: 21000, line: "Họa một bức tranh cuộc đời em mong" },
    { timestamp: 25000, line: "" },

];
const letterContent = [
    "Nhân ngày Phụ nữ Việt Nam 20/10, xin gửi những lời chúc tốt đẹp nhất đến tất cả những người phụ nữ tuyệt vời!",
    "Chúc các chị em phụ nữ luôn xinh đẹp, mạnh mẽ, hạnh phúc và thành công trong mọi lĩnh vực của cuộc sống.",
    "Tự tin, rạng rỡ và được yêu thương mỗi ngày — không chỉ hôm nay mà suốt cả năm.",
    "Mong rằng nụ cười sẽ luôn nở trên môi, hạnh phúc luôn tràn đầy trong tim và mọi ước mơ đều trở thành hiện thực."
];
const letterEvents = [
    { timestamp: 10500, paragraphIndex: 0 },
    { timestamp: 13000, paragraphIndex: 1 }, 
    { timestamp: 16000, paragraphIndex: 2 }, 
    { timestamp: 19500, paragraphIndex: 3 }, 
    { timestamp: 22000, type: 'show_signature' }
];

// Mốc thời gian (miliseconds)
const TIME_START_SCENE_1 = 500;
const TIME_START_TRANSITION = 8500; // Bắt đầu chuyển từ Cảnh 1 -> 2
const TIME_SHOW_SCENE_2 = 9500;    // Hiện Cảnh 2 (bắt đầu fade-in giấy)

// === HÀM CHÍNH: BẮT ĐẦU / CHẠY LẠI ===

function startAnimation() {
    resetState();
    audio.play().catch(e => console.log("Trình duyệt chặn tự động phát âm thanh."));
    
    // CẢNH 1
    timeoutIds.push(setTimeout(() => {
        bgScene1.classList.add('active');
        scene1Decorations.classList.add('active'); // (MỚI) Hiện hình trang trí
    }, TIME_START_SCENE_1));
    
    topBlockEvents.forEach(event => {
        const id = setTimeout(() => {
            if (event.type === 'add') addTopLine(event.line);
            else if (event.type === 'clear') clearTopBlock();
        }, event.timestamp);
        timeoutIds.push(id);
    });

    bottomBlockEvents.forEach(event => {
        const id = setTimeout(() => setSubtitle(event.line), event.timestamp);
        timeoutIds.push(id);
    });
    
    // CHUYỂN TIẾP (Cảnh 1 -> 2)
    timeoutIds.push(setTimeout(startScene2Transition, TIME_START_TRANSITION));
    timeoutIds.push(setTimeout(showScene2Greeting, TIME_SHOW_SCENE_2));

    // CẢNH 2 (Gõ chữ)
    letterEvents.forEach(event => {
        const id = setTimeout(() => {
            if (event.type === 'show_signature') letterSignature.classList.remove('hidden');
            else typeLetterParagraph(event.paragraphIndex);
        }, event.timestamp);
        timeoutIds.push(id);
    });
}

// === HÀM DỌN DẸP (RESET) ===
function resetState() {
    timeoutIds.forEach(id => clearTimeout(id));
    timeoutIds = [];
    intervalIds.forEach(id => clearInterval(id));
    intervalIds = [];

    audio.pause();
    audio.currentTime = 0;

    bgScene1.classList.remove('active');
    bgScene2.classList.remove('active');
    
    topBlock.innerHTML = '';
    topBlock.classList.remove('hidden'); 
    subtitleLine.innerText = '';
    subtitleLine.style.opacity = 0;
    scene1Decorations.classList.remove('active'); // (MỚI) Ẩn hình trang trí
    
    heartsContainer.innerHTML = '';
    scene2Container.classList.add('hidden');
    
    scene2Letter.innerHTML = ''; 
    scene2Letter.appendChild(letterSignature);
    letterSignature.classList.add('hidden');
    
    replayButton.classList.add('hidden');
}

// === CÁC HÀM HỖ TRỢ CHUYỂN CẢNH ===

function startScene2Transition() {
    bgScene1.classList.remove('active');
    bgScene2.classList.add('active');
    topBlock.classList.add('hidden'); 
    scene1Decorations.classList.remove('active'); // (MỚI) Ẩn hình trang trí
}
function showScene2Greeting() {
    scene2Container.classList.remove('hidden');
    startHeartEffect();
}

// === CÁC HÀM HỖ TRỢ KHÁC ===
// (Giữ nguyên các hàm addTopLine, clearTopBlock, setSubtitle, createHeart, startHeartEffect, typeLetterParagraph)
function addTopLine(text) {
    const p = document.createElement('p');
    p.className = 'top-line';
    p.innerText = text;
    topBlock.appendChild(p);
}
function clearTopBlock() {
    topBlock.innerHTML = '';
}
function setSubtitle(text) {
    subtitleLine.style.opacity = 0;
    setTimeout(() => {
        subtitleLine.innerText = text;
        subtitleLine.style.opacity = 1;
    }, 250);
}
function createHeart() {
    const heart = document.createElement('div');
    heart.classList.add('heart');
    heart.style.left = Math.random() * 100 + 'vw';
    const duration = Math.random() * 5 + 7;
    heart.style.animationDuration = duration + 's';
    const drift = Math.random() * 100 - 50;
    heart.style.setProperty('--drift', drift + 'px');
    heart.innerText = '💖';
    heartsContainer.appendChild(heart);
    setTimeout(() => { heart.remove(); }, duration * 1000);
}
function startHeartEffect() {
    const heartIntervalId = setInterval(createHeart, 400);
    intervalIds.push(heartIntervalId);
}
function typeLetterParagraph(paragraphIndex) {
    const text = letterContent[paragraphIndex];
    const p = document.createElement('p');
    scene2Letter.insertBefore(p, letterSignature); 
    let charIndex = 0;
    function typeChar() {
        if (charIndex < text.length) {
            p.textContent = text.substring(0, charIndex + 1);
            charIndex++;
            const typeId = setTimeout(typeChar, 40); 
            timeoutIds.push(typeId);
        }
    }
    typeChar();
}

// === GẮN SỰ KIỆN CLICK ===
audio.addEventListener('ended', () => {
    replayButton.classList.remove('hidden');
});
startButton.addEventListener('click', () => {
    startOverlay.style.opacity = 0;
    setTimeout(() => { startOverlay.style.display = 'none'; }, 500);
    startAnimation();
});
replayButton.addEventListener('click', startAnimation);