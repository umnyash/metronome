'use strict';

const countdown = {
  14: 'Десять',
  16: 'Девять',
  18: 'Восемь',
  20: 'Семь',
  22: 'Шесть',
  24: 'Пять',
  26: 'Четыре',
  28: 'Три',
  30: 'Два',
  32: 'Один'
};

const clockElement = document.querySelector('.clock');
const statusElement = document.querySelector('.status');

let callback = () => { };

function checkTime() {
  const now = new Date();
  const [currentTime] = now.toTimeString().split(' ');
  clockElement.textContent = currentTime;

  callback(now);
  requestAnimationFrame(checkTime);
}

function initMetronome() {
  const audioCtx = new AudioContext();
  let lastSeconds;
  statusElement.textContent = 'Внимание! Идет отсчет...';

  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  function playBeep(frequency, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    gain.gain.setValueAtTime(1, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  function speak(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ru-RU';
    utterance.rate = 1.5;
    window.speechSynthesis.speak(utterance);
  }

  callback = (now) => {
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    if (seconds === lastSeconds) {
      return;
    }

    lastSeconds = seconds;

    if (seconds === 0) {
      statusElement.textContent = 'Внимание! Идет отсчет...';
    }

    if (countdown[seconds]) {
      speak(countdown[seconds]);
    }

    // Самый первый клик - особый высокий "ПИК" ровно в :34
    if (seconds === 34) {
      playBeep(880, 0.2); // Высокий тон
      statusElement.textContent = "Клик!";
    }

    // Следующие клики
    if (seconds > 34 && seconds % 2 === 0) {
      playBeep(440, 0.1); // Стандартный тон метронома
      statusElement.textContent = 'Клик!';
    }
  };
}

checkTime();
document.addEventListener('click', initMetronome, { once: true });
