 <script>
    function toggleModal() {
      const m = document.getElementById('modal');
      m.style.display = m.style.display === 'flex' ? 'none' : 'flex';
    }
    function clearChat() {
      document.getElementById('chat-box').innerHTML = '<div class="msg">New chat started.</div>';
    }
    function sendMessage() {
      const input = document.getElementById('user-input');
      if (!input.value.trim()) return;
      const box = document.getElementById('chat-box');
      box.innerHTML += `<div class="msg user">${input.value}</div>`;
      const tone = document.getElementById('personality').value;
      const lang = document.getElementById('lang').value;
      setTimeout(() => {
        box.innerHTML += `<div class="msg">[${tone} | ${lang}]: Connect an AI API key to generate live answers!</div>`;
        box.scrollTop = box.scrollHeight;
      }, 400);
      input.value = '';
    }
  </script>