import { configured, supabase } from "./lib/supabase";
import { normalizeTitle, normalizeUrl } from "./lib/bookmarks";

const app = document.querySelector<HTMLDivElement>("#app")!;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = "", attrs: Record<string, string> = {}) {
  const e = document.createElement(tag);
  e.textContent = text;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

function renderLogin(msg = "") {
  const form = el("form");
  const email = el("input", "", { type: "email", placeholder: "you@example.com", required: "" });
  const status = el("p", msg);
  form.append(email, el("button", "Send magic link"), status);
  form.onsubmit = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.value,
      options: { emailRedirectTo: window.location.origin },
    });
    status.textContent = error ? error.message : "Check your email for the sign-in link.";
  };
  app.replaceChildren(el("h1", "Bookmarks"), form);
}

async function renderBookmarks() {
  const list = el("ul");
  const status = el("p");
  const load = async () => {
    const { data, error } = await supabase.from("bookmarks").select("id,url,title").order("created_at", { ascending: false });
    if (error) return void (status.textContent = error.message);
    list.replaceChildren(
      ...data.map((b) => {
        const li = el("li");
        const a = el("a", b.title, { href: b.url, target: "_blank", rel: "noopener noreferrer" });
        const del = el("button", "Delete");
        del.onclick = async () => {
          const { error } = await supabase.from("bookmarks").delete().eq("id", b.id);
          if (error) status.textContent = error.message;
          else void load();
        };
        li.append(a, " ", del);
        return li;
      }),
    );
  };

  const form = el("form");
  const url = el("input", "", { placeholder: "example.com", required: "" });
  const title = el("input", "", { placeholder: "Title (optional)" });
  form.append(url, title, el("button", "Add"));
  form.onsubmit = async (e) => {
    e.preventDefault();
    const clean = normalizeUrl(url.value);
    if (!clean) return void (status.textContent = "Enter a valid http(s) URL.");
    // user_id is filled by the column default auth.uid(); RLS rejects anything else.
    const { error } = await supabase.from("bookmarks").insert({ url: clean, title: normalizeTitle(title.value, clean) });
    status.textContent = error ? error.message : "";
    if (!error) {
      form.reset();
      void load();
    }
  };

  const out = el("button", "Sign out");
  out.onclick = () => void supabase.auth.signOut();
  app.replaceChildren(el("h1", "Bookmarks"), out, form, status, list);
  void load();
}

if (!configured) {
  app.replaceChildren(el("p", "Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local (see .env.example)."));
} else {
  supabase.auth.onAuthStateChange((_event, session) => (session ? void renderBookmarks() : renderLogin()));
}
