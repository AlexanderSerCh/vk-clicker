function activateSkill(id) {
    if (state.skillCooldowns[id - 1] > Date.now()) return;

    const now = Date.now();
    if (id === 1) {
        state.activeSkills.rage = now + 10000;
        state.skillCooldowns[0] = now + 120000;
    } else if (id === 2) {
        state.activeSkills.autoclick = now + 30000;
        state.skillCooldowns[1] = now + 120000;
    } else if (id === 3) {
        state.activeSkills.gold = now + 30000;
        state.skillCooldowns[2] = now + 120000;
    } else if (id === 4) {
        state.activeSkills.freeze = now + 5000;
        state.skillCooldowns[3] = now + 120000;
    }
    updateSkillsUI();
    save();
}

function updateSkillsUI() {
    const now = Date.now();
    for (let i = 0; i < 4; i++) {
        const cd = state.skillCooldowns[i];
        const btn = document.querySelector(`.skill-btn[data-skill="${i + 1}"]`);
        const cdEl = document.getElementById(`cd${i + 1}`);
        if (!btn || !cdEl) continue;

        if (cd > now) {
            const left = Math.ceil((cd - now) / 1000);
            btn.disabled = true;
            cdEl.textContent = `Перезарядка: ${left}с`;
        } else {
            btn.disabled = false;
            cdEl.textContent = '';
        }
    }
}

function getClickDamage() {
    const now = Date.now();
    const bonus = 1 + state.relicBonus / 100;
    let dmg = state.clickPower * state.multiplier * bonus;
    if (state.activeSkills.rage > now) dmg *= 2;
    return dmg;
}
