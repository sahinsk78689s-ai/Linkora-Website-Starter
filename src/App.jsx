import React, { useEffect, useState } from "react";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";

const DEFAULT_PLATFORMS = [
  { id: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourusername" },
  { id: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourusername" },
  { id: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { id: "whatsapp", label: "WhatsApp", placeholder: "https://wa.me/91XXXXXXXXXX" },
];

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const viewMode = params.get("view") === "links";
  const targetUid = params.get("u") || "";

  // Public / QR scan view states
  const [publicProfile, setPublicProfile] = useState(null);
  const [publicLoading, setPublicLoading] = useState(viewMode);

  // Dashboard auth & states
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!viewMode);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [lang, setLang] = useState("bn");
  const [statusMsg, setStatusMsg] = useState("");

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [links, setLinks] = useState([]);

  const [platform, setPlatform] = useState("Instagram");
  const [customTitle, setCustomTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");

  const linksPageUrl = user
    ? `${window.location.origin}/?view=links&u=${encodeURIComponent(user.uid)}`
    : window.location.origin;

  // Load public links page when QR code is scanned
  useEffect(() => {
    if (!viewMode) return;
    const loadPublicLinks = async () => {
      setPublicLoading(true);
      try {
        if (!targetUid) {
          setPublicProfile(null);
          return;
        }
        const pubSnap = await getDoc(doc(db, "publicProfiles", targetUid));
        if (pubSnap.exists()) {
          setPublicProfile(pubSnap.data());
        } else {
          const userSnap = await getDoc(doc(db, "users", targetUid));
          setPublicProfile(userSnap.exists() ? userSnap.data() : null);
        }
      } catch (err) {
        console.error("Public view error:", err);
        setPublicProfile(null);
      } finally {
        setPublicLoading(false);
      }
    };
    loadPublicLinks();
  }, [viewMode, targetUid]);

  // Dashboard auth listener
  useEffect(() => {
    if (viewMode) return;
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setDisplayName(currentUser.displayName || "");
        setPhotoURL(currentUser.photoURL || "");
        await loadUserData(currentUser.uid);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [viewMode]);

  useEffect(() => {
    if (user && !viewMode) {
      generateQrImage(linksPageUrl);
    }
  }, [user, linksPageUrl, viewMode]);

  const loadUserData = async (uid) => {
    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        const data = snap.data();
        if (data.displayName) setDisplayName(data.displayName);
        if (typeof data.bio === "string") setBio(data.bio);
        if (data.photoURL) setPhotoURL(data.photoURL);
        if (data.visibility) setVisibility(data.visibility);
        if (Array.isArray(data.links)) setLinks(data.links);
      }
    } catch (err) {
      console.error("Load error:", err);
    }
  };

  const generateQrImage = (text) => {
    const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=16&data=${encodeURIComponent(
      text
    )}`;
    setQrDataUrl(apiUrl);
  };

  const handleDownloadQr = async () => {
    try {
      setStatusMsg(lang === "bn" ? "QR কোড ডাউনলোড হচ্ছে..." : "Downloading QR code...");
      const response = await fetch(qrDataUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `linkora-qr-${user?.uid || "links"}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMsg(lang === "bn" ? "QR কোড PNG ডাউনলোড হয়েছে!" : "QR code PNG downloaded!");
    } catch (err) {
      window.open(qrDataUrl, "_blank");
      setStatusMsg(
        lang === "bn"
          ? "নতুন ট্যাবে QR কোড খোলা হয়েছে, সেখান থেকে সেভ করুন।"
          : "Opened QR in new tab; save image from there."
      );
    }
  };

  const normalizeUrl = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const handleAddLink = (e) => {
    e.preventDefault();
    const cleanUrl = normalizeUrl(linkUrl);
    if (!cleanUrl) return;

    const title = platform === "Custom" ? customTitle.trim() || "Link" : platform;
    const newItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      platform,
      title,
      url: cleanUrl,
    };

    setLinks((prev) => [...prev, newItem]);
    setCustomTitle("");
    setLinkUrl("");
    setStatusMsg(
      lang === "bn"
        ? "লিংক যুক্ত হয়েছে! স্ক্যান করলে সামনে দেখাতে নিচে Save বাটনে চাপ দিন।"
        : "Link added! Click Save below so it appears on scan."
    );
  };

  const handleRemoveLink = (id) => {
    setLinks((prev) => prev.filter((item) => item.id !== id));
    setStatusMsg(
      lang === "bn"
        ? "লিংক সরানো হয়েছে! Save চাপলে আপডেট সেভ হবে।"
        : "Link removed! Click Save to update."
    );
  };

  const handleSaveAll = async (e) => {
    e?.preventDefault?.();
    if (!user) return;
    setSaving(true);
    setStatusMsg("");

    const payload = {
      uid: user.uid,
      displayName: displayName.trim(),
      bio: bio.trim(),
      photoURL: photoURL.trim(),
      visibility,
      links,
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, "users", user.uid), payload, { merge: true });
      await setDoc(doc(db, "publicProfiles", user.uid), payload, { merge: true });
      setStatusMsg(
        lang === "bn"
          ? "সেভ হয়েছে! এখন QR স্ক্যান করলে শুধু ছবি, নাম আর লিংকগুলো দেখাবে।"
          : "Saved! Scanning QR will now show photo, name, and links."
      );
    } catch (err) {
      console.error("Save error:", err);
      setStatusMsg(
        lang === "bn"
          ? `সেভ করতে সমস্যা হয়েছে: ${err.message}`
          : `Failed to save: ${err.message}`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  // QR Scan View: Shows ONLY photo, name, and saved links
  if (viewMode) {
    if (publicLoading) {
      return (
        <div style={{ padding: 28, fontFamily: "sans-serif", textAlign: "center" }}>
          Loading links...
        </div>
      );
    }

    if (!publicProfile) {
      return (
        <div style={{ maxWidth: 420, margin: "60px auto", padding: 24, fontFamily: "sans-serif", textAlign: "center" }}>
          <p>কোনো লিংক পাওয়া যায়নি।</p>
        </div>
      );
    }

    const savedLinks = Array.isArray(publicProfile.links) ? publicProfile.links : [];

    return (
      <div
        style={{
          maxWidth: 440,
          margin: "36px auto",
          padding: 20,
          fontFamily: "sans-serif",
          textAlign: "center",
        }}
      >
        {publicProfile.photoURL && (
          <img
            src={publicProfile.photoURL}
            alt={publicProfile.displayName || "Profile"}
            style={{
              width: 96,
              height: 96,
              borderRadius: "50%",
              objectFit: "cover",
              margin: "0 auto 12px",
              display: "block",
            }}
          />
        )}
        <h2 style={{ margin: "0 0 20px", fontSize: 22 }}>
          {publicProfile.displayName || "User"}
        </h2>

        {savedLinks.length === 0 ? (
          <p style={{ color: "#64748b" }}>এখনো কোনো লিংক যুক্ত করা হয়নি।</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {savedLinks.map((item) => (
              <a
                key={item.id || item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
                  padding: "14px 16px",
                  borderRadius: 10,
                  background: "#0f172a",
                  color: "#fff",
                  textDecoration: "none",
                  fontWeight: 600,
                }}
              >
                {item.title || item.platform || "Open Link"}
              </a>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ padding: 24, fontFamily: "sans-serif", textAlign: "center" }}>
        Loading Linkora...
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ maxWidth: 480, margin: "60px auto", padding: 24, fontFamily: "sans-serif" }}>
        <h2>Linkora</h2>
        <p>One profile. All your connections.</p>
        <button
          onClick={handleGoogleLogin}
          style={{
            padding: "12px 20px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 16,
          }}
        >
          Continue with Google
        </button>
        {statusMsg && <p style={{ color: "crimson", marginTop: 12 }}>{statusMsg}</p>}
      </div>
    );
  }

  const currentPlaceholder =
    DEFAULT_PLATFORMS.find((p) => p.label === platform)?.placeholder ||
    "https://example.com/your-link";

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: 16, fontFamily: "sans-serif" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <strong style={{ fontSize: 20 }}>Linkora</strong>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => setLang(lang === "bn" ? "en" : "bn")}
            style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #ccc", cursor: "pointer" }}
          >
            {lang === "bn" ? "English" : "বাংলা"}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #ccc", cursor: "pointer" }}
          >
            {lang === "bn" ? "লগআউট" : "Logout"}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        {photoURL && (
          <img
            src={photoURL}
            alt="Avatar"
            style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover" }}
          />
        )}
        <div>
          <div style={{ fontSize: 12, color: "#64748b" }}>LINKORA DASHBOARD</div>
          <h2 style={{ margin: 0 }}>
            {lang === "bn" ? `স্বাগতম, ${displayName || "User"}` : `Welcome back, ${displayName || "User"}`}
          </h2>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20, borderBottom: "1px solid #e2e8f0", paddingBottom: 8 }}>
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          style={{
            padding: "8px 14px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            background: activeTab === "profile" ? "#2563eb" : "#f1f5f9",
            color: activeTab === "profile" ? "#fff" : "#0f172a",
          }}
        >
          {lang === "bn" ? "প্রোফাইল ও লিংক" : "Profile & Links"}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("qr")}
          style={{
            padding: "8px 14px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            background: activeTab === "qr" ? "#2563eb" : "#f1f5f9",
            color: activeTab === "qr" ? "#fff" : "#0f172a",
          }}
        >
          QR Code
        </button>
      </div>

      {statusMsg && (
        <div
          style={{
            padding: 12,
            borderRadius: 8,
            background: "#eff6ff",
            border: "1px solid #bfdbfe",
            color: "#1e3a8a",
            marginBottom: 16,
          }}
        >
          {statusMsg}
        </div>
      )}

      {activeTab === "profile" ? (
        <div>
          <form
            onSubmit={handleSaveAll}
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              padding: 16,
              marginBottom: 20,
            }}
          >
            <h3 style={{ marginTop: 0 }}>{lang === "bn" ? "আপনার প্রোফাইল" : "Your profile"}</h3>

            <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>
              {lang === "bn" ? "নাম (Display name)" : "Display name"}
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}
            />

            <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={lang === "bn" ? "নিজের সম্পর্কে সংক্ষেপে লিখুন..." : "Write a short bio..."}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}
            />

            <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>Photo URL</label>
            <input
              type="text"
              value={photoURL}
              onChange={(e) => setPhotoURL(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}
            />

            <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>Visibility</label>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 16 }}
            >
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>

            <button
              type="submit"
              disabled={saving}
              style={{
                padding: "10px 18px",
                background: "#2563eb",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {saving
                ? lang === "bn"
                  ? "সেভ হচ্ছে..."
                  : "Saving..."
                : lang === "bn"
                ? "প্রোফাইল ও লিংক সেভ করুন"
                : "Save profile & links"}
            </button>
          </form>

          <div
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              padding: 16,
            }}
          >
            <h3 style={{ marginTop: 0 }}>
              {lang === "bn"
                ? "সোশ্যাল মিডিয়া লিংক (Instagram, Facebook, YouTube, WhatsApp)"
                : "Social Links (Instagram, Facebook, YouTube, WhatsApp)"}
            </h3>

            <form onSubmit={handleAddLink} style={{ display: "grid", gap: 10, marginBottom: 16 }}>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
              >
                <option value="Instagram">Instagram</option>
                <option value="Facebook">Facebook</option>
                <option value="YouTube">YouTube</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Custom">{lang === "bn" ? "অন্যান্য লিংক (Custom)" : "Custom Link"}</option>
              </select>

              {platform === "Custom" && (
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={lang === "bn" ? "লিংকের নাম (যেমন: Telegram / Website)" : "Link title"}
                  style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
              )}

              <input
                type="text"
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder={currentPlaceholder}
                style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
              />

              <button
                type="submit"
                style={{
                  padding: "10px 16px",
                  background: "#0f172a",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                {lang === "bn" ? "+ লিংক যোগ করুন" : "+ Add Link"}
              </button>
            </form>

            {links.length === 0 ? (
              <p style={{ color: "#64748b", margin: 0 }}>
                {lang === "bn" ? "এখনো কোনো লিংক যোগ করা হয়নি।" : "No links added yet."}
              </p>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {links.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: 10,
                      border: "1px solid #e2e8f0",
                      borderRadius: 8,
                      gap: 8,
                    }}
                  >
                    <div style={{ overflow: "hidden" }}>
                      <strong>{item.title}</strong>
                      <div style={{ fontSize: 13, color: "#475569", wordBreak: "break-all" }}>
                        {item.url}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveLink(item.id)}
                      style={{
                        padding: "6px 10px",
                        background: "#fee2e2",
                        color: "#991b1b",
                        border: "none",
                        borderRadius: 6,
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      {lang === "bn" ? "মুছুন" : "Remove"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          style={{
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            padding: 20,
            textAlign: "center",
          }}
        >
          <h3 style={{ marginTop: 0 }}>
            {lang === "bn" ? "আপনার QR কোড" : "Your QR Code"}
          </h3>
          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt="Linkora QR Code"
              style={{ width: 220, height: 220, margin: "12px auto", display: "block" }}
            />
          )}
          <p style={{ fontSize: 13, color: "#475569", wordBreak: "break-all" }}>{linksPageUrl}</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 12 }}>
            <button
              type="button"
              onClick={handleDownloadQr}
              style={{
                padding: "10px 18px",
                background: "#16a34a",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {lang === "bn" ? "QR কোড ডাউনলোড (PNG)" : "Download QR (PNG)"}
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(linksPageUrl);
                setStatusMsg(lang === "bn" ? "লিংক পেজের URL কপি হয়েছে!" : "Links page URL copied!");
              }}
              style={{
                padding: "10px 18px",
                background: "#e2e8f0",
                color: "#0f172a",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {lang === "bn" ? "লিংক কপি করুন" : "Copy Link"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
