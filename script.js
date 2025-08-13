// ⚠️ Replace with your key if calling OpenAI API directly:
const OPENAI_API_KEY = ""; // Leave empty to use offline list


// Offline fallback list
const professionalExcuses = [
  "I had an unexpected client emergency that required my immediate attention.",
  "My internet connection was down for several hours.",
  "I was caught up in back-to-back meetings and couldn’t step away.",
  "I had to deal with an urgent personal matter that couldn’t be postponed.",
  "There was a critical system outage that I was troubleshooting.",
  "I misunderstood the schedule and thought the meeting was tomorrow.",
  "A last-minute report deadline took priority unexpectedly.",
];

async function generateExcuses() {
  const category = document.getElementById("category").value;
  const details = document.getElementById("details").value.trim();

  let prompt = `Generate 3 believable but witty excuses for ${category}. Keep them short and funny.`;
  if (details) {
    if (details.toLowerCase().includes("alien abduction")) {
      prompt = `Generate 3 absurd sci-fi excuses involving aliens, UFOs, or time travel in a humorous way.`;
    } else {
      prompt += ` Include these details: "${details}".`;
    }
  }

  if (!OPENAI_API_KEY) {
    let excuses = [];
    if (category === "Work/Professional") {
      excuses = professionalExcuses;
    } else {
      excuses = [
        "My cat staged a protest on my laptop.",
        "I slipped into an alternate dimension temporarily.",
        "I was abducted by a flash mob of mimes.",
        "My time-travel experiment went wrong and I overshot Monday.",
        "I was kidnapped by coffee enthusiasts for ‘research purposes’."
      ];
    }
    showExcuses(excuses.sort(() => 0.5 - Math.random()).slice(0, 3));
    return;
  }

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.9,
        max_tokens: 150
      })
    });

    const data = await res.json();
    const textContent = data?.choices?.[0]?.message?.content || "";
    const excusesRaw = textContent.split("\n").filter(e => e.trim());
    const excuses = excusesRaw.map(e => e.replace(/^\d+\.\s*/, "").trim());
    showExcuses(excuses);
  } catch (err) {
    alert("Error generating excuses: " + err.message);
  }
}

function showExcuses(excuses) {
  const container = document.getElementById("results");
  container.innerHTML = "";
  excuses.forEach(text => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <p>${text}</p>
      <button onclick="copyToClipboard(\`${text.replace(/`/g, "\\`")}\`)">Copy</button>
      <button class="share-btn" onclick="shareWhatsApp('${encodeURIComponent(text)}')">WhatsApp</button>
    `;
    container.appendChild(card);
  });
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text);
  alert("Copied to clipboard!");
}

function shareWhatsApp(text) {
  window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
}
