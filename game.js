if (window.vkBridge) vkBridge.send('VKWebAppInit');

let state = {
    level: 1,
    maxLevel: 1,
    enemyName: "Слизь",
    maxHp: 10,
    hp: 10,
    clickPower: 1,
    autoPower: 0,
    clickCost: 10,
    autoCost: 50,
    multiplier: 1,
    multCost: 500,
    score: 0,
    autoAdvance: false,
    relics: 0,
    relicBonus: 0,
    skillCooldowns: [0, 0, 0, 0],
    activeSkills: { rage: 0, autoclick: 0, gold: 0, freeze: 0 }
};

const enemies = [
    "Слизь", "Крыса", "Гоблин", "Скелет", "Орк",
    "Тролль", "Дракон", "Демон", "Элементаль"
];
const bosses = ["Король слизней", "Крысиный вождь", "Гоблин-шаман", "Костяной лорд"];

let bossTimer = null;
let bossTimeLeft = 0;

function loadFromVK() {
    return new Promise((resolve) => {
        if (!window.vkBridge) {
            const saved = localStorage.getItem('clickerRPG');
            if (saved) state = {...state, ...JSON.parse(saved)};
            resolve();
            return;
        }
        vkBridge.send('VKWebAppStorageGet', { keys: ['clickerRPG'] })
            .then((data) => {
                if (data.keys && data.keys[0] && data.keys[0].value) {
                    try {
                        const loaded = JSON.parse(data.keys[0].value);
                        state = {...state, ...loaded};
                    } catch (e) {}
                }
                resolve();
            })
            .catch(() => {
                const saved = localStorage.getItem('clickerRPG');
                if (saved) state = {...state, ...JSON.parse(saved)};
                resolve();
            });
    });
}

function save() {
    const data = JSON.stringify(state);
    localStorage.setItem('clickerRPG', data);
    if (window.vkBridge) {
        vkBridge.send('VKWebAppStorageSet', { key: 'clickerRPG', value: data }).catch(() => {});
    }
}

function loadEnemy() {
    const level = state.level;
    const posInCycle = (level - 1) % 10;
    const isBoss = posInCycle === 9;

    let hp = 10 * Math.pow(1.15, level);
    if (isBoss) {
        hp *= 5;
        state.enemyName = bosses[Math.floor((level - 1) / 10) % bosses.length] + " (БОСС)";
        startBossTimer();
    } else {
        state.enemyName = enemies[posInCycle] + (level > 10 ? ` (ур. ${level})` : "");
        stopBossTimer();
    }
    state.maxHp = Math.floor(hp);
    state.hp = state.maxHp;

    const enemyEl = document.getElementById('enemyName');
    enemyEl.classList.remove('appear');
    void enemyEl.offsetWidth;
    enemyEl.classList.add('appear');

    updateUI();
}

function startBossTimer() {
    stopBossTimer();
    bossTimeLeft = 30;
    document.getElementById('timer').textContent = `⏱ ${bossTimeLeft}с`;
    bossTimer = setInterval(() => {
        if (state.activeSkills.freeze > Date.now()) return;
        bossTimeLeft--;
        document.getElementById('timer').textContent = `⏱ ${bossTimeLeft}с`;
        if (bossTimeLeft <= 0) {
            stopBossTimer();
            state.level = Math.max(1, state.level - 1);
            state.autoAdvance = false;
            loadEnemy();
            updateUI();
            save();
        }
    }, 1000);
}

function stopBossTimer() {
    if (bossTimer) clearInterval(bossTimer);
    bossTimer = null;
    document.getElementById('timer').textContent = '';
}

function dealDamage(amount) {
    if (state.hp <= 0) return;
    state.hp -= amount;
    if (state.hp <= 0) {
        state.score += Math.floor(state.maxHp * 2);
        stopBossTimer();
        if (state.autoAdvance) {
            state.level++;
            if (state.level > state.maxLevel) state.maxLevel = state.level;
            loadEnemy();
        } else {
            loadEnemy();
        }
        updateUI();
        save();
    } else {
        updateUI();
        save();
    }
}

function buyClick() {
    if (state.score >= state.clickCost) {
        state.score -= state.clickCost;
        state.clickPower += 1;
        state.clickCost = Math.floor(state.clickCost * 1.5);
        updateUI(); save();
    }
}
function buyAuto() {
    if (state.score >= state.autoCost) {
        state.score -= state.autoCost;
        state.autoPower += 1;
        state.autoCost = Math.floor(state.autoCost * 1.7);
        updateUI(); save();
    }
}
function buyMult() {
    if (state.score >= state.multCost) {
        state.score -= state.multCost;
        state.multiplier += 1;
        state.multCost = Math.floor(state.multCost * 2.5);
        updateUI(); save();
    }
}

function doPrestige() {
    if (state.level < 10) return;
    const gained = Math.floor(state.level / 5);
    if (!confirm(`Сбросить прогресс и получить ${gained} реликвий?`)) return;
    state.relics += gained;
    state.relicBonus = state.relics * 10;
    state.level = 1; state.maxLevel = 1; state.score = 0;
    state.clickPower = 1; state.autoPower = 0;
    state.clickCost = 10; state.autoCost = 50;
    state.multiplier = 1; state.multCost = 500;
    state.autoAdvance = false;
    loadEnemy(); updateUI(); save();
}

function spawnDamageNumber(x, y, amount) {
    const el = document.createElement('div');
    el.className = 'damage-number';
    el.textContent = `-${Math.floor(amount)}`;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 800);
}

function flashClickArea() {
    const area = document.getElementById('clickArea');
    area.classList.add('flash');
    setTimeout(() => area.classList.remove('flash'), 100);
}
