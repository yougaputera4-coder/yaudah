document.addEventListener("DOMContentLoaded", () => {
    const chatBox = document.getElementById("chat-box");
    const userInput = document.getElementById("user-input");
    const sendBtn = document.getElementById("send-btn");
    const themeToggle = document.getElementById("theme-toggle");
    const datetimeDisplay = document.getElementById("datetime-display");

    let isBotTyping = false;

    // --- 1. Jam dan Tanggal Realtime ---
    function updateDateTime() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
        const dateString = now.toLocaleDateString('id-ID', options);
        const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        datetimeDisplay.textContent = `${dateString} | ${timeString}`;
    }
    setInterval(updateDateTime, 1000);
    updateDateTime();

    // --- 2. Dark Mode Toggle ---
    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const icon = themeToggle.querySelector("i");
        if (document.body.classList.contains("dark-mode")) {
            icon.classList.remove("fa-moon");
            icon.classList.add("fa-sun");
        } else {
            icon.classList.remove("fa-sun");
            icon.classList.add("fa-moon");
        }
    });

    // --- 3. Logika Utama Chatbot ---

    // Menyapa saat pertama kali dibuka
    setTimeout(() => {
        botReply("Assalamu'alaikum, selamat datang di Chatbot REMAS. Ada yang bisa saya bantu?", true);
    }, 500);

    // Event Listener untuk mengirim pesan
    sendBtn.addEventListener("click", handleSend);
    userInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") handleSend();
    });

    function handleSend() {
        const text = userInput.value.trim();
        if (text === "" || isBotTyping) return;

        appendMessage(text, "user");
        userInput.value = "";
        
        // Disable input sementara bot membalas
        isBotTyping = true;
        sendBtn.disabled = true;

        showTypingIndicator();

        // Jeda waktu untuk efek loading (1-2 detik)
        setTimeout(() => {
            removeTypingIndicator();
            const response = getBotResponse(text.toLowerCase());
            botReply(response);
        }, 1200);
    }

    // Fungsi global agar tombol cepat bisa memanggil fungsi ini
    window.sendQuickReply = function(text) {
        if (isBotTyping) return;
        appendMessage(text, "user");
        
        isBotTyping = true;
        sendBtn.disabled = true;
        showTypingIndicator();

        setTimeout(() => {
            removeTypingIndicator();
            const response = getBotResponse(text.toLowerCase());
            botReply(response);
        }, 1000);
    };

    // --- 4. Database Keyword FAQ Otomatis ---
    function getBotResponse(input) {
        // Cek pengurus
        if (input.includes("ketua umum") || input.includes("siapa ketua") || input.includes("kontak ketua")) {
            return "Ketua Umum REMAS: 30393838";
        }
        if (input.includes("sekretaris")) {
            return "Sekretaris REMAS: 03393838";
        }
        if (input.includes("bendahara") && !input.includes("donasi")) {
            return "Bendahara REMAS: 082838383";
        }
        if (input.includes("pengurus") || input.includes("kontak")) {
            return "Daftar Kontak Pengurus REMAS:<br>- Ketua Umum: 30393838<br>- Sekretaris: 03393838<br>- Bendahara: 082838383";
        }

        // Cek Kegiatan
        if (input.includes("kegiatan") || input.includes("agenda") || input.includes("acara")) {
            return "Kegiatan yang akan datang adalah penyembelihan hewan qurban di sekolah yang jatuh pada tanggal 28 Mei.";
        }

        // Cek Donasi
        if (input.includes("donasi") || input.includes("infaq") || input.includes("sedekah")) {
            return "Untuk donasi dapat dilakukan melalui Bendahara REMAS di nomor 082838383.";
        }
        
        // Salam
        if (input.includes("assalamu") || input.includes("salam") || input.includes("halo") || input.includes("hai")) {
            return "Wa'alaikumsalam warahmatullahi wabarakatuh. Ada yang ingin ditanyakan seputar REMAS?";
        }

        // Default Balasan jika tidak dikenali
        return "Mohon maaf, saya belum memahami pertanyaan tersebut. Anda bisa bertanya tentang: <b>Pengurus</b>, <b>Kegiatan</b>, atau <b>Donasi</b>.";
    }

    // --- 5. Fungsi Manipulasi DOM (UI Chat) ---
    function appendMessage(text, sender) {
        const msgDiv = document.createElement("div");
        msgDiv.classList.add("message", sender === "user" ? "user-msg" : "bot-msg");
        msgDiv.innerHTML = text;
        chatBox.appendChild(msgDiv);
        scrollToBottom();
    }

    function showTypingIndicator() {
        const typingDiv = document.createElement("div");
        typingDiv.classList.add("typing-indicator");
        typingDiv.id = "typing-indicator";
        typingDiv.innerHTML = `<div class="dot"></div><div class="dot"></div><div class="dot"></div>`;
        chatBox.appendChild(typingDiv);
        scrollToBottom();
    }

    function removeTypingIndicator() {
        const typingDiv = document.getElementById("typing-indicator");
        if (typingDiv) {
            typingDiv.remove();
        }
    }

    // Efek mengetik (Typing Effect) untuk pesan bot
    function botReply(text, isInitialGreeting = false) {
        const msgDiv = document.createElement("div");
        msgDiv.classList.add("message", "bot-msg");
        chatBox.appendChild(msgDiv);
        
        // Karena kita memakai tag HTML (seperti <br> atau <b>), kita harus handle ketikan dengan hati-hati.
        // Untuk amannya dan menjaga formatting HTML, kita akan menggunakan efek ketik per kata atau blok, 
        // namun di sini kita sediakan manipulasi karakter dengan mensimulasikan delay.
        
        let i = 0;
        let speed = 25; // Kecepatan ketik (ms)
        
        // Jika ada tag HTML, langsung tampilkan untuk menghindari glitch pada elemen HTML
        if(text.includes("<br>") || text.includes("<b>")) {
            msgDiv.innerHTML = text;
            finishTyping();
        } else {
            msgDiv.innerHTML = "";
            function typeWriter() {
                if (i < text.length) {
                    msgDiv.innerHTML += text.charAt(i);
                    i++;
                    scrollToBottom();
                    setTimeout(typeWriter, speed);
                } else {
                    finishTyping();
                }
            }
            typeWriter();
        }

        function finishTyping() {
            scrollToBottom();
            isBotTyping = false;
            sendBtn.disabled = false;
            if (!isInitialGreeting) {
                userInput.focus();
            }
        }
    }

    function scrollToBottom() {
        chatBox.scrollTop = chatBox.scrollHeight;
    }
});