    const seedChannels = [
      { id: "general", name: "general", description: "The place for everything and nothing", symbol: "#", count: 3 },
      { id: "introductions", name: "introductions", description: "Meet the lovely humans here", symbol: "#", count: 0 },
      { id: "ideas", name: "ideas-and-builds", description: "Show what you're making and get inspired", symbol: "#", count: 0 },
      { id: "off-topic", name: "off-topic", description: "Side quests welcome", symbol: "#", count: 0 }
    ];
    const users = {
      nova: { name: "nova", initials: "NV", color: "linear-gradient(135deg,#f6a56c,#da6d91)" },
      kai: { name: "kai.codes", initials: "KC", color: "linear-gradient(135deg,#55cbb4,#4385d9)" },
      mika: { name: "mika", initials: "MK", color: "linear-gradient(135deg,#ffcb71,#ee8b55)" },
      you: { name: "youonline", initials: "YO", color: "linear-gradient(135deg,#d188ec,#7058d6)" }
    };
    const seedMessages = [
      { id: 1, channel: "general", author: "nova", time: "10:14 AM", text: "Morning, everyone! ☀️ I finally got around to setting up my little reading nook. It's dangerously cozy in here.", reactions: [{ emoji: "☀️", count: 3 }, { emoji: "🪴", count: 2 }] },
      { id: 2, channel: "general", author: "kai", time: "10:19 AM", text: "That sounds perfect. I spent the whole weekend making a tiny playlist app. The best part is the little cassette animation when you hit play 🎛️", reactions: [{ emoji: "✨", count: 4 }] },
      { id: 3, channel: "general", author: "mika", time: "10:22 AM", text: "A cassette animation?! That's such a good detail. You should drop a screenshot in #ideas-and-builds when you get a chance!", reactions: [{ emoji: "👀", count: 2 }, { emoji: "💜", count: 1 }] },
      { id: 4, channel: "general", author: "nova", time: "10:26 AM", text: "Seconded! Also, tiny detail appreciation is a very important community service.", reactions: [{ emoji: "💜", count: 5 }] },
      { id: 5, channel: "general", author: "kai", time: "10:31 AM", text: "You're both too kind 😭 I can share the repo later. Still polishing the mobile layout but it's getting there.", reactions: [{ emoji: "🙌", count: 2 }] },
      { id: 6, channel: "introductions", author: "mika", time: "Yesterday", text: "Hey folks! I'm Mika, a designer who likes making things for the web and collecting oddly specific playlists. Excited to be here ✨", reactions: [{ emoji: "👋", count: 4 }] },
      { id: 7, channel: "ideas", author: "kai", time: "Yesterday", text: "Weekend project: a tiny music player with a cassette animation. Built with plain CSS and a questionable amount of keyframes.", reactions: [{ emoji: "🎛️", count: 3 }, { emoji: "🔥", count: 2 }] },
      { id: 8, channel: "off-topic", author: "nova", time: "Yesterday", text: "Important question: what's the best snack to have within arm's reach during a long creative session?", reactions: [{ emoji: "🍿", count: 2 }] }
    ];
    const defaultDms = [
      { id: "nova", name: "nova", initials: "NV", color: "linear-gradient(135deg,#f6a56c,#da6d91)" },
      { id: "kai", name: "kai.codes", initials: "KC", color: "linear-gradient(135deg,#55cbb4,#4385d9)" },
      { id: "mika", name: "mika", initials: "MK", color: "linear-gradient(135deg,#ffcb71,#ee8b55)" }
    ];
    const state = {
      channels: load("orbit.channels", seedChannels),
      messages: load("orbit.messages", seedMessages),
      activeChannel: "general",
      dms: defaultDms,
      search: "",
      devMode: false,
      muted: false,
      notifications: true
    };
    let activeMediaStream = null;
    let activeMediaKind = null;
    let storageWarningShown = false;
    function warnStorageUnavailable() {
      if (storageWarningShown) return;
      storageWarningShown = true;
      window.setTimeout(() => toast("Browser storage is unavailable; changes won't be saved after reload"), 0);
    }
    function clone(value) {
      return JSON.parse(JSON.stringify(value));
    }
    function load(key, fallback) {
      try {
        const saved = window.localStorage.getItem(key);
        return saved ? JSON.parse(saved) : clone(fallback);
      } catch {
        warnStorageUnavailable();
        return clone(fallback);
      }
    }
    function persist() {
      try {
        window.localStorage.setItem("orbit.channels", JSON.stringify(state.channels));
        window.localStorage.setItem("orbit.messages", JSON.stringify(state.messages));
      } catch {
        warnStorageUnavailable();
      }
    }
    function escapeHTML(value) {
      return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
    }
    function formatText(text) {
      return escapeHTML(text).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\n/g, "<br>");
    }
    function renderSidebar() {
      const channelList = document.getElementById("channelList");
      channelList.innerHTML = state.channels.map(channel => `
        <button class="channel ${state.activeChannel === channel.id ? "active" : ""}" data-channel="${escapeHTML(channel.id)}">
          <span class="channel-symbol">${escapeHTML(channel.symbol)}</span><span class="channel-name">${escapeHTML(channel.name)}</span>
          ${channel.count ? `<span class="channel-count">${channel.count}</span>` : ""}
        </button>`).join("");
      document.getElementById("dmList").innerHTML = state.dms.map(dm => `
        <button class="channel dm-user" data-dm="${escapeHTML(dm.id)}">
          <span class="dm-avatar" style="background:${dm.color}">${escapeHTML(dm.initials)}</span><span class="channel-name">${escapeHTML(dm.name)}</span><i class="online-dot"></i>
        </button>`).join("");
      channelList.querySelectorAll("[data-channel]").forEach(button => button.addEventListener("click", () => selectChannel(button.dataset.channel)));
      document.getElementById("dmList").querySelectorAll("[data-dm]").forEach(button => button.addEventListener("click", () => selectDm(button.dataset.dm)));
    }
    function selectChannel(id) {
      const channel = state.channels.find(item => item.id === id);
      if (!channel) return;
      state.activeChannel = id;
      document.getElementById("currentSymbol").textContent = channel.symbol;
      document.getElementById("currentChannel").textContent = channel.name;
      document.getElementById("channelDescription").textContent = channel.description;
      document.getElementById("messageInput").placeholder = `Message ${channel.symbol}${channel.name}`;
      document.getElementById("workspaceTitle").textContent = "The Commons";
      renderSidebar();
      renderMessages();
    }
    function selectDm(id) {
      const dm = state.dms.find(item => item.id === id);
      if (!dm) return;
      toast(`Direct messages with ${dm.name} are coming soon`);
    }
    function renderMessages() {
      const container = document.getElementById("messages");
      const channel = state.channels.find(item => item.id === state.activeChannel);
      const filtered = state.messages.filter(message => message.channel === state.activeChannel &&
        (!state.search || `${message.text} ${users[message.author]?.name || message.author}`.toLowerCase().includes(state.search.toLowerCase())));
      const welcome = state.activeChannel === "general" && !state.search ? `
        <section class="welcome-card">
          <div class="welcome-kicker">✦ &nbsp; A community, made for you</div>
          <h1>Good things happen here.</h1>
          <p>Meet curious people, trade ideas, share the little things you're making, and make yourself at home.</p>
          <div class="welcome-tags"><span>✦ Friendly humans</span><span>⌘ Creative projects</span><span>☼ Zero pressure</span></div>
        </section><div class="day-divider">Today</div>` : "";
      const messageMarkup = filtered.map(message => {
        const author = users[message.author] || users.you;
        const reactions = message.reactions || [];
        return `<article class="message" data-message="${message.id}">
          <div class="message-avatar" style="background:${author.color}">${escapeHTML(author.initials)}</div>
          <div class="message-content"><div class="message-meta"><span class="message-author">${escapeHTML(author.name)}</span><time class="message-time">${escapeHTML(message.time)}</time></div>
          <div class="message-text">${formatText(message.text)}</div>
          ${reactions.length ? `<div class="message-actions">${reactions.map((reaction, index) => `<button class="reaction" data-react="${message.id}:${index}">${escapeHTML(reaction.emoji)} <span>${reaction.count}</span></button>`).join("")}<button class="reaction" data-add-reaction="${message.id}" title="Add reaction">＋</button></div>` : `<div class="message-actions"><button class="reaction" data-add-reaction="${message.id}" title="Add reaction">＋ Add reaction</button></div>`}
          </div></article>`;
      }).join("");
      container.innerHTML = `${welcome}${messageMarkup || `<div class="empty-state">${state.search ? "No messages match your search." : `It's quiet in #${escapeHTML(channel?.name || "channel")} — start the conversation.`}</div>`}`;
      container.querySelectorAll("[data-react]").forEach(button => button.addEventListener("click", () => toggleReaction(button.dataset.react)));
      container.querySelectorAll("[data-add-reaction]").forEach(button => button.addEventListener("click", () => addReaction(button.dataset.addReaction)));
      container.scrollTop = container.scrollHeight;
    }
    function toggleReaction(encoded) {
      const [id, index] = encoded.split(":");
      const message = state.messages.find(item => item.id === Number(id));
      const reaction = message?.reactions?.[Number(index)];
      if (!reaction) return;
      reaction.count += reaction.selected ? -1 : 1;
      reaction.selected = !reaction.selected;
      persist();
      renderMessages();
    }
    function addReaction(id) {
      const message = state.messages.find(item => item.id === Number(id));
      if (!message) return;
      const existing = message.reactions?.find(reaction => reaction.emoji === "💜");
      if (existing) { existing.count++; existing.selected = true; }
      else { message.reactions = [...(message.reactions || []), { emoji: "💜", count: 1, selected: true }]; }
      persist();
      renderMessages();
    }
    function toast(message) {
      const root = document.getElementById("toastRoot");
      root.innerHTML = `<div class="toast">${escapeHTML(message)}</div>`;
      window.setTimeout(() => { root.innerHTML = ""; }, 2400);
    }
    function stopMedia() {
      if (activeMediaStream) activeMediaStream.getTracks().forEach(track => track.stop());
      activeMediaStream = null;
      activeMediaKind = null;
      document.getElementById("mediaPreview").srcObject = null;
      document.getElementById("mediaDock").hidden = true;
      document.getElementById("screenShareButton").classList.remove("active");
      document.getElementById("cameraButton").classList.remove("active");
    }
    async function startMedia(kind) {
      if (activeMediaKind === kind) { stopMedia(); return; }
      const captureMethod = kind === "screen" ? navigator.mediaDevices?.getDisplayMedia : navigator.mediaDevices?.getUserMedia;
      if (!captureMethod) {
        toast("Screen and camera capture require a supported browser on HTTPS or localhost");
        return;
      }
      try {
        const stream = kind === "screen"
          ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false })
          : await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        stopMedia();
        activeMediaStream = stream;
        activeMediaKind = kind;
        document.getElementById("mediaPreview").srcObject = stream;
        document.getElementById("mediaDock").hidden = false;
        document.getElementById("mediaStatus").textContent = kind === "screen" ? "Screen sharing preview" : "Camera preview";
        document.getElementById(kind === "screen" ? "screenShareButton" : "cameraButton").classList.add("active");
        stream.getVideoTracks()[0]?.addEventListener("ended", stopMedia, { once: true });
      } catch (error) {
        if (error.name === "NotAllowedError" || error.name === "AbortError") {
          toast("Capture was cancelled or permission was denied");
        } else {
          toast(`Could not start ${kind === "screen" ? "screen sharing" : "camera"}: ${error.message}`);
        }
      }
    }
    function submitMessage(event) {
      event.preventDefault();
      const input = document.getElementById("messageInput");
      const text = input.value.trim();
      if (!text) return;
      state.messages.push({ id: Date.now(), channel: state.activeChannel, author: "you", time: new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).format(new Date()), text, reactions: [] });
      input.value = "";
      input.style.height = "auto";
      persist();
      renderMessages();
    }
    function closeOverlay() { document.getElementById("overlayRoot").innerHTML = ""; }
    function showModal(title, copy, content, actions) {
      document.getElementById("overlayRoot").innerHTML = `<div class="modal-backdrop" data-backdrop><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <div class="modal-top"><h2 id="modalTitle">${title}</h2><button class="icon-button" data-close aria-label="Close dialog">✕</button></div>
        <p class="modal-copy">${copy}</p>${content}${actions}</section></div>`;
      document.querySelector("[data-close]").addEventListener("click", closeOverlay);
      document.querySelector("[data-backdrop]").addEventListener("click", event => { if (event.target.dataset.backdrop !== undefined) closeOverlay(); });
      document.addEventListener("keydown", handleEscape, { once: true });
    }
    function handleEscape(event) { if (event.key === "Escape") closeOverlay(); }
    function helperReply(question) {
      const text = question.toLowerCase();
      const channelNames = state.channels.map(channel => `#${channel.name}`).join(", ");
      if (/screen|camera|video|share/.test(text)) {
        return "Use the screen-share or camera buttons in the top bar. Your browser will ask permission and show a local preview only; it is not broadcast to other people.";
      }
      if (/developer|dev mode|passcode|password/.test(text)) {
        return "Open Dev mode in the top bar and enter 8126. This is a demo-only passcode, not secure authentication.";
      }
      if (/channel|community|room/.test(text)) {
        return `Your available channels are ${channelNames}. Use the + beside Text channels to add one.`;
      }
      if (/search|find/.test(text)) {
        return "Type into Search messages in the top bar to filter messages in the current channel.";
      }
      if (/react|emoji/.test(text)) {
        return "Use the reaction chips under a message, or the + Add reaction button. The smiley beside the composer inserts a wave into your draft.";
      }
      if (/message|send|post|chat/.test(text)) {
        return "Write in the message box at the bottom and press Enter to send. Use Shift + Enter to add a line break.";
      }
      return `I can help with channels, messages, search, reactions, camera/screen previews, and developer mode. There are ${state.channels.length} channels and ${state.messages.length} messages in this local demo.`;
    }
    function openAIHelper() {
      showModal("Orbit AI helper", "Ask about using Orbit or try one of the suggestions.", `
        <div class="assistant-notice"><strong>Local preview:</strong> built-in help only. No AI model is connected, and nothing you type is sent anywhere.</div>
        <div class="assistant-chat" id="assistantChat" aria-live="polite"><div class="assistant-bubble reply">Hi! I can help you find your way around this chat prototype.</div></div>
        <div class="assistant-suggestions">
          <button type="button" class="assistant-suggestion" data-question="How do I share my screen?">Share my screen</button>
          <button type="button" class="assistant-suggestion" data-question="How do I add a channel?">Add a channel</button>
          <button type="button" class="assistant-suggestion" data-question="How do I use developer mode?">Developer mode</button>
        </div>
        <form class="assistant-form" id="assistantForm"><input class="modal-input" id="assistantInput" aria-label="Ask the helper" placeholder="Ask a question..." autocomplete="off"><button class="btn primary" type="submit">Ask</button></form>`, "");
      const chat = document.getElementById("assistantChat");
      const input = document.getElementById("assistantInput");
      function sendQuestion(question) {
        const prompt = question.trim();
        if (!prompt) return;
        const userBubble = document.createElement("div");
        userBubble.className = "assistant-bubble user";
        userBubble.textContent = prompt;
        chat.appendChild(userBubble);
        const replyBubble = document.createElement("div");
        replyBubble.className = "assistant-bubble reply";
        replyBubble.textContent = helperReply(prompt);
        chat.appendChild(replyBubble);
        chat.scrollTop = chat.scrollHeight;
        input.value = "";
      }
      document.getElementById("assistantForm").addEventListener("submit", event => {
        event.preventDefault();
        sendQuestion(input.value);
        input.focus();
      });
      document.querySelectorAll(".assistant-suggestion").forEach(button => button.addEventListener("click", () => sendQuestion(button.dataset.question)));
      input.focus();
    }
    function requestDevMode() {
      if (state.devMode) { openDevPanel(); return; }
      showModal("Unlock developer mode", "Enter your developer passcode to open the local diagnostics panel.", `
        <label class="modal-label" for="devPassword">PASSCODE</label><input class="modal-input" id="devPassword" type="password" inputmode="numeric" autocomplete="off" placeholder="Enter passcode" aria-label="Developer passcode">
        <div class="modal-error" id="devError"></div>`,
        `<div class="modal-actions"><button class="btn" data-cancel>Cancel</button><button class="btn primary" id="unlockDev">Unlock</button></div>`);
      const input = document.getElementById("devPassword");
      const unlock = () => {
        if (input.value === "8126") {
          state.devMode = true;
          closeOverlay();
          openDevPanel();
        } else {
          document.getElementById("devError").textContent = "That passcode didn't match. Try again.";
          input.value = "";
          input.focus();
        }
      };
      document.getElementById("unlockDev").addEventListener("click", unlock);
      document.querySelector("[data-cancel]").addEventListener("click", closeOverlay);
      input.addEventListener("keydown", event => { if (event.key === "Enter") unlock(); });
      input.focus();
    }
    function openDevPanel() {
      const channelCount = state.channels.length;
      const messageCount = state.messages.length;
      showModal("Developer console", "Local app diagnostics and quick actions. Changes stay in this browser.", `
        <div class="dev-badge">● DEV MODE ACTIVE</div>
        <div class="dev-grid"><div class="dev-stat"><small>Channels</small><strong>${channelCount}</strong></div><div class="dev-stat"><small>Messages</small><strong>${messageCount}</strong></div><div class="dev-stat"><small>Storage</small><strong>Local</strong></div></div>
        <div class="dev-log"><div><span class="ok">[ready]</span> Orbit client initialized</div><div><span class="ok">[ready]</span> Local storage available</div><div><span class="info">[info]</span> Active channel: #${escapeHTML(state.channels.find(item => item.id === state.activeChannel)?.name || "unknown")}</div><div><span class="info">[info]</span> No server connection configured</div></div>`,
        `<div class="modal-actions" style="margin-top:14px"><button class="btn" id="lockDev">Lock dev mode</button><button class="btn" id="copyDiagnostics">Copy diagnostics</button><button class="btn primary" data-close>Done</button></div>`);
      document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", closeOverlay));
      document.getElementById("lockDev").addEventListener("click", () => { state.devMode = false; closeOverlay(); toast("Developer mode locked"); });
      document.getElementById("copyDiagnostics").addEventListener("click", async () => {
        const diagnostics = JSON.stringify({ app: "Orbit", channels: state.channels.length, messages: state.messages.length, activeChannel: state.activeChannel, storage: "local" }, null, 2);
        try { await navigator.clipboard.writeText(diagnostics); toast("Diagnostics copied"); }
        catch { toast("Clipboard access isn't available here"); }
      });
    }
    document.getElementById("messageForm").addEventListener("submit", submitMessage);
    document.getElementById("messageInput").addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); document.getElementById("messageForm").requestSubmit(); }
    });
    document.getElementById("messageInput").addEventListener("input", event => {
      event.target.style.height = "auto";
      event.target.style.height = `${Math.min(event.target.scrollHeight, 110)}px`;
    });
    document.getElementById("searchInput").addEventListener("input", event => { state.search = event.target.value.trim(); renderMessages(); });
    document.getElementById("devModeButton").addEventListener("click", requestDevMode);
    document.getElementById("aiHelperButton").addEventListener("click", openAIHelper);
    document.getElementById("addChannel").addEventListener("click", () => {
      const name = window.prompt("Name your new text channel");
      if (!name?.trim()) return;
      const normalized = name.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
      if (!normalized) { toast("Choose a channel name with letters or numbers"); return; }
      if (state.channels.some(channel => channel.id === normalized)) { toast("That channel already exists"); return; }
      state.channels.push({ id: normalized, name: normalized, description: `A new space for ${normalized.replace(/-/g, " ")}`, symbol: "#", count: 0 });
      persist();
      selectChannel(normalized);
      toast(`Created #${normalized}`);
    });
    document.getElementById("addServer").addEventListener("click", () => toast("Community creation is coming soon"));
    document.getElementById("inviteButton").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(window.location.href); toast("Invite link copied"); }
      catch { toast("Invite link: share this page with a friend"); }
    });
    document.getElementById("addDm").addEventListener("click", () => toast("New direct messages are coming soon"));
    document.getElementById("muteButton").addEventListener("click", event => {
      state.muted = !state.muted;
      event.currentTarget.title = state.muted ? "Unmute" : "Toggle mute";
      toast(state.muted ? "You are muted" : "You are unmuted");
    });
    document.getElementById("notificationsButton").addEventListener("click", () => {
      state.notifications = !state.notifications;
      toast(state.notifications ? "Notifications enabled" : "Notifications paused");
    });
    document.getElementById("pinButton").addEventListener("click", () => toast("No pinned messages yet"));
    document.getElementById("screenShareButton").addEventListener("click", () => startMedia("screen"));
    document.getElementById("cameraButton").addEventListener("click", () => startMedia("camera"));
    document.getElementById("stopMediaButton").addEventListener("click", stopMedia);
    document.getElementById("settingsButton").addEventListener("click", () => toast("Settings are coming soon"));
    document.getElementById("emojiButton").addEventListener("click", () => {
      const input = document.getElementById("messageInput");
      input.value += " 👋";
      input.focus();
      input.dispatchEvent(new Event("input"));
    });
    document.getElementById("attachButton").addEventListener("click", () => toast("File sharing is coming soon"));
    document.getElementById("themeToggle").addEventListener("click", () => {
      document.body.classList.toggle("light-mode");
      try {
        window.localStorage.setItem("orbit.lightMode", document.body.classList.contains("light-mode"));
      } catch {
        warnStorageUnavailable();
      }
    });
    try {
      if (window.localStorage.getItem("orbit.lightMode") === "true") document.body.classList.add("light-mode");
    } catch {
      warnStorageUnavailable();
    }
    renderSidebar();
    selectChannel(state.activeChannel);
