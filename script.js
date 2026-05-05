const clickSound = new Audio('click.mp3');
const bgMusic = new Audio('background.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.5;

let musicPlaying = true;
let score = 0;
let viewedCards = new Set();
let detailClicks = 0;
let currentQuestion = 0;
let currentDeck = [];
let wheelCanvas, ctx;

const prizes = [
    { text: "Раціон", color: "#FAD02E" },
    { text: "Гігієна", color: "#F79F1F" },
    { text: "Здоров'я", color: "#D980FA" },
    { text: "Прогулянки", color: "#EA2027" },
    { text: "Ігри", color: "#1B9CFC" }
];

const rouletteAdvice = {
    "Раціон": ["Не забувайте регулярно мити миски для води та їжі.", "Сухий корм краще зберігати у герметичному контейнері.", "Перехід на новий корм має тривати 7-10 днів."],
    "Гігієна": ["Вичісуйте довгошерстих тварин мінімум двічі на тиждень.", "Не використовуйте людські шампуні для купання тварин.", "Регулярно підстригайте кігті спеціальними ножицями."],
    "Здоров'я": ["Щорічний огляд у ветеринара — запорука довголіття.", "Вакцинація обов'язкова навіть для тварин, які не виходять на вулицю.", "Слідкуйте за вагою: ожиріння викликає проблеми з серцем."],
    "Прогулянки": ["У спеку уникайте прогулянок по розпеченому асфальту.", "Кліщі активні не лише влітку, а й ранньою весною.", "Завжди беріть з собою воду на довгі прогулянки."],
    "Ігри": ["Інтерактивні іграшки допомагають розвивати інтелект.", "Ховайте ласощі, щоб стимулювати пошукові інстинкти.", "Не дозволяйте гратися з дрібними предметами, які можна проковтнути."]
};

const questions = [
    { q: 'Чи можна годувати собак шоколадом?', options: ['Так, трішки можна', 'Ні, це отрута', 'Тільки білим'], correct: 1 },
    { q: 'Скільки разів на день потрібно вигулювати дорослу собаку?', options: ['1 раз', 'Мінімум 2 рази', 'Тільки по вихідних'], correct: 1 },
    { q: 'Який колір не розрізняють собаки?', options: ['Червоний і зелений', 'Синій і жовтий', 'Чорний і білий'], correct: 0 },
    { q: 'Чим найкраще годувати вуличних птахів взимку?', options: ['Смаженим насінням', 'Свіжим хлібом', 'Несмаженим насінням та горіхами'], correct: 2 },
    { q: 'Чи можна купати котів щодня?', options: ['Так, якщо вони брудні', 'Ні, це шкодить їхній шкірі', 'Тільки влітку'], correct: 1 },
    { q: 'Яка нормальна температура тіла у кота?', options: ['36.6 °C', '38.0 - 39.2 °C', '40.0 - 41.0 °C'], correct: 1 },
    { q: 'Чи потрібно чистити зуби собакам?', options: ['Ні, вони очищаються кормом', 'Так, спеціальною пастою', 'Так, людською пастою'], correct: 1 },
    { q: 'Скільки годин на добу в середньому сплять коти?', options: ['8-10 годин', '12-16 годин', '4-6 годин'], correct: 1 },
    { q: 'Що обов\'язково має бути в клітці у гризуна?', options: ['Мінеральний камінь', 'М\'яка іграшка', 'Дзеркало'], correct: 0 },
    { q: 'Чи можна давати дорослим котам коров\'яче молоко?', options: ['Так, вони його люблять', 'Ні, більшість не засвоює лактозу', 'Так, але тільки кип\'ячене'], correct: 1 }
];

const animalDatabase = [
    { name: 'Золотистий ретривер', type: 'Собака', desc: 'Дружелюбна порода, ідеальна для сімей.' },
    { name: 'Лабрадор', type: 'Собака', desc: 'Енергійна та дуже розумна собака-компаньйон.' },
    { name: 'Німецька вівчарка', type: 'Собака', desc: 'Відданий захисник і службовий пес.' },
    { name: 'Хаскі', type: 'Собака', desc: 'Активна їздова собака, яка потребує багато бігу.' },
    { name: 'Коргі', type: 'Собака', desc: 'Невелика пастуша собака з великим серцем.' },
    { name: 'Мопс', type: 'Собака', desc: 'Спокійна кімнатна собачка, не любить спеку.' },
    { name: 'Мейн-кун', type: 'Кіт', desc: 'Одна з найбільших та найдобріших порід котів.' },
    { name: 'Британська короткошерста', type: 'Кіт', desc: 'Спокійна кішка з "плюшевою" шерстю.' },
    { name: 'Сфінкс', type: 'Кіт', desc: 'Екзотична порода без шерсті, любить тепло.' },
    { name: 'Бенгальська', type: 'Кіт', desc: 'Дуже активна кішка з леопардовим забарвленням.' },
    { name: 'Сіамська', type: 'Кіт', desc: 'Говірка та дуже прив\'язлива до господаря порода.' },
    { name: 'Хвилястий папуга', type: 'Птах', desc: 'Маленький, розумний птах, легко вчиться говорити.' },
    { name: 'Корела', type: 'Птах', desc: 'Птах із чубчиком, любить свистіти мелодії.' },
    { name: 'Канарейка', type: 'Птах', desc: 'Відома своїм неймовірним співом.' },
    { name: 'Морська свинка', type: 'Гризун', desc: 'Товариська тваринка, якій потрібен вітамін С.' },
    { name: 'Сирійський хом\'як', type: 'Гризун', desc: 'Живе поодинці, активний переважно вночі.' },
    { name: 'Шиншила', type: 'Гризун', desc: 'Має найм\'якшу шерсть, купається у спеціальному піску.' },
    { name: 'Декоративний щур', type: 'Гризун', desc: 'Дуже розумна та соціальна тваринка.' },
    { name: 'Акваріумні Гуппі', type: 'Інше', desc: 'Яскраві рибки, які дуже легко розмножуються.' },
    { name: 'Золота рибка', type: 'Інше', desc: 'Потребує великого акваріума та потужного фільтра.' },
    { name: 'Червоновуха черепаха', type: 'Інше', desc: 'Водяна черепаха, потребує акватераріуму з лампою.' },
    { name: 'Еублефар', type: 'Інше', desc: 'Усміхнений гекон, популярна перша рептилія.' }
];

const tipsDatabase = [
    "Вода: Змінюйте воду в мисці щодня.",
    "Отрута для котів: Лілії є смертельно небезпечними для котів.",
    "Вага: Перевіряйте ребра тварини, вони мають прощупуватись.",
    "Вакцинація: Робиться щорічно протягом усього життя.",
    "Спека: Ніколи не залишайте тварину в закритій машині.",
    "Птахи: Тефлоновий посуд при нагріванні виділяє смертельні для птахів гази.",
    "Гризуни: Зуби гризунів ростуть все життя, їм потрібні гілочки для сточування.",
    "Сон: Собакам потрібно 12-14 годин сну на добу.",
    "Шерсть: Коти ковтають шерсть при вмиванні, давайте їм спеціальну мальт-пасту.",
    "Кігті: Якщо чуєте цокання кігтів собаки по підлозі — час їх стригти.",
    "Шоколад: Містить теобромін, який токсичний для котів та собак.",
    "Рибки: Ніколи не міняйте всю воду в акваріумі одразу, максимум 20-30%.",
    "Черепахи: Їм обов'язково потрібна ультрафіолетова лампа для засвоєння кальцію.",
    "Прогулянки: Використовуйте повідець біля доріг навіть з дуже слухняними собаками.",
    "Мікрочіп: Це найкращий спосіб знайти тварину, якщо вона загубиться.",
    "Миски: Краще використовувати керамічні або металеві миски замість пластикових.",
    "Холод: Маленькі собаки та породи без підшерстку потребують одягу взимку.",
    "Папуги: Їм шкідливі протяги, клітку краще ставити біля стіни.",
    "Кістки: Ніколи не давайте собакам варені курячі кістки, вони можуть проткнути шлунок.",
    "Увага: Щоденні ігри та спілкування важливі не менше за правильне харчування."
];

const numSegments = prizes.length;
const segmentAngle = (2 * Math.PI) / numSegments;
let isSpinning = false;

window.addEventListener('DOMContentLoaded', () => {
    musicPlaying = localStorage.getItem('musicPlaying') !== 'false';
    score = parseInt(localStorage.getItem('score')) || 0;
    updateScoreDisplay();
    if (musicPlaying) bgMusic.play().catch(() => {});
    
    document.querySelector('#main-screen').style.display = 'block';
    setupDeckBuilder();
    initRoulette();
    generateQuiz();
    renderAnimals('Всі');
    renderTips();
});

document.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
        clickSound.currentTime = 0;
        clickSound.play();
    });
});

