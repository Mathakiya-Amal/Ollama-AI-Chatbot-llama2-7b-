const API = (window.API_URL || "http://127.0.0.1:5000") + "/api/chat";
const chatBody = document.getElementById("chatBody");
const input = document.getElementById("inputMsg");
const sendBtn = document.getElementById("sendBtn");
const tplUser = document.getElementById("tpl-user");
const tplBot = document.getElementById("tpl-bot");

function appendMessage(role, text){
  const tpl = role === "user" ? tplUser : tplBot;
  const node = tpl.content.cloneNode(true);
  node.querySelector(".text").textContent = text;
  chatBody.appendChild(node);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function appendTyping(){
  const tpl = tplBot.content.cloneNode(true);
  const el = tpl.querySelector(".text");
  el.innerHTML = '';
  const dots = document.createElement("div");
  dots.className = "typing";
  dots.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
  el.appendChild(dots);
  chatBody.appendChild(tpl);
  chatBody.scrollTop = chatBody.scrollHeight;
  return chatBody.lastElementChild;
}

async function send(){
  const message = input.value.trim();
  if(!message) return;
  // show user
  appendMessage("user", message);
  input.value = "";
  sendBtn.disabled = true;
  // show typing bubble
  const typingEl = appendTyping();

  try{
    const res = await fetch(API, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({session: "default", message})
    });
    const data = await res.json();
    // remove typing bubble
    typingEl.remove();

    const reply = data.reply || data.error || "No response";
    // animate typing of reply
    await typeText(reply);
  }catch(err){
    typingEl.remove();
    appendMessage("bot", "Error: " + err.message);
  }finally{
    sendBtn.disabled = false;
  }
}

async function typeText(text){
  const tpl = tplBot.content.cloneNode(true);
  const el = tpl.querySelector(".text");
  chatBody.appendChild(tpl);
  chatBody.scrollTop = chatBody.scrollHeight;
  // type one char at a time
  for(let i=0;i<text.length;i++){
    el.textContent = text.slice(0,i+1);
    chatBody.scrollTop = chatBody.scrollHeight;
    await new Promise(r=>setTimeout(r, 16 + Math.random()*8)); // speed jitter
  }
}

// send on Enter or button
input.addEventListener("keydown", (e)=>{ if(e.key==="Enter") send(); });
sendBtn.addEventListener("click", send);

// welcome message
appendMessage("bot", "Hi — I'm a local LLaMA2 assistant (llama2:7b). Ask me anything.");
