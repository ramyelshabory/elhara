import { useEffect, useState } from "react";
import { previewPathPrefix } from "@/lib/preview-path-prefix";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function standalone() {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
}

function helpLines() {
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua)) {
    return ["من سفاري اضغط زر المشاركة", "اختار «إضافة إلى الشاشة الرئيسية»", "اضغط «إضافة» وهتلاقي الأيقونة"];
  }
  if (/android/i.test(ua)) {
    return ["افتح قائمة المتصفح من الثلاث نقط", "اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»"];
  }
  return ["من شريط العنوان دوس أيقونة التثبيت", "أو من قائمة المتصفح اختار «تثبيت سباق الحارة»"];
}

export function InstallOffer() {
  const [ready, setReady] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [racing, setRacing] = useState(false);
  const [onGame, setOnGame] = useState(false);
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [fileHref, setFileHref] = useState("/hara-race.html");

  useEffect(() => {
    if (standalone()) {
      setInstalled(true);
      return;
    }
    const prefix = previewPathPrefix(window.location.hostname, window.location.pathname) ?? "";
    setFileHref(`${prefix}/hara-race.html`);
    for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="manifest"]')) {
      link.href = `${prefix}/manifest.webmanifest`;
    }
    const apple = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (apple) apple.href = `${prefix}/icon-192.png`;
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      void navigator.serviceWorker.register(`${prefix}/sw.js`).catch(() => undefined);
    }
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    setReady(true);
    const openFromMenu = () => setOpen(true);
    window.addEventListener("hara-install", openFromMenu);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("hara-install", openFromMenu);
    };
  }, []);

  useEffect(() => {
    const sync = () => {
      const menu = document.querySelector(".game-root .menu");
      setOnGame(Boolean(document.querySelector(".game-root")));
      setRacing(Boolean(menu && menu.classList.contains("is-hidden")));
    };
    sync();
    const obs = new MutationObserver(sync);
    const root = document.querySelector(".game-root");
    if (root) obs.observe(root, { subtree: true, attributes: true, attributeFilter: ["class"] });
    const id = window.setInterval(sync, 700);
    return () => {
      obs.disconnect();
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (racing) setOpen(false);
  }, [racing]);

  if (!ready || installed || racing) return null;

  function shut() {
    setOpen(false);
  }

  async function install() {
    if (!prompt) {
      shut();
      return;
    }
    await prompt.prompt();
    const choice = await prompt.userChoice;
    setPrompt(null);
    if (choice.outcome === "accepted") setInstalled(true);
  }

  return (
    <div className="install-offer">
      {onGame ? null : (
        <button type="button" className="install-pill" onClick={() => setOpen(true)}>
          ثبّت اللعبة
        </button>
      )}
      {open ? (
        <div className="install-card" role="dialog" aria-label="تثبيت اللعبة">
          <p className="kicker">على الموبايل والكمبيوتر</p>
          <h2>ثبّت سباق الحارة</h2>
          <p>حطّها على جهازك وتفتح زي البرنامج، من غير ما تدور عليها في المتصفح.</p>
          {prompt ? null : (
            <ol>
              {helpLines().map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          )}
          <div className="install-actions">
            <button type="button" onClick={() => void install()}>
              {prompt ? "ثبّت دلوقتي" : "تمام"}
            </button>
            <button type="button" className="ghost" onClick={shut}>
              بعدين
            </button>
          </div>
          <a href={fileHref} download="سباق-الحارة.html">
            أو نزّل ملف اللعبة
          </a>
        </div>
      ) : null}
    </div>
  );
}