const toggleBtn = document.getElementById('toggle-music');
if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
        musicPlaying = !musicPlaying;
        localStorage.setItem('musicPlaying', musicPlaying);
        toggleBtn.textContent = musicPlaying ? '🔈 Музика' : '🔇 Музика';
        if (musicPlaying) bgMusic.play(); else bgMusic.pause();
    });
}

function navigateTo(screenId) {
    const allScreens = document.querySelectorAll('section');
    allScreens.forEach(s => s.style.display = 'none');
    document.getElementById(screenId + '-screen').style.display = 'block';
    
    if (screenId === 'leaderboard') showLeaderboard();
    if (screenId === 'profile') updateProfileScreen();
}

function renderAnimals(filterType) {
    const list = document.getElementById('animal-list');
    if (!list) return;
    list.innerHTML = '';
    const filtered = filterType === 'Всі' ? animalDatabase : animalDatabase.filter(a => a.type === filterType);
    filtered.forEach(animal => {
        const div = document.createElement('div');
        div.className = 'character';
        div.innerHTML = `<h3>${animal.name}</h3><p><strong>Вид:</strong> ${animal.type}</p><p>${animal.desc}</p><button onclick="showDetails('${animal.name}')">Детальніше</button>`;
        list.appendChild(div);
    });
}

