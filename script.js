const timeElement = document.querySelector("#currentTime");
const dateElement = document.querySelector("#currentDate");
const greetingElement = document.querySelector("#greeting");
const orbStage = document.querySelector("#orbStage");
const voiceLabel = document.querySelector("#voiceLabel");
const commandView = document.querySelector("#commandView");
const conversationView = document.querySelector("#conversationView");
const chat = document.querySelector("#chat");
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");

function formatDate(date) {
  const parts = date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).toUpperCase();
  dateElement.textContent = parts;
}

function refreshClock() {
  const now = new Date();
  timeElement.textContent = now.toLocaleTimeString("en-GB", { hour12: false });
  formatDate(now);
  const hour = now.getHours();
  greetingElement.textContent = `${hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}, Sir`;
}

refreshClock();
setInterval(refreshClock, 1000);

function switchView(view) {
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === view));
  const conversationMode = view === "conversations";
  commandView.hidden = conversationMode;
  conversationView.hidden = !conversationMode;
}

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => switchView(item.dataset.view));
});

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = `message ${sender}`;
  const meta = document.createElement("div");
  meta.className = "message-meta";
  meta.textContent = sender === "user" ? "SIR" : "JARVIS";
  const body = document.createElement("div");
  body.className = "message-body";
  body.textContent = text;
  message.append(meta, body);
  chat.append(message);
  chat.scrollTop = chat.scrollHeight;
}

function jarvisResponse(prompt) {
  const text = prompt.toLowerCase();
  if (text.includes("diagnostic")) return "System diagnostic complete. Neural engine, memory allocation, and network links are all operating within optimal parameters.";
  if (text.includes("schedule") || text.includes("briefing")) return "Your next engagement is at 14:30: Executive review in Conference Room 4. You have two additional appointments scheduled for later today.";
  if (text.includes("meeting")) return "I've prepared a meeting outline. The Executive review covers the quarterly systems report, infrastructure expansion, and final approval for the current operational plan.";
  if (text.includes("news")) return "No priority alerts detected. Market activity is stable, and there are no critical developments requiring immediate attention.";
  return "At your service, Sir. I've processed your request and am ready to assist with the next step.";
}

function sendPrompt(prompt) {
  switchView("conversations");
  addMessage(prompt, "user");
  chatInput.value = "";
  window.setTimeout(() => addMessage(jarvisResponse(prompt), "jarvis"), 550);
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const prompt = chatInput.value.trim();
  if (prompt) sendPrompt(prompt);
});

document.querySelectorAll(".quick-actions button").forEach((button) => {
  button.addEventListener("click", () => sendPrompt(button.dataset.prompt));
});

document.querySelector("#newConversation").addEventListener("click", () => {
  chat.innerHTML = "";
  chatInput.focus();
});

let recognition;
if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-US";
  recognition.addEventListener("result", (event) => {
    const transcript = event.results[0][0].transcript;
    sendPrompt(transcript);
  });
  recognition.addEventListener("end", () => {
    orbStage.classList.remove("listening");
    voiceLabel.textContent = "TAP TO SPEAK";
  });
}

orbStage.addEventListener("click", () => {
  if (!recognition) {
    orbStage.classList.add("listening");
    voiceLabel.textContent = "VOICE UNAVAILABLE";
    window.setTimeout(() => {
      orbStage.classList.remove("listening");
      voiceLabel.textContent = "TAP TO SPEAK";
      switchView("conversations");
      chatInput.focus();
    }, 900);
    return;
  }
  orbStage.classList.add("listening");
  voiceLabel.textContent = "LISTENING";
  recognition.start();
});

document.querySelector("#soundToggle").addEventListener("click", (event) => {
  event.currentTarget.classList.toggle("muted");
  event.currentTarget.style.opacity = event.currentTarget.classList.contains("muted") ? ".35" : "1";
});
