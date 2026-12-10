document.addEventListener("DOMContentLoaded", async () => {
  if (typeof window.requireAuth !== "function") return;
  const user = await window.requireAuth();
  if (!user) return;

  const setText = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  };
  setText("#profile-name", user.user_metadata?.full_name || "Not provided");
  setText("#profile-email", user.email || "Not provided");
  setText("#profile-date", user.created_at ? new Date(user.created_at).toLocaleDateString() : "Not provided");
  setText("#profile-status", user.email_confirmed_at ? "Verified" : "Not verified");

  const client = window.cyberShieldAuth?.client;
  const adminLink = document.querySelector("#admin-applications-link");
  if (client && adminLink) {
    try {
      const { data, error } = await client.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
      if (!error && data?.role === "admin") adminLink.hidden = false;
    } catch { adminLink.hidden = true; }
  }

  const signOut = document.querySelector("#sign-out");
  if (signOut && client) {
    signOut.addEventListener("click", async () => {
      signOut.disabled = true;
      await client.auth.signOut();
      window.location.href = "index.html";
    });
  }
});