function renderTips() {
    const list = document.getElementById('tips-list');
    if (!list) return;
    list.innerHTML = '';
    tipsDatabase.forEach((tip, index) => {
        const div = document.createElement('div');
        div.className = 'character';
        const parts = tip.split(': ');
        div.innerHTML = `<h3>Порада #${index + 1}</h3><p><strong>${parts[0]}:</strong><br>${parts[1]}</p>`;
        list.appendChild(div);
    });
}

function showDetails(name) {
    alert('Картка: ' + name + '\nДетальна інформація знаходиться в розробці.');
    detailClicks++;
    viewedCards.add(name);
    checkMissions();
}

function checkMissions() {
    if (viewedCards.size >= 3) score += 10;
    if (detailClicks >= 5) score += 20;
    saveScore();
    updateScoreDisplay();
}

function generateQuiz() {
    const container = document.getElementById('quiz-container');
    if (!container) return;
    if (currentQuestion >= questions.length) {
        container.innerHTML = '<h2>Тест завершено! Дякуємо за участь.</h2>';
        return;
    }
    const q = questions[currentQuestion];
    let html = `<div class="quiz-question"><h3>Питання ${currentQuestion + 1}/${questions.length}</h3><p>${q.q}</p><div style="display:flex; flex-direction:column; gap:10px; margin-top:15px;">`;
    
    q.options.forEach((opt, idx) => {
        html += `<button onclick="checkAnswer(${idx})">${opt}</button>`;
    });
    
    html += `</div></div>`;
    container.innerHTML = html;
}

function checkAnswer(selectedIndex) {
    const q = questions[currentQuestion];
    if (selectedIndex === q.correct) {
        score += 5;
        alert('Правильно! +5 балів');
    } else {
        alert('Неправильно. Правильна відповідь: ' + q.options[q.correct]);
    }
    currentQuestion++;
    saveScore();
    updateScoreDisplay();
    generateQuiz();
}

function updateScoreDisplay() {
    const val = document.getElementById('score-counter-value');
    if (val) val.textContent = score;
    const prof = document.getElementById('profile-score');
    if (prof) prof.textContent = score;
}

function saveScore() {
    localStorage.setItem('score', score);
    
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        let lb = JSON.parse(localStorage.getItem('leaderboard')) || [];
        const existingUser = lb.find(player => player.name === currentUser);
        
        if (existingUser) {
            existingUser.score = score;
        } else {
            lb.push({ name: currentUser, score: score });
        }
        
        lb.sort((a, b) => b.score - a.score);
        localStorage.setItem('leaderboard', JSON.stringify(lb));
    }
}

function showLeaderboard() {
    const container = document.getElementById('leaderboard');
    if (!container) return;
    
    const lb = JSON.parse(localStorage.getItem('leaderboard')) || [];
    
    if (lb.length === 0) {
        container.innerHTML = '<p>Поки що немає результатів. Зареєструйтесь та отримайте бали!</p>';
        return;
    }
    
    let html = '<table><tr><th>Місце</th><th>Знавець</th><th>Бали</th></tr>';
    lb.slice(0, 10).forEach((player, index) => {
        html += `<tr><td>${index + 1}</td><td>${player.name}</td><td>${player.score}</td></tr>`;
    });
    html += '</table>';
    container.innerHTML = html;
}

