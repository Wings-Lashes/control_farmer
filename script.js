// ========================
// GAME STATE
// ========================
let state = {
    day: 1,
    exp: 0,
    bananas: 0,
    lastIncoming: null,  // Incoming của ngày vừa nhập
    history: [],
    lastWeekHistory: []
};

const EXP_THRESHOLD = 1200;
const TOTAL_DAYS = 7;
const BASE_INCOMING = 90;
const DAY_NAMES = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];

// ========================
// DOM ELEMENTS
// ========================
const currentDayEl = document.getElementById('current-day');
const currentExpEl = document.getElementById('current-exp');
const currentBananasEl = document.getElementById('current-bananas');
const currentIncomingEl = document.getElementById('current-incoming');
const treeStageEl = document.getElementById('tree-stage');
const treeIconEl = document.getElementById('tree-icon');
const progressLabelEl = document.getElementById('progress-label');
const progressPercentEl = document.getElementById('progress-percent');
const expBarEl = document.getElementById('exp-bar');
const boomInputEl = document.getElementById('boom-input');
const incomingInputEl = document.getElementById('incoming-input');
const rateValueEl = document.getElementById('rate-value');
const dailyResultEl = document.getElementById('daily-result');
const btnNextDay = document.getElementById('btn-next-day');

// Summary panels
const lastWeekBodyEl = document.getElementById('last-week-body');
const lastTotalExpEl = document.getElementById('last-total-exp');
const lastTotalBananasEl = document.getElementById('last-total-bananas');
const thisWeekBodyEl = document.getElementById('this-week-body');
const thisTotalExpEl = document.getElementById('this-total-exp');
const thisTotalBananasEl = document.getElementById('this-total-bananas');

// ========================
// CORE LOGIC
// ========================
function calculateBaseExp(boomRate) {
    // eG theo %Boom
    if (boomRate <= 12) {
        return 300 + (12 - boomRate) * 20;
    } else if (boomRate <= 16) {
        return 300 - (boomRate - 12) * 20;
    } else {
        // Từ 17% trở lên: móc 16% là 220, sau đó -35 cho mỗi % thêm
        return 220 - (boomRate - 16) * 35;
    }
}

function calculateBonusExp(boomRate) {
    // eB cố định không cộng lũy tiến
    if (boomRate <= 0) return 50;
    if (boomRate <= 2) return 30; // 1-2%
    if (boomRate <= 5) return 25; // 3-5%
    if (boomRate <= 8) return 20; // 6-8%
    if (boomRate <= 10) return 10; // 9-10%
    return 0; // >= 11%
}

function calculateRate(incoming) {
    // i = 1 + (incoming - 90) × 0.01
    return 1.0 + (incoming - BASE_INCOMING) * 0.01;
}

function calculateFinalExp(boomRate, incoming) {
    // eT = (eG * i) + eB
    const eG = calculateBaseExp(boomRate);
    const eB = calculateBonusExp(boomRate);
    const i = calculateRate(incoming);
    return Math.floor(eG * i) + eB;
}

// ========================
// LIVE RATE PREVIEW
// ========================
function updateRatePreview() {
    const incoming = parseFloat(incomingInputEl.value);
    if (isNaN(incoming) || incoming < 0) {
        rateValueEl.innerText = '—';
        rateValueEl.className = 'rate-value';
        return;
    }
    const rate = calculateRate(incoming);
    rateValueEl.innerText = `x${rate.toFixed(2)}`;
    rateValueEl.className = 'rate-value ' + (rate >= 1 ? 'rate-up' : 'rate-down');
}

// ========================
// BUILD TABLE ROWS
// ========================
function getBananaCellContent(record) {
    const wasInGD2 = record.cumulativeExpBefore >= EXP_THRESHOLD;
    if (!wasInGD2) return '<span class="cell-gd1">Cây đang phát triển</span>';
    if (record.bananasGained === 0) return '<span class="cell-no-fruit">Cây không ra trái</span>';
    return `+${record.bananasGained} 🍌`;
}

function buildTableRows(history, tbodyEl, totalExpEl, totalBananasEl) {
    tbodyEl.innerHTML = '';
    let totalExp = 0;
    let totalBananas = 0;

    history.forEach(record => {
        const wasInGD2 = record.cumulativeExpBefore >= EXP_THRESHOLD;
        const row = document.createElement('tr');
        row.className = wasInGD2 ? 'row-gd2' : 'row-gd1';
        const rate = calculateRate(record.incoming);
        row.innerHTML = `
            <td><span class="day-badge">${DAY_NAMES[record.day - 1]}</span></td>
            <td><span class="incoming-value">${record.incoming}</span></td>
            <td><span class="boom-value ${record.boomRate < 12 ? 'boom-good' : 'boom-bad'}">${record.boomRate}%</span></td>
            <td class="exp-cell">+${Math.floor(record.expGained)}</td>
            <td class="banana-cell">${getBananaCellContent(record)}</td>
        `;
        tbodyEl.appendChild(row);
        totalExp += record.expGained;
        totalBananas += record.bananasGained;
    });

    totalExpEl.innerText = `${Math.floor(totalExp)} EXP`;
    totalBananasEl.innerText = `${totalBananas} 🍌`;
}

