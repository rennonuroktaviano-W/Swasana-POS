const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Foto menu melayang masuk ke keranjang. */
export function flyTo(source: Element | null, target: Element | null) {
  if (!source || !target || prefersReducedMotion()) return;
  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const size = Math.min(from.width, from.height, 120);

  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  const image = source.querySelector("img") ?? source;
  if (image instanceof HTMLImageElement) {
    ghost.style.backgroundImage = `url("${image.currentSrc || image.src}")`;
  }
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left + from.width / 2 - size / 2}px`,
    top: `${from.top + from.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "50%",
    border: "3px solid white",
    backgroundColor: "#a30f1a",
    backgroundSize: "cover",
    backgroundPosition: "center",
    boxShadow: "0 10px 30px rgb(58 20 20 / .35)",
    zIndex: "100",
    pointerEvents: "none",
  });
  document.body.append(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  ghost
    .animate(
      [
        { transform: "translate(0, 0) scale(1)" },
        {
          transform: `translate(${dx * 0.45}px, ${Math.min(dy, 0) - 90}px) scale(.8) rotate(160deg)`,
          offset: 0.45,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(.15) rotate(360deg)`,
          opacity: 0.6,
        },
      ],
      { duration: 650, easing: "cubic-bezier(.45,.05,.55,.95)" },
    )
    .finished.finally(() => ghost.remove());

  target.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.06)" },
      { transform: "scale(1)" },
    ],
    { duration: 320, delay: 580, easing: "ease-out" },
  );
}

/** Ledakan konfeti warna Swasana dari tengah layar. */
export function celebrate() {
  if (prefersReducedMotion()) return;
  const colors = ["#a30f1a", "#ecc9c6", "#c99d79", "#7a0a12", "#fbf9f3"];
  // Popover berada di lapisan teratas, jadi konfeti tampil di atas dialog.
  const layer = document.createElement("div");
  layer.popover = "manual";
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100dvh",
    overflow: "hidden",
    background: "transparent",
    pointerEvents: "none",
  });
  document.body.append(layer);
  layer.showPopover();
  window.setTimeout(() => layer.remove(), 2600);

  for (let index = 0; index < 70; index++) {
    const piece = document.createElement("i");
    Object.assign(piece.style, {
      position: "absolute",
      left: "50%",
      top: "45%",
      width: `${6 + Math.random() * 8}px`,
      height: `${6 + Math.random() * 10}px`,
      borderRadius: index % 3 ? "2px" : "50%",
      background: colors[index % colors.length],
    });
    layer.append(piece);
    const angle = Math.random() * Math.PI * 2;
    const reach = 120 + Math.random() * Math.min(window.innerWidth, 900) * 0.4;
    const x = Math.cos(angle) * reach;
    const y = Math.sin(angle) * reach * 0.8;
    piece.animate(
      [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        {
          transform: `translate(${x}px, ${y - 60}px) rotate(${Math.random() * 540}deg)`,
          opacity: 1,
          offset: 0.45,
          easing: "ease-in",
        },
        {
          transform: `translate(${x * 1.15}px, ${y + 420}px) rotate(${Math.random() * 1080}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: 1500 + Math.random() * 900,
        easing: "cubic-bezier(.1,.8,.3,1)",
        fill: "forwards",
      },
    );
  }
}

let audio: AudioContext | undefined;

function playNotes(notes: number[]) {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    notes.forEach((frequency, index) => {
      const start = audio!.currentTime + index * 0.15;
      const oscillator = audio!.createOscillator();
      const gain = audio!.createGain();
      oscillator.frequency.value = frequency;
      oscillator.connect(gain).connect(audio!.destination);
      gain.gain.setValueAtTime(0.25, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
      oscillator.start(start);
      oscillator.stop(start + 0.4);
    });
  } catch {
    // Suara hanya pelengkap, aplikasi tetap jalan tanpa audio.
  }
}

export const playNewOrder = () => playNotes([660, 880, 1175]);

export function playPaid() {
  playNotes([880, 1318]);
  if (!("speechSynthesis" in window)) return;
  const speech = new SpeechSynthesisUtterance("Pembayaran berhasil");
  speech.lang = "id-ID";
  speech.rate = 0.95;
  window.setTimeout(() => window.speechSynthesis.speak(speech), 350);
}