function setupDeckBuilder() {
    const cards = document.querySelectorAll('.card');
    const slots = document.querySelectorAll('.slot');
    cards.forEach(c => {
        c.addEventListener('click', () => {
            if (currentDeck.length < 8) {
                currentDeck.push({ name: c.dataset.name, elixir: parseInt(c.dataset.elixir) });
                const slot = Array.from(slots).find(s => s.classList.contains('empty'));
                if (slot) {
                    slot.textContent = c.textContent;
                    slot.classList.remove('empty');
                    slot.classList.add('filled');
                }
                updateRationAvg();
            }
        });
    });
}

function updateRationAvg() {
    const display = document.getElementById('elixir-avg');
    const status = document.getElementById('ration-status'); 
    
    if (currentDeck.length === 0) {
        if(display) display.textContent = '0';
        if(status) status.innerHTML = '';
        return;
    }
    
    const sum = currentDeck.reduce((a, b) => a + b.elixir, 0);
    if(display) display.textContent = sum;

    if (status) {
        if (sum < 15) {
            status.innerHTML = '<span style="color: #e67e22;">⚠️ Недостатньо калорій. Тварина буде голодною (Норма: 15-25)</span>';
        } else if (sum > 25) {
            status.innerHTML = '<span style="color: #e74c3c;">⚠️ Переїдання! Ризик ожиріння (Норма: 15-25)</span>';
        } else {
            status.innerHTML = '<span style="color: #27ae60;">✅ Ідеальний баланс раціону!</span>';
        }
    }
}

function clearDeck() {
    currentDeck = [];
    const slots = document.querySelectorAll('.slot');
    slots.forEach((slot, index) => {
        slot.textContent = `Продукт ${index + 1}`;
        slot.classList.remove('filled');
        slot.classList.add('empty');
    });
    updateRationAvg();
}

function initRoulette() {
    wheelCanvas = document.getElementById('wheel-canvas');
    if (!wheelCanvas) return;
    ctx = wheelCanvas.getContext('2d');
    drawWheel();
}

function drawWheel() {
    const cx = 200, cy = 200, r = 190;
    for (let i = 0; i < numSegments; i++) {
        const ang = segmentAngle * i - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, ang, ang + segmentAngle);
        ctx.fillStyle = prizes[i].color;
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang + segmentAngle / 2);
        ctx.fillStyle = "#000";
        ctx.font = "16px Arial";
        ctx.fillText(prizes[i].text, r / 2, 5);
        ctx.restore();
    }
}

function spinWheel() {
    if (isSpinning) return;
    isSpinning = true;
    const btn = document.getElementById('spin-button');
    const resultDiv = document.getElementById('roulette-result');
    btn.disabled = true;
    resultDiv.style.display = 'none';

    const deg = Math.floor(3000 + Math.random() * 3000);
    wheelCanvas.style.transform = `rotate(${deg}deg)`;
    
    setTimeout(() => {
        isSpinning = false;
        btn.disabled = false;
        
        const actualDeg = deg % 360;
        const index = Math.floor((360 - actualDeg + 90) % 360 / (360 / numSegments));
        const category = prizes[index].text;
        
        const tipsForCategory = rouletteAdvice[category];
        const randomTip = tipsForCategory[Math.floor(Math.random() * tipsForCategory.length)];
        
        resultDiv.innerHTML = `<strong style="color: var(--primary-color);">Сектор "${category}":</strong><br>${randomTip}`;
        resultDiv.style.display = 'block';
        
    }, 5000);
}

function registerUser() {
    const u = document.getElementById('username-input').value;
    if(u.length < 3) return alert('Мінімум 3 символи!');
    localStorage.setItem('user_' + u, u);
    alert('Зареєстровано! Тепер увійдіть.');
}

function loginUser() {
    const u = document.getElementById('username-input').value;
    if (localStorage.getItem('user_' + u)) {
        localStorage.setItem('currentUser', u);
        updateProfileScreen();
        saveScore(); 
    } else {
        alert('Користувача не знайдено');
    }
}

function logoutUser() {
    localStorage.removeItem('currentUser');
    updateProfileScreen();
}

function updateProfileScreen() {
    const u = localStorage.getItem('currentUser');
    const auth = document.getElementById('auth-container');
    const info = document.getElementById('user-info');
    if (u) {
        auth.style.display = 'none';
        info.style.display = 'block';
        document.getElementById('display-username').textContent = u;
    } else {
        auth.style.display = 'block';
        info.style.display = 'none';
    }
}