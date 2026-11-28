const stations = [
  "Noida Sector 51", "Noida Sector 50", "Noida Sector 76", "Noida Sector 101",
  "Noida Sector 81", "NSEZ", "Noida Sector 83", "Noida Sector 137",
  "Noida Sector 142", "Noida Sector 143", "Noida Sector 144", "Noida Sector 145",
  "Noida Sector 146", "Noida Sector 147", "Noida Sector 148", "Knowledge Park II",
  "Pari Chowk", "Alpha 1", "Delta 1", "GNIDA Office", "Depot"
];

const MINUTES_PER_STOP = 2;   // rough time between two stations. Change it if needed.
const WARN_STOPS_BEFORE = 2;  // first warning this many stations before arrival

// Grab the elements from the page so JS can use them
const fromSelect = document.getElementById("fromSelect");
const toSelect   = document.getElementById("toSelect");
const startBtn   = document.getElementById("startBtn");
const stopBtn    = document.getElementById("stopBtn");
const testBtn    = document.getElementById("testBtn");
const result     = document.getElementById("result");
const message    = document.getElementById("message");
const countdown  = document.getElementById("countdown");

// Fill both dropdowns using a loop
for (let i = 0; i < stations.length; i++) {
  fromSelect.add(new Option(stations[i], i));  // text shown, value = position in list
  toSelect.add(new Option(stations[i], i));
}
toSelect.value = stations.length - 1;  // default exit: last station

/* ============ STEP 4: Sound, vibration, alarm ============ */
let audioCtx = null;      // browsers only allow sound after a user tap, so we create this on click
let ringTimer = null;     // repeats the beep while ringing
let tickTimer = null;     // updates the countdown every second
let wakeLock = null;      // keeps the screen on

function unlockAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function beep() {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = 880;          // pitch of the beep
  gain.gain.value = 0.5;              // volume (0 to 1)
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.3);
  if (navigator.vibrate) navigator.vibrate([300, 150, 300]);  // phone vibration
}

function startRinging() {
  beep();
  ringTimer = setInterval(beep, 1000);  // beep every second until the user stops it
}

function stopEverything() {
  clearInterval(ringTimer);
  clearInterval(tickTimer);
  ringTimer = tickTimer = null;
  if (navigator.vibrate) navigator.vibrate(0);
  if (wakeLock) { wakeLock.release(); wakeLock = null; }
  countdown.classList.remove("ringing");
  result.classList.add("hidden");
  startBtn.disabled = false;
}

/* ============ STEP 3: Calculate the time + countdown ============ */
startBtn.addEventListener("click", async function () {
  unlockAudio();  // must happen inside the click

  const from = Number(fromSelect.value);
  const to   = Number(toSelect.value);

  if (from === to) {
    alert("Boarding and exit station can't be the same!");
    return;
  }

  const stops = Math.abs(to - from);              // number of stations between them
  const totalMs = stops * MINUTES_PER_STOP * 60 * 1000;

  // We save the exact clock time of arrival instead of just counting down.
  // This stays correct even if the phone pauses the page for a while.
  const arrivalTime = Date.now() + totalMs;
  const warnTime = arrivalTime - WARN_STOPS_BEFORE * MINUTES_PER_STOP * 60 * 1000;
  let warned = false;

  message.textContent = stations[from] + " → " + stations[to] + " (" + stops + " stops)";
  result.classList.remove("hidden");
  startBtn.disabled = true;

  // Ask the browser to keep the screen on (works on most phones)
  try { wakeLock = await navigator.wakeLock.request("screen"); } catch (e) {}

  // This function runs every second
  tickTimer = setInterval(function () {
    const now = Date.now();
    const left = arrivalTime - now;

    // First warning, a few stations early
    if (!warned && stops > WARN_STOPS_BEFORE && now >= warnTime) {
      warned = true;
      beep();
      message.textContent = "⚠️ " + WARN_STOPS_BEFORE + " stations to go. Get ready!";
    }

    // Arrival
    if (left <= 0) {
      clearInterval(tickTimer);
      countdown.textContent = "00:00";
      countdown.classList.add("ringing");
      message.textContent = "🔔 WAKE UP! " + stations[to] + " is arriving!";
      startRinging();
      return;
    }

    // Show minutes:seconds
    const totalSec = Math.ceil(left / 1000);
    const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const sec = String(totalSec % 60).padStart(2, "0");
    countdown.textContent = min + ":" + sec;
  }, 1000);
});

stopBtn.addEventListener("click", stopEverything);

testBtn.addEventListener("click", function () {
  unlockAudio();
  beep();
  setTimeout(beep, 1000);
  setTimeout(beep, 2000);
});