// ========================
// SUMMARY PANELS
// ========================
const EMPTY_ROW_HTML = '<tr class="empty-row"><td colspan="5">Chưa có dữ liệu</td></tr>';

function updateSummaryPanels() {
    if (state.lastWeekHistory.length > 0) {
        buildTableRows(state.lastWeekHistory, lastWeekBodyEl, lastTotalExpEl, lastTotalBananasEl);
    } else {
        lastWeekBodyEl.innerHTML = EMPTY_ROW_HTML;
        lastTotalExpEl.innerText = '—';
        lastTotalBananasEl.innerText = '—';
    }

    if (state.history.length > 0) {
        buildTableRows(state.history, thisWeekBodyEl, thisTotalExpEl, thisTotalBananasEl);
    } else {
        thisWeekBodyEl.innerHTML = EMPTY_ROW_HTML;
        thisTotalExpEl.innerText = '—';
        thisTotalBananasEl.innerText = '—';
    }
}

// ========================
// UI UPDATE
// ========================
function updateUI() {
    const displayDay = Math.min(state.day, TOTAL_DAYS);
    const dayName = DAY_NAMES[displayDay - 1];
    currentDayEl.innerHTML = `${dayName} <span class="stat-sub">(N${displayDay}/7)</span>`;
    animateValue(currentExpEl, parseInt(currentExpEl.innerText.replace(/\D/g, '')) || 0, state.exp, 1000);
    currentBananasEl.innerText = `${state.bananas} 🍌`;

    // Incoming stat
    if (state.lastIncoming !== null) {
        currentIncomingEl.innerHTML = `${state.lastIncoming} <span class="stat-sub">lịch</span>`;
    } else {
        currentIncomingEl.innerHTML = `— <span class="stat-sub">lịch</span>`;
    }

    const isGD2 = state.exp >= EXP_THRESHOLD;

    if (isGD2) {
        treeStageEl.innerText = 'Đang Tích Dưỡng Chuối (GD2)';
        treeStageEl.className = 'tree-stage-badge gd2';
        treeIconEl.className = 'fa-solid fa-tree tree-icon step-fruits';
        const excessExp = state.exp - EXP_THRESHOLD;
        const currentBananaProgress = Math.floor((excessExp % 6) / 6 * 100);
        progressLabelEl.innerText = `Tiến trình quả tiếp theo (+6 EXP / quả)`;
        progressPercentEl.innerText = `${currentBananaProgress}%`;
        expBarEl.style.width = `${currentBananaProgress}%`;
        expBarEl.className = 'progress-bar fruit-mode';
    } else {
        treeStageEl.innerText = 'Đang Phát Triển (GD1)';
        treeStageEl.className = 'tree-stage-badge';
        if (state.exp === 0) {
            treeIconEl.className = 'fa-solid fa-seedling tree-icon step-seed';
        } else if (state.exp < 600) {
            treeIconEl.className = 'fa-solid fa-seedling tree-icon step-sprout';
        } else {
            treeIconEl.className = 'fa-solid fa-tree tree-icon step-tree';
        }
        const percentage = Math.min((state.exp / EXP_THRESHOLD) * 100, 100);
        progressLabelEl.innerText = `Tiến trình trưởng thành (${Math.floor(state.exp)}/1200)`;
        progressPercentEl.innerText = `${percentage.toFixed(1)}%`;
        expBarEl.style.width = `${percentage}%`;
        expBarEl.className = 'progress-bar';
    }
}

