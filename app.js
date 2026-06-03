const STORAGE_KEY = 'randomizer_data';

const defaultData = () => ({
    min: 0,
    max: 10000,
    uniqueMode: false,
    history: [],
    remaining: null
});

let data = defaultData();

function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            data = { ...defaultData(), ...JSON.parse(raw) };
        }
    } catch {
        data = defaultData();
    }
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function allNumbers(min, max) {
    const arr = [];
    for (let i = min; i <= max; i++) arr.push(i);
    return arr;
}

function computeRemaining() {
    const used = new Set(data.history);
    return allNumbers(data.min, data.max).filter(n => !used.has(n));
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function renderHistory() {
    const list = document.getElementById('historyList');
    const items = data.history.slice(-20).reverse();
    list.innerHTML = items.map(n => `<span class="history-item">${n}</span>`).join('');
}

function renderUI() {
    document.getElementById('minInput').value = data.min;
    document.getElementById('maxInput').value = data.max;
    document.getElementById('uniqueMode').checked = data.uniqueMode;
    renderHistory();
}

function showResult(text, isMessage) {
    const el = document.getElementById('result');
    el.textContent = text;
    el.classList.toggle('message', !!isMessage);
}

function onRangeChange() {
    const min = parseInt(document.getElementById('minInput').value, 10);
    const max = parseInt(document.getElementById('maxInput').value, 10);
    if (isNaN(min) || isNaN(max) || min > max) return;

    data.min = min;
    data.max = max;
    data.history = [];
    data.remaining = null;
    saveData();
    renderUI();
}

function onUniqueModeChange() {
    data.uniqueMode = document.getElementById('uniqueMode').checked;
    if (data.uniqueMode) {
        data.remaining = computeRemaining();
    } else {
        data.remaining = null;
    }
    saveData();
}

function generate() {
    if (data.uniqueMode) {
        if (!data.remaining) {
            data.remaining = computeRemaining();
        }
        if (data.remaining.length === 0) {
            showResult('Все числа уже сгенерированы', true);
            return;
        }
        const idx = Math.floor(Math.random() * data.remaining.length);
        const num = data.remaining[idx];
        data.remaining.splice(idx, 1);
        data.history.push(num);
        saveData();
        showResult(String(num), false);
        renderHistory();
        return;
    }

    const num = randomInt(data.min, data.max);
    data.history.push(num);
    saveData();
    showResult(String(num), false);
    renderHistory();
}

function clearHistory() {
    data.history = [];
    if (data.uniqueMode) {
        data.remaining = allNumbers(data.min, data.max);
    } else {
        data.remaining = null;
    }
    saveData();
    showResult('', false);
    renderUI();
}

function init() {
    if (window.Telegram?.WebApp) {
        const tg = window.Telegram.WebApp;
        tg.ready();
        tg.expand();
        document.body.classList.add('tg-theme');
    }

    loadData();
    if (data.uniqueMode && data.remaining === null) {
        data.remaining = computeRemaining();
        saveData();
    }

    renderUI();

    document.getElementById('minInput').addEventListener('change', onRangeChange);
    document.getElementById('maxInput').addEventListener('change', onRangeChange);
    document.getElementById('uniqueMode').addEventListener('change', onUniqueModeChange);
    document.getElementById('generateBtn').addEventListener('click', generate);
    document.getElementById('clearHistoryBtn').addEventListener('click', clearHistory);
}

init();
