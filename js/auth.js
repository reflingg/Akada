// ============================================================
//  ACCOUNTS: sign up, sign in, password reset and the student's profile.
//
//  Live mode: when APP_CONFIG.supabase has a url and anonKey, accounts are stored in Supabase.
//  Demo mode: otherwise, accounts are saved in this browser only (no passwords are kept), so the
//  screens can be tried before Supabase is set up.
//
//  The signed-in user and their profile are also cached on the device, so the app opens
//  straight away and keeps working offline.
// ============================================================
(() => {
  "use strict";

  const CFG = (window.APP_CONFIG && window.APP_CONFIG.supabase) || {};
  const LIVE = Boolean(CFG.url && CFG.anonKey);
  const SUPABASE_JS = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
  const KEYS = { user: "cbt.user.v1", profile: "cbt.profile.v1", demoUsers: "cbt.demo.users.v1" };
  // A password-reset email link opens the app with ?reset=1 (see resetPassword below).
  const RECOVERY = new URLSearchParams(location.search).has("reset");

  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch { /* ignore */ }
    },
  };

  // Plain-English messages for the errors students are most likely to hit.
  function friendly(err) {
    const msg = String((err && err.message) || err || "");
    if (/invalid login credentials/i.test(msg)) return "That email and password don't match. Check them and try again.";
    if (/already registered|already exists/i.test(msg)) return "An account with this email already exists. Sign in instead.";
    if (/email not confirmed/i.test(msg)) return "Please confirm your email first. Check your inbox for the link we sent.";
    if (/rate limit|too many/i.test(msg)) return "Too many attempts. Please wait a minute and try again.";
    if (/password.*(at least|short|weak)/i.test(msg)) return "Your password needs at least 8 characters.";
    if (/failed to fetch|network|load failed|offline/i.test(msg)) return "Couldn't reach the server. Check your internet connection and try again.";
    return msg || "Something went wrong. Please try again.";
  }
  const fail = (err) => { throw new Error(friendly(err)); };

  // ---------- Supabase client (live mode) ----------

  let clientPromise = null;
  function client() {
    if (!clientPromise) {
      clientPromise = new Promise((resolve, reject) => {
        if (window.supabase) return resolve();
        const s = document.createElement("script");
        s.src = SUPABASE_JS;
        s.onload = resolve;
        s.onerror = () => reject(new Error("offline"));
        document.head.appendChild(s);
      }).then(() => window.supabase.createClient(CFG.url, CFG.anonKey, {
        // PKCE puts the email-link code in ?code=..., which leaves the app's #/ routes alone.
        auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      }));
      clientPromise.catch(() => { clientPromise = null; }); // try again next time
    }
    return clientPromise;
  }

  const toUser = (u) => (u ? { id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.full_name) || "" } : null);
  const remember = (user) => { if (user) store.set(KEYS.user, user); else store.remove(KEYS.user); return user; };

  // ---------- demo mode ----------

  const demoUsers = () => store.get(KEYS.demoUsers, {});
  const demoId = (email) => `demo-${email}`;

  // ---------- public API ----------

  const listeners = { recovery: [], signedOut: [] };

  const Auth = {
    live: LIVE,

    // Last known user and profile on this device (instant, works offline).
    cachedUser: () => store.get(KEYS.user, null),
    cachedProfile: () => store.get(KEYS.profile, null),

    on(event, fn) { listeners[event].push(fn); },

    // Checks the saved session with Supabase in the background.
    // Resolves with the user, or null when they are signed out. Offline, it keeps the cached user.
    async init() {
      const cached = Auth.cachedUser();
      if (!LIVE || (cached && cached.guest)) return cached;
      let sb;
      try { sb = await client(); } catch { return Auth.cachedUser(); }
      sb.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") listeners.recovery.forEach((fn) => fn());
        if (event === "SIGNED_OUT") listeners.signedOut.forEach((fn) => fn());
        if (session) remember(toUser(session.user));
      });
      const { data, error } = await sb.auth.getSession();
      // Remove ?code=...&reset=1 left by an email link once Supabase has used it.
      if (location.search) history.replaceState(null, "", location.pathname + location.hash);
      if (error) return Auth.cachedUser();
      if (RECOVERY && data.session) listeners.recovery.forEach((fn) => fn());
      if (!data.session) {
        remember(null);
        store.remove(KEYS.profile);
        return null;
      }
      const user = remember(toUser(data.session.user));
      Auth.loadProfile().catch(() => {});
      return user;
    },

    // Returns { user, needsConfirmation }. needsConfirmation is true when Supabase
    // has sent a confirmation email and the student must click it before signing in.
    async signUp({ name, email, password }) {
      email = email.trim().toLowerCase();
      if (!LIVE) {
        const users = demoUsers();
        if (users[email]) fail("already registered");
        users[email] = { name };
        store.set(KEYS.demoUsers, users);
        return { user: remember({ id: demoId(email), email, name }), needsConfirmation: false };
      }
      const sb = await client().catch(fail);
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { full_name: name }, emailRedirectTo: location.origin + location.pathname },
      });
      if (error) fail(error);
      // Supabase hides whether an email is taken: an existing address comes back with no identities.
      if (data.user && data.user.identities && data.user.identities.length === 0) fail("already registered");
      if (!data.session) return { user: null, needsConfirmation: true };
      return { user: remember(toUser(data.user)), needsConfirmation: false };
    },

    async signIn({ email, password }) {
      email = email.trim().toLowerCase();
      if (!LIVE) {
        const found = demoUsers()[email];
        if (!found) fail("There's no account with this email on this device yet. Create one first.");
        if (found.profile) store.set(KEYS.profile, found.profile);
        return remember({ id: demoId(email), email, name: found.name });
      }
      const sb = await client().catch(fail);
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) fail(error);
      const user = remember(toUser(data.user));
      await Auth.loadProfile().catch(() => {});
      return user;
    },

    // Look around without an account: a made-up student, saved on this device only.
    guest(profile) {
      store.set(KEYS.profile, profile);
      return remember({ id: "guest", email: "", name: profile.fullName, guest: true });
    },

    async signOut() {
      if (LIVE && !(Auth.cachedUser() || {}).guest) {
        try { await (await client()).auth.signOut(); } catch { /* offline: still sign out on this device */ }
      }
      remember(null);
      store.remove(KEYS.profile);
    },

    // Sends a reset link. The link opens the app, which then asks for a new password.
    async resetPassword(email) {
      if (!LIVE) fail("Password reset works once accounts are connected to Supabase.");
      const sb = await client().catch(fail);
      const { error } = await sb.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${location.origin}${location.pathname}?reset=1` });
      if (error) fail(error);
    },

    async updatePassword(password) {
      const sb = await client().catch(fail);
      const { error } = await sb.auth.updateUser({ password });
      if (error) fail(error);
    },

    // The profile is the study details picked during onboarding:
    // { fullName, school, programme, level }.
    async loadProfile() {
      const user = Auth.cachedUser();
      if (!user) return null;
      if (!LIVE || user.guest) return Auth.cachedProfile();
      const sb = await client();
      const { data, error } = await sb.from("profiles").select("full_name, school, programme, level").eq("id", user.id).maybeSingle();
      if (error) throw error;
      const profile = data && { fullName: data.full_name, school: data.school, programme: data.programme, level: data.level };
      if (profile) store.set(KEYS.profile, profile);
      return profile || Auth.cachedProfile();
    },

    async saveProfile(profile) {
      const user = Auth.cachedUser();
      if (LIVE && !user.guest) {
        const sb = await client().catch(fail);
        const { error } = await sb.from("profiles").upsert({
          id: user.id,
          full_name: profile.fullName,
          school: profile.school,
          programme: profile.programme,
          level: profile.level,
          updated_at: new Date().toISOString(),
        });
        if (error) fail(error);
      } else {
        const users = demoUsers();
        if (users[user.email]) users[user.email].profile = profile;
        store.set(KEYS.demoUsers, users);
      }
      store.set(KEYS.profile, profile);
      return profile;
    },
  };

  window.Auth = Auth;
})();