// ========================
// AUTO RESET
// ========================
function doAutoReset() {
    state.lastWeekHistory = [...state.history];
    state.day = 1;
    state.exp = 0;
    state.bananas = 0;
    state.lastIncoming = null;
    state.history = [];

    boomInputEl.disabled = false;
    incomingInputEl.disabled = false;
    btnNextDay.disabled = false;
    boomInputEl.value = '';
    incomingInputEl.value = '';
    rateValueEl.innerText = '—';
    rateValueEl.className = 'rate-value';
    dailyResultEl.innerHTML = `<p>✅ Tuần mới đã bắt đầu! Nhập Incoming & % Boom.</p>`;
    currentExpEl.innerText = '0';

    updateUI();
    updateSummaryPanels();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ========================
// USER ACTIONS
// ========================
function nextDay() {
    if (state.day > TOTAL_DAYS) return;

    const incomingValue = parseFloat(incomingInputEl.value);
    const boomValue = parseFloat(boomInputEl.value);

    if (isNaN(incomingValue) || incomingValue < 0) {
        dailyResultEl.innerHTML = `<p style="color: #ef4444;">Vui lòng nhập số lịch Incoming hợp lệ!</p>`;
        incomingInputEl.focus();
        return;
    }
    if (isNaN(boomValue) || boomValue < 0) {
        dailyResultEl.innerHTML = `<p style="color: #ef4444;">Vui lòng nhập % Boom hợp lệ!</p>`;
        boomInputEl.focus();
        return;
    }

    const baseExp = calculateBaseExp(boomValue);
    const bonusExp = calculateBonusExp(boomValue);
    const rate = calculateRate(incomingValue);
    const gainedExp = calculateFinalExp(boomValue, incomingValue);
    const expBefore = state.exp;

    state.exp += gainedExp;
    state.lastIncoming = incomingValue;

    // Tính chuối (c): 6 eT = 1 chuối
    let bananasGainedToday = 0;
    if (state.exp > EXP_THRESHOLD) {
        const newTotal = Math.floor((state.exp - EXP_THRESHOLD) / 6);
        bananasGainedToday = Math.max(0, newTotal - state.bananas);
        state.bananas = newTotal;
    }

    // Ghi lịch sử
    state.history.push({
        day: state.day,
        incoming: incomingValue,
        boomRate: boomValue,
        expGained: gainedExp,
        bananasGained: bananasGainedToday,
        cumulativeExpBefore: expBefore
    });

    // Kết quả ngày
    dailyResultEl.innerHTML = `
        <div style="text-align:left; width:100%;">
            <strong style="color:var(--text-main);">Ngày ${state.day} — Incoming: ${incomingValue} | Boom: ${boomValue}%</strong><br>
            EXP gốc: <span style="color:#94a3b8;">${baseExp}</span> ×
            <span class="${rate >= 1 ? 'text-blue' : 'text-red'}">x${rate.toFixed(2)}</span>
            ${bonusExp > 0 ? ` + <span style="color:var(--primary-yellow);">${bonusExp} bonus</span>` : ''}
            = <span style="color:var(--primary-green);font-weight:700;">+${gainedExp} EXP</span>
            ${bananasGainedToday > 0 ? `<br><span style="color:var(--primary-yellow);">+ ${bananasGainedToday} chuối 🍌 hôm nay!</span>` : ''}
            ${state.exp >= EXP_THRESHOLD && expBefore < EXP_THRESHOLD ? '<br><span style="color:var(--primary-yellow);font-weight:bold;">🎉 Cây vừa đạt GD2!</span>' : ''}
        </div>
    `;

    state.day++;
    boomInputEl.value = '';
    incomingInputEl.value = '';
    rateValueEl.innerText = '—';
    rateValueEl.className = 'rate-value';

    updateUI();
    updateSummaryPanels();

    if (state.day > TOTAL_DAYS) {
        btnNextDay.disabled = true;
        boomInputEl.disabled = true;
        incomingInputEl.disabled = true;
        doAutoReset();
    }
}

function resetGame() {
    if (state.history.length > 0) {
        state.lastWeekHistory = [...state.history];
    }
    state.day = 1;
    state.exp = 0;
    state.bananas = 0;
    state.lastIncoming = null;
    state.history = [];

    boomInputEl.value = '';
    incomingInputEl.value = '';
    boomInputEl.disabled = false;
    incomingInputEl.disabled = false;
    btnNextDay.disabled = false;
    rateValueEl.innerText = '—';
    rateValueEl.className = 'rate-value';
    dailyResultEl.innerHTML = `<p>Nhập Incoming & % Boom và nhấn "Qua Ngày".</p>`;
    currentExpEl.innerText = '0';

    updateUI();
    updateSummaryPanels();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ========================
// UTILITY
// ========================
function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
}

// ========================
// INIT
// ========================
window.onload = () => {
    // ---- DỮ LIỆU MẪU (BẢNG TUẦN TRƯỚC) ----
    const sampleData = [
        { inc: 65, boom: 14.0 }, // N1 (4 ngày đầu: 60-80 inc, 3-15% boom)
        { inc: 78, boom: 3.5 },  // N2 
        { inc: 60, boom: 11.2 }, // N3
        { inc: 80, boom: 15.0 }, // N4
        { inc: 72, boom: 8.5 },  // N5 (3 ngày cuối: 70-80 inc, 5-9% boom)
        { inc: 75, boom: 5.0 },  // N6
        { inc: 79, boom: 7.8 }   // N7
    ];

    let tempExp = 0;
    let tempBananas = 0;
    state.lastWeekHistory = sampleData.map((d, index) => {
        const gained = calculateFinalExp(d.boom, d.inc);
        const cumBefore = tempExp;

        tempExp += gained;

        let bGained = 0;
        if (tempExp > EXP_THRESHOLD) {
            const newTotal = Math.floor((tempExp - EXP_THRESHOLD) / 6);
            bGained = Math.max(0, newTotal - tempBananas);
            tempBananas = newTotal;
        }

        return {
            day: index + 1,
            incoming: d.inc,
            boomRate: d.boom,
            expGained: gained,
            bananasGained: bGained,
            cumulativeExpBefore: cumBefore
        };
    });
    // ---------------------------------------

    updateUI();
    updateSummaryPanels();

    // Live rate preview khi nhập Incoming
    incomingInputEl.addEventListener('input', updateRatePreview);

    // Enter key gọi nextDay
    [boomInputEl, incomingInputEl].forEach(el => {
        el.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); btnNextDay.click(); }
        });
    });
};
