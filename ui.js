function updateUI() {
    document.getElementById('level').textContent = `Уровень ${state.level}`;
    document.getElementById('enemyName').textContent = state.enemyName;
    document.getElementById('hpText').textContent = `HP: ${Math.max(0, Math.ceil(state.hp))} / ${state.maxHp}`;

    const hpFill = document.getElementById('hpFill');
    const pct = Math.max(0, state.hp / state.maxHp * 100);
    hpFill.style.width = pct + '%';
    if (pct > 50) hpFill.style.background = '#4caf50';
    else if (pct > 25) hpFill.style.background = '#ffc107';
    else hpFill.style.background = '#e94560';

    document.getElementById('scoreText').textContent = `Очки: ${Math.floor(state.score)}`;
    document.getElementById('relicText').textContent = `Реликвии: ${state.relics} (бонус: +${state.relicBonus}%)`;

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    ['clickPower', 'clickPower2'].forEach(id => setText(id, state.clickPower));
    ['clickCost', 'clickCost2'].forEach(id => setText(id, state.clickCost));
    ['autoPower', 'autoPower2'].forEach(id => setText(id, state.autoPower));
    ['autoCost', 'autoCost2'].forEach(id => setText(id, state.autoCost));
    ['multiplier', 'multiplier2'].forEach(id => setText(id, state.multiplier));
    ['multCost', 'multCost2'].forEach(id => setText(id, state.multCost));

    ['buyClick', 'buyClick2'].forEach(id => {
        const el = document.getElementById(id); if (el) el.disabled = state.score < state.clickCost;
    });
    ['buyAuto', 'buyAuto2'].forEach(id => {
        const el = document.getElementById(id); if (el) el.disabled = state.score < state.autoCost;
    });
    ['buyMult', 'buyMult2'].forEach(id => {
        const el = document.getElementById(id); if (el) el.disabled = state.score < state.multCost;
    });

    document.getElementById('autoAdvance').checked = state.autoAdvance;
    document.getElementById('prevBtn').disabled = state.level <= 1;
    document.getElementById('nextBtn').disabled = state.level >= state.maxLevel;

    setText('relicsModal', state.relics);
    setText('relicBonusModal', state.relicBonus);

    const prestigeBtn = document.getElementById('prestigeBtn');
    const prestigeBtnModal = document.getElementById('prestigeBtnModal');
    if (state.level >= 10) {
        prestigeBtn.disabled = false;
        prestigeBtn.textContent = `Престиж (+${Math.floor(state.level / 5)} реликвий)`;
        if (prestigeBtnModal) {
            prestigeBtnModal.disabled = false;
            prestigeBtnModal.textContent = `Престиж (+${Math.floor(state.level / 5)} реликвий)`;
        }
    } else {
        prestigeBtn.disabled = true;
        prestigeBtn.textContent = 'Престиж (нужен 10 ур.)';
        if (prestigeBtnModal) {
            prestigeBtnModal.disabled = true;
            prestigeBtnModal.textContent = 'Престиж (нужен 10 ур.)';
        }
    }

    updateSkillsUI();
}

document.getElementById('clickArea').addEventListener('click', (e) => {
    const dmg = getClickDamage();
    dealDamage(dmg);
    spawnDamageNumber(e.clientX, e.clientY, dmg);
    flashClickArea();

    if (state.activeSkills.gold > Date.now()) {
        state.score += Math.floor(state.maxHp * 0.5);
        updateUI();
    }
});

document.getElementById('clickArea').addEventListener('touchstart', (e) => {
    e.preventDefault();
    const dmg = getClickDamage();
    for (let i = 0; i < e.touches.length; i++) {
        const touch = e.touches[i];
        dealDamage(dmg);
        spawnDamageNumber(touch.clientX, touch.clientY, dmg);

        if (state.activeSkills.gold > Date.now()) {
            state.score += Math.floor(state.maxHp * 0.5);
        }
    }
    if (state.activeSkills.gold > Date.now()) updateUI();
    flashClickArea();
}, { passive: false });

document.getElementById('buyClick').addEventListener('click', buyClick);
document.getElementById('buyAuto').addEventListener('click', buyAuto);
document.getElementById('buyMult').addEventListener('click', buyMult);
document.getElementById('buyClick2').addEventListener('click', buyClick);
document.getElementById('buyAuto2').addEventListener('click', buyAuto);
document.getElementById('buyMult2').addEventListener('click', buyMult);

document.getElementById('autoAdvance').addEventListener('change', (e) => {
    state.autoAdvance = e.target.checked; save();
});
document.getElementById('prevBtn').addEventListener('click', () => {
    if (state.level > 1) { state.level--; loadEnemy(); save(); }
});
document.getElementById('nextBtn').addEventListener('click', () => {
    if (state.level < state.maxLevel) { state.level++; loadEnemy(); save(); }
});
document.getElementById('prestigeBtn').addEventListener('click', doPrestige);
document.getElementById('prestigeBtnModal').addEventListener('click', doPrestige);

document.querySelectorAll('.skill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.skill);
        activateSkill(id);
    });
});

document.querySelectorAll('#bottomMenu button').forEach(btn => {
    btn.addEventListener('click', () => {
        const modalId = btn.dataset.modal;
        document.getElementById(modalId).classList.add('open');
    });
});
document.querySelectorAll('.modal .close').forEach(btn => {
    btn.addEventListener('click', () => {
        const modalId = btn.dataset.close;
        document.getElementById(modalId).classList.remove('open');
    });
});
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
    });
});

setInterval(() => {
    if (state.autoPower > 0) {
        const bonus = 1 + state.relicBonus / 100;
        dealDamage(state.autoPower * state.multiplier * bonus);
    }
    if (state.activeSkills.autoclick > Date.now()) {
        dealDamage(getClickDamage());
    }
    updateSkillsUI();
}, 1000);

loadFromVK().then(() => { loadEnemy(); updateUI(); });
