const QUOTE_API_URL = "https://dummyjson.com/quotes/random";
const JOKE_API_URL = "https://official-joke-api.appspot.com/random_joke";

const FALLBACK_QUOTES = [
  { quote: "Not all those who wander are lost.", author: "J. R. R. Tolkien" },
  { quote: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { quote: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { quote: "Code is like humor. When you have to explain it, it’s bad.", author: "Cory House" }
];

const FALLBACK_JOKES = [
  {
    text: "Why do programmers prefer dark mode? Because light attracts bugs.",
    label: "Joke · Programming"
  },
  {
    text: "I told my wife she was drawing her eyebrows too high. She looked surprised.",
    label: "Joke · General"
  },
  {
    text: "Why don’t scientists trust atoms? Because they make up everything.",
    label: "Joke · Science"
  },
  {
    text: "Parallel lines have so much in common. It’s a shame they’ll never meet.",
    label: "Joke · Math"
  }
];

const quoteEl = document.getElementById("quote");
const authorEl = document.getElementById("author");
const quoteBtn = document.getElementById("quote-btn");
const jokeBtn = document.getElementById("joke-btn");

let lastRequestId = 0;

function renderContent({ text, label }) {
  quoteEl.textContent = text;
  authorEl.textContent = label;
}

function pickRandom(items, currentText) {
  const candidates = items.filter((item) => (item.quote || item.text) !== currentText);
  const pool = candidates.length > 0 ? candidates : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

function triggerAnim(el, className) {
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

async function loadQuote() {
  const requestId = ++lastRequestId;
  quoteEl.classList.add("loading");
  triggerAnim(quoteBtn, "spin");

  try {
    const response = await fetch(QUOTE_API_URL);
    if (!response.ok) throw new Error("Quote API error");

    const data = await response.json();
    if (requestId !== lastRequestId) return;

    renderContent({
      text: data.quote,
      label: data.author || "Unknown"
    });
  } catch {
    if (requestId !== lastRequestId) return;
    const fallback = pickRandom(FALLBACK_QUOTES, quoteEl.textContent);
    renderContent({
      text: fallback.quote,
      label: fallback.author
    });
  } finally {
    if (requestId === lastRequestId) {
      quoteEl.classList.remove("loading");
    }
  }
}

async function loadJoke() {
  const requestId = ++lastRequestId;
  quoteEl.classList.add("loading");
  triggerAnim(jokeBtn, "pulse");

  try {
    const response = await fetch(JOKE_API_URL);
    if (!response.ok) throw new Error("Joke API error");

    const data = await response.json();
    if (requestId !== lastRequestId) return;

    renderContent({
      text: `${data.setup} — ${data.punchline}`,
      label: `Joke · ${data.type || "Random"}`
    });
  } catch {
    if (requestId !== lastRequestId) return;
    const fallback = pickRandom(FALLBACK_JOKES, quoteEl.textContent);
    renderContent(fallback);
  } finally {
    if (requestId === lastRequestId) {
      quoteEl.classList.remove("loading");
    }
  }
}

quoteBtn.addEventListener("click", loadQuote);
jokeBtn.addEventListener("click", loadJoke);

document.addEventListener("keydown", (event) => {
  if (event.code === "Space" && document.activeElement.tagName !== "BUTTON") {
    event.preventDefault();
    loadQuote();
  }
});