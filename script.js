const DAFTAR_INTENT = {
  whatsapp: "whatsapp://app",
  wa: "whatsapp://app",
  youtube:
    "intent://www.youtube.com/#Intent;package=com.google.android.youtube;scheme=https;end",
  yt:
    "intent://www.youtube.com/#Intent;package=com.google.android.youtube;scheme=https;end",
  instagram:
    "intent://instagram.com/#Intent;package=com.instagram.android;scheme=https;end",
  ig:
    "intent://instagram.com/#Intent;package=com.instagram.android;scheme=https;end",
  tiktok:
    "intent://www.tiktok.com/#Intent;package=com.zhiliaoapp.musically;scheme=https;end",
  telegram: "tg://resolve",
  spotify: "spotify:",
  gmail: "googlegmail://",
  "google maps":
    "intent://maps.google.com/#Intent;package=com.google.android.apps.maps;scheme=https;end",
  maps: "geo:0,0?q=",
  kamera: "intent:#Intent;action=android.media.action.IMAGE_CAPTURE;end",
  pengaturan: "intent:#Intent;action=android.settings.SETTINGS;end",
  telepon: "tel:"
};

let autoListenAktif = false;
let sedangMendengar = false;
let sedangBerbicara = false;
let recognition = null;
let timerRestartSuara = null;

function setStatus(teks) {
  const statusEl =
    document.getElementById("statusText") ||
    document.querySelector(".status-text, #status");
  if (statusEl) {
    statusEl.textContent = teks;
  }
}

function bersihkanTimerRestart() {
  if (timerRestartSuara) {
    clearTimeout(timerRestartSuara);
    timerRestartSuara = null;
  }
}

function jadwalkanDengarUlang(jedaMs = 600) {
  bersihkanTimerRestart();
  if (!autoListenAktif || sedangBerbicara || sedangMendengar) return;

  timerRestartSuara = setTimeout(() => {
    mulaiMendengarAman();
  }, jedaMs);
}

function mulaiMendengarAman() {
  bersihkanTimerRestart();
  if (!recognition || sedangBerbicara || sedangMendengar) {
    return;
  }
  try {
    recognition.start();
  } catch (err) {
    if (err && err.name !== "InvalidStateError") {
      console.warn("Tidak dapat memulai pengenalan suara:", err);
    }
    if (autoListenAktif) {
      jadwalkanDengarUlang(1200);
    }
  }
}

function beriRespon(teks) {
  bersihkanTimerRestart();
  setStatus("JARVIS sedang berbicara...");

  if ("speechSynthesis" in window) {
    sedangBerbicara = true;
    if (recognition && sedangMendengar) {
      try {
        recognition.stop();
      } catch (err) {
        console.warn("Gagal menghentikan recognition saat bicara:", err);
      }
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(teks);
    utter.lang = "id-ID";

    const selesaiBicara = () => {
      sedangBerbicara = false;
      setStatus("JARVIS siap menerima perintah...");
      if (autoListenAktif) {
        jadwalkanDengarUlang(600);
      }
    };

    utter.onend = selesaiBicara;
    utter.onerror = selesaiBicara;
    window.speechSynthesis.speak(utter);
  } else {
    sedangBerbicara = false;
    setStatus("JARVIS siap menerima perintah...");
    if (autoListenAktif) {
      jadwalkanDengarUlang(600);
    }
  }
}

function tambahPesanChat(pengirim, teks) {
  const wadahChat =
    document.getElementById("jarvisConversation") ||
    document.querySelector(".conversation-list, .conversation, #conversation");

  if (wadahChat) {
    const baris = document.createElement("div");
    baris.className = pengirim === "ANDA" ? "msg-user" : "msg-jarvis";
    baris.textContent = `${pengirim}: ${teks}`;
    wadahChat.appendChild(baris);
    wadahChat.scrollTop = wadahChat.scrollHeight;
  }
}

function formatJamSekarang() {
  const sekarang = new Date();
  const jam = String(sekarang.getHours()).padStart(2, "0");
  const menit = String(sekarang.getMinutes()).padStart(2, "0");
  return `${jam}.${menit}`;
}

function formatTanggalSekarang() {
  const sekarang = new Date();
  return sekarang.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function bukaMapsDenganLokasi(lokasi) {
  const tujuan = (lokasi || "").trim();
  if (!tujuan) {
    window.location.href =
      "intent://maps.google.com/#Intent;package=com.google.android.apps.maps;scheme=https;end";
    return;
  }
  window.location.href = `geo:0,0?q=${encodeURIComponent(tujuan)}`;
}

function jalankanPerintahIntent(inputMentah) {
  const perintah = inputMentah.toLowerCase().trim();
  if (!perintah) return false;

  if (
    perintah === "jam" ||
    perintah === "jam berapa" ||
    perintah === "jam berapa sekarang" ||
    perintah.includes("jam sekarang") ||
    perintah.includes("pukul berapa")
  ) {
    const balasanJam = `Sekarang pukul ${formatJamSekarang()}.`;
    tambahPesanChat("JARVIS", balasanJam);
    beriRespon(balasanJam);
    return true;
  }

  if (
    perintah === "tanggal" ||
    perintah === "hari apa" ||
    perintah === "hari ini tanggal berapa" ||
    perintah.includes("tanggal berapa") ||
    perintah.includes("tanggal hari ini")
  ) {
    const balasanTanggal = `Hari ini ${formatTanggalSekarang()}.`;
    tambahPesanChat("JARVIS", balasanTanggal);
    beriRespon(balasanTanggal);
    return true;
  }

  if (
    perintah.startsWith("buka google maps ") ||
    perintah.startsWith("buka maps ")
  ) {
    const lokasi = perintah
      .replace(/^buka\s+google\s+maps\s+/i, "")
      .replace(/^buka\s+maps\s+/i, "")
      .trim();
    const balasanMaps = lokasi
      ? `Membuka Google Maps untuk ${lokasi}...`
      : "Membuka Google Maps...";
    tambahPesanChat("JARVIS", balasanMaps);
    beriRespon(balasanMaps);
    bukaMapsDenganLokasi(lokasi);
    return true;
  }

  if (perintah.startsWith("buka ")) {
    const target = perintah.replace(/^buka\s+/, "").trim();
    const uri = DAFTAR_INTENT[target];

    if (uri) {
      const balasan = `Membuka ${target}...`;
      tambahPesanChat("JARVIS", balasan);
      beriRespon(balasan);
      window.location.href = uri;
      return true;
    }

    const balasanCari = `Mencari ${target} di Google...`;
    tambahPesanChat("JARVIS", balasanCari);
    beriRespon(balasanCari);
    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(target)}`,
      "_blank",
      "noopener,noreferrer"
    );
    return true;
  }

  if (perintah.startsWith("kirim wa ke ")) {
    const sisa = inputMentah.trim().slice("kirim wa ke ".length).trim();
    const bagian = sisa.split(/\s+/);
    const nomor = (bagian[0] || "").replace(/[^0-9]/g, "");
    const pesan = bagian.slice(1).join(" ");

    if (!nomor) {
      const balasanKosong = "Nomor tujuan WhatsApp belum disebutkan.";
      tambahPesanChat("JARVIS", balasanKosong);
      beriRespon(balasanKosong);
      return true;
    }

    const balasanWa = "Menyiapkan pesan WhatsApp...";
    tambahPesanChat("JARVIS", balasanWa);
    beriRespon(balasanWa);
    const urlWa = pesan
      ? `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`
      : `https://wa.me/${nomor}`;
    window.location.href = urlWa;
    return true;
  }

  if (perintah.startsWith("cari ")) {
    const kueri = perintah.replace(/^cari\s+/, "").trim();
    if (kueri) {
      const balasanKueri = `Mencari ${kueri}...`;
      tambahPesanChat("JARVIS", balasanKueri);
      beriRespon(balasanKueri);
      window.open(
        `https://www.google.com/search?q=${encodeURIComponent(kueri)}`,
        "_blank",
        "noopener,noreferrer"
      );
      return true;
    }
  }

  return false;
}

function prosesInputPerintah(teksMentah) {
  const teks = (teksMentah || "").trim();
  if (!teks) return;

  tambahPesanChat("ANDA", teks);

  const sudahDitangani = jalankanPerintahIntent(teks);
  if (!sudahDitangani) {
    const balasanDefault =
      "Maaf, perintah tersebut belum tersedia dalam mode offline. Fitur AI online akan ditambahkan melalui backend.";
    tambahPesanChat("JARVIS", balasanDefault);
    beriRespon(balasanDefault);
  }
}

const inputPerintah =
  document.getElementById("inputPerintah") ||
  document.querySelector('input[placeholder*="Ketik perintah"]');

const tombolKirim =
  document.getElementById("tombolKirim") ||
  Array.from(document.querySelectorAll("button")).find((btn) =>
    btn.textContent.trim().toUpperCase().includes("KIRIM")
  );

const tombolStopVoice =
  document.getElementById("tombolStopVoice") ||
  Array.from(document.querySelectorAll("button")).find((btn) =>
    btn.textContent.trim().toUpperCase().includes("STOP VOICE")
  );

const tombolAutoVoice =
  document.getElementById("tombolAutoVoice") ||
  Array.from(document.querySelectorAll("button")).find((btn) =>
    btn.textContent.trim().toUpperCase().includes("AUTO VOICE")
  );

function kirimDariInputTeks() {
  if (!inputPerintah) return;
  const nilai = inputPerintah.value.trim();
  if (!nilai) return;
  inputPerintah.value = "";
  prosesInputPerintah(nilai);
}

if (tombolKirim) {
  tombolKirim.addEventListener("click", kirimDariInputTeks);
}

if (inputPerintah) {
  inputPerintah.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      kirimDariInputTeks();
    }
  });
}

if (tombolStopVoice) {
  tombolStopVoice.addEventListener("click", () => {
    autoListenAktif = false;
    bersihkanTimerRestart();
    if ("speechSynthesis" in window) {
      sedangBerbicara = false;
      window.speechSynthesis.cancel();
    }
    if (recognition && sedangMendengar) {
      try {
        recognition.stop();
      } catch (err) {
        console.warn("Gagal menghentikan recognition:", err);
      }
    }
    setStatus("JARVIS siap menerima perintah...");
  });
}

if (tombolAutoVoice) {
  tombolAutoVoice.addEventListener("click", () => {
    autoListenAktif = !autoListenAktif;
    if (autoListenAktif) {
      tambahPesanChat("JARVIS", "Mode dengar otomatis diaktifkan.");
      mulaiMendengarAman();
    } else {
      bersihkanTimerRestart();
      tambahPesanChat("JARVIS", "Mode dengar otomatis dimatikan.");
      if (recognition && sedangMendengar) {
        try {
          recognition.stop();
        } catch (err) {
          console.warn("Gagal menghentikan recognition:", err);
        }
      }
      setStatus("JARVIS siap menerima perintah...");
    }
  });
}

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

const tombolMikrofon =
  document.getElementById("tombolMikrofon") ||
  document.querySelector(".btn-mic, .mic-btn, #micBtn");

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "id-ID";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    bersihkanTimerRestart();
    sedangMendengar = true;
    setStatus("JARVIS sedang mendengarkan...");
  };

  recognition.onresult = (event) => {
    const hasil = event.results[event.resultIndex];
    if (hasil && hasil.isFinal) {
      const transkrip = hasil[0].transcript.trim();
      prosesInputPerintah(transkrip);
    }
  };

  recognition.onerror = (event) => {
    sedangMendengar = false;
    setStatus("JARVIS siap menerima perintah...");

    if (event.error === "no-speech" || event.error === "aborted") {
      if (autoListenAktif) {
        jadwalkanDengarUlang(500);
      }
      return;
    }

    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      autoListenAktif = false;
      bersihkanTimerRestart();
      tambahPesanChat(
        "JARVIS",
        "Akses mikrofon ditolak atau tidak diizinkan. Mode dengar otomatis dimatikan."
      );
      return;
    }

    tambahPesanChat("JARVIS", `Kendala mikrofon: ${event.error}`);
    if (autoListenAktif) {
      jadwalkanDengarUlang(1200);
    }
  };

  recognition.onend = () => {
    sedangMendengar = false;
    setStatus("JARVIS siap menerima perintah...");
    if (autoListenAktif && !sedangBerbicara) {
      jadwalkanDengarUlang(500);
    }
  };
}

if (tombolMikrofon) {
  tombolMikrofon.addEventListener("click", () => {
    if (!recognition) {
      const info =
        "Browser atau WebView ini belum mendukung pengenalan suara otomatis.";
      tambahPesanChat("JARVIS", info);
      return;
    }
    mulaiMendengarAman();
  });
}

if (
  "serviceWorker" in navigator &&
  (window.location.protocol === "http:" || window.location.protocol === "https:")
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.error("Gagal mendaftarkan Service Worker:", err);
    });
  });
}
