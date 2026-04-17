let zone = 'local', tInt, alarmTime = null, isRinging = false;
// Создаем аудио контекст (будет активирован после первого клика)
const aCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(f, d) {
    // Активируем звук, если он был в режиме ожидания
    if(aCtx.state === 'suspended') aCtx.resume();
    
    const o = aCtx.createOscillator(), g = aCtx.createGain();
    o.type = 'square'; // Более резкий звук для будильника
    o.frequency.value = f; 
    g.gain.value = 0.2;
    o.connect(g); g.connect(aCtx.destination);
    o.start(); o.stop(aCtx.currentTime + d);
}

function playClick() { playSound(600, 0.1); }

function update() {
    const n = new Date();
    const opt = { hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false };
    
    // Если выбрана другая страна, используем её часовой пояс
    if(zone !== 'local') opt.timeZone = zone;
    
    const timeString = n.toLocaleTimeString('ru-RU', opt);
    document.getElementById('time').innerText = timeString;
    document.getElementById('date').innerText = n.toLocaleDateString('ru-RU', {weekday:'long', day:'numeric', month:'long'});

    // ПРОВЕРКА БУДИЛЬНИКА (сравнение только Часов:Минут)
    // Берем текущие часы и минуты
    const currentHM = timeString.substring(0, 5); 
    
    if(alarmTime === currentHM && !isRinging) {
        startRinging();
    }
}

function startRinging() {
    isRinging = true;
    const stopBtn = document.getElementById('stopBtn');
    if(stopBtn) stopBtn.style.display = 'block';
    
    // Цикл звука
    const loop = setInterval(() => {
        if(!isRinging) {
            clearInterval(loop);
        } else {
            // Чередуем два звука (сирена)
            playSound(440, 0.2);
            setTimeout(() => { if(isRinging) playSound(554, 0.2); }, 300);
        }
    }, 1000);
}

function stopAlarm() {
    isRinging = false; 
    alarmTime = null; // Сбрасываем будильник после выключения
    const stopBtn = document.getElementById('stopBtn');
    if(stopBtn) stopBtn.style.display = 'none';
    alert("Будильник выключен");
}

function setAlarm() { 
    const input = document.getElementById('aInput');
    if(input.value) {
        alarmTime = input.value; 
        isRinging = false;
        alert("Будильник установлен на " + alarmTime);
    } else {
        alert("Сначала выбери время!");
    }
}

// Запуск функций
setInterval(update, 1000);
update();

// Важно: чтобы звук работал, нажми в любом месте экрана после загрузки!
document.body.addEventListener('click', () => {
    if(aCtx.state === 'suspended') aCtx.resume();
}, {once: true});