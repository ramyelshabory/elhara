import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("up");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result =
      mode === "up"
        ? await authClient.signUp.email({ email, password, name: name || email.split("@")[0] || "سواق" })
        : await authClient.signIn.email({ email, password });
    setBusy(false);
    if (result.error) {
      setError(result.error.message || "الحساب مش تمام، جرّب تاني");
      return;
    }
    await navigate({ to: "/" });
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#12141a] p-4 text-[#f7f1e6]">
      <div className="w-full max-w-sm space-y-4 rounded-2xl border border-[#f2c14e]/40 bg-[#1b1714] p-5">
        <p className="text-sm text-[#e7d3b0]">سباق الحارة</p>
        <h1 className="text-2xl font-extrabold">{mode === "up" ? "سجّل حساب" : "ادخل حسابك"}</h1>
        <p className="text-sm text-[#e7d3b0]">الحساب هو اللي يقدر يغيّر جمل الزباين ويحفظها.</p>
        {authEnabled ? (
          <>
            <form className="space-y-2" onSubmit={submit}>
              {mode === "up" ? (
                <input
                  className="w-full rounded-xl bg-[#12100e] px-3 py-2"
                  placeholder="اسمك"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              ) : null}
              <input
                className="w-full rounded-xl bg-[#12100e] px-3 py-2"
                type="email"
                required
                placeholder="الإيميل"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <input
                className="w-full rounded-xl bg-[#12100e] px-3 py-2"
                type="password"
                required
                minLength={8}
                placeholder="الباسورد"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              {error ? <p className="text-sm text-[#e07a32]">{error}</p> : null}
              <button type="submit" disabled={busy} className="w-full rounded-xl bg-[#f2c14e] px-4 py-2 font-extrabold text-[#12100e]">
                {busy ? "استنى..." : mode === "up" ? "سجّل" : "ادخل"}
              </button>
            </form>
            <button type="button" className="text-sm text-[#e7d3b0]" onClick={() => setMode(mode === "up" ? "in" : "up")}>
              {mode === "up" ? "عندك حساب؟ ادخل" : "لسه جديد؟ سجّل"}
            </button>
            <div className="space-y-2">
              {GROK_PROVIDERS.map((provider) => (
                <button
                  key={provider.providerId}
                  type="button"
                  onClick={() => signIn(provider.providerId, { callbackURL: "/" })}
                  className="w-full rounded-xl border border-[#f2c14e]/40 px-4 py-2"
                >
                  كمّل بـ {provider.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-[#e7d3b0]">التسجيل مقفول دلوقتي.</p>
        )}
      </div>
    </main>
  );
}
