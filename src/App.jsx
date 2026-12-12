import React, { useEffect, useState } from "react";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";

// অ্যাপের মূল ওনার জিমেইল আইডি
const OWNER_EMAILS = ["sahinsk78689s@gmail.com"];

// SD আইডি ফরম্যাট ও অ্যাপ ব্র্যান্ড তথ্য
const OWNER_FIRST_ID = "SD0001";
const BRAND_APP_NAME = "Linkora";
const BRAND_PACKAGE_ID = "com.linkora.app";

// নতুন নরমাল ইউজারদের ফ্রি ডাউনলোড সীমা
const FREE_QR_CARD_LIMIT = 3;
const FREE_PVC_CARD_LIMIT = 3;

// লগইন পেজের ডিফল্ট ফটো (public/ ফোল্ডারে login-eye-photo.png রাখুন)
const USER_LOGIN_PHOTO_PATH = "/login-eye-photo.png";

// পেমেন্ট কনফিগারেশন
const YOUR_UPI_ID = "7866902918@ybl";
const YOUR_UPI_QR_IMAGE = "/upi-qr.png";
const PREMIUM_AMOUNT = 99;
const PREMIUM_PRICE = `₹${PREMIUM_AMOUNT}`;

const VIP_FRAMES = [
  {
    id: "vip-sovereign-gold",
    nameBn: "VIP সভরেন গোল্ড",
    nameEn: "VIP Sovereign Gold",
    bgGradient: "linear-gradient(135deg, #090d16 0%, #1e1b4b 52%, #4c1d95 100%)",
    borderColor: "#fbbf24",
    accentColor: "#fbbf24",
    ringGradient: "conic-gradient(from 0deg, #fde047, #f472b6, #38bdf8, #a855f7, #fde047)",
    nameGradient: "linear-gradient(90deg, #fde047, #f472b6, #38bdf8)",
    canvasBg1: "#090d16",
    canvasBg2: "#4c1d95",
    canvasAccent: "#fbbf24",
  },
  {
    id: "vip-velvet-rose",
    nameBn: "VIP ভেলভেট রোজ",
    nameEn: "VIP Velvet Rose",
    bgGradient: "linear-gradient(135deg, #1b0624 0%, #581c87 50%, #be185d 100%)",
    borderColor: "#f472b6",
    accentColor: "#fbcfe8",
    ringGradient: "conic-gradient(from 0deg, #f472b6, #fde047, #c084fc, #fb7185, #f472b6)",
    nameGradient: "linear-gradient(90deg, #fbcfe8, #fde047, #93c5fd)",
    canvasBg1: "#1b0624",
    canvasBg2: "#be185d",
    canvasAccent: "#f472b6",
  },
  {
    id: "vip-cyber-sapphire",
    nameBn: "VIP সাইবার স্যাফায়ার",
    nameEn: "VIP Cyber Sapphire",
    bgGradient: "linear-gradient(135deg, #041322 0%, #0f172a 50%, #0369a1 100%)",
    borderColor: "#38bdf8",
    accentColor: "#7dd3fc",
    ringGradient: "conic-gradient(from 0deg, #38bdf8, #a855f7, #f472b6, #22d3ee, #38bdf8)",
    nameGradient: "linear-gradient(90deg, #7dd3fc, #c4b5fd, #f9a8d4)",
    canvasBg1: "#041322",
    canvasBg2: "#0369a1",
    canvasAccent: "#38bdf8",
  },
  {
    id: "vip-emerald-crest",
    nameBn: "VIP এমারেল্ড ক্রেস্ট",
    nameEn: "VIP Emerald Crest",
    bgGradient: "linear-gradient(135deg, #04201b 0%, #064e3b 52%, #0f766e 100%)",
    borderColor: "#34d399",
    accentColor: "#6ee7b7",
    ringGradient: "conic-gradient(from 0deg, #34d399, #fde047, #38bdf8, #10b981, #34d399)",
    nameGradient: "linear-gradient(90deg, #6ee7b7, #fde047, #7dd3fc)",
    canvasBg1: "#04201b",
    canvasBg2: "#0f766e",
    canvasAccent: "#34d399",
  },
  {
    id: "vip-obsidian-diamond",
    nameBn: "VIP অবসিডিয়ান ডায়মন্ড",
    nameEn: "VIP Obsidian Diamond",
    bgGradient: "linear-gradient(135deg, #050816 0%, #1e293b 52%, #312e81 100%)",
    borderColor: "#c084fc",
    accentColor: "#e9d5ff",
    ringGradient: "conic-gradient(from 0deg, #c084fc, #38bdf8, #fde047, #ec4899, #c084fc)",
    nameGradient: "linear-gradient(90deg, #e9d5ff, #38bdf8, #fde047)",
    canvasBg1: "#050816",
    canvasBg2: "#312e81",
    canvasAccent: "#c084fc",
  },
];

const UNIQUE_CARD_STYLES = [
  {
    id: "sovereign-gold",
    labelBn: "Sovereign Gold",
    labelEn: "Sovereign Gold",
    badgeText: "SOVEREIGN EDITION",
    cssFontStyle: "italic",
    cssFontFamily: "Georgia, serif",
    canvasFont: "italic bold 48px Georgia, serif",
  },
  {
    id: "velvet-crown",
    labelBn: "Velvet Crown",
    labelEn: "Velvet Crown",
    badgeText: "CROWN EDITION",
    cssFontStyle: "normal",
    cssFontFamily: "sans-serif",
    canvasFont: "bold 48px sans-serif",
  },
  {
    id: "diamond-crest",
    labelBn: "Diamond Crest",
    labelEn: "Diamond Crest",
    badgeText: "CREST EDITION",
    cssFontStyle: "italic",
    cssFontFamily: "Georgia, serif",
    canvasFont: "italic bold 48px Georgia, serif",
  },
];

const NORMAL_THEME_PRESETS = [
  {
    id: "theme-aurora-violet",
    titleBn: "অরোরা ভায়োলেট থিম",
    titleEn: "Aurora Violet Theme",
    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=70",
  },
  {
    id: "theme-royal-sunset",
    titleBn: "রয়্যাল সানসেট থিম",
    titleEn: "Royal Sunset Theme",
    url: "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=900&q=70",
  },
  {
    id: "theme-neon-prism",
    titleBn: "নিয়ন প্রিজম থিম",
    titleEn: "Neon Prism Theme",
    url: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=900&q=70",
  },
];

const DEFAULT_NORMAL_BANNERS = [NORMAL_THEME_PRESETS[0].url];

const DEFAULT_PREMIUM_BANNERS = [
  "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=900&q=70",
  "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=900&q=70",
];

const POPULAR_PLATFORMS = [
  { id: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourusername" },
  { id: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourusername" },
  { id: "whatsapp", label: "WhatsApp", placeholder: "https://wa.me/91XXXXXXXXXX" },
  { id: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { id: "telegram", label: "Telegram", placeholder: "https://t.me/yourusername" },
  { id: "x", label: "X (Twitter)", placeholder: "https://x.com/yourusername" },
  { id: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/yourusername" },
  { id: "snapchat", label: "Snapchat", placeholder: "https://snapchat.com/add/yourusername" },
  { id: "sharechat", label: "ShareChat", placeholder: "https://sharechat.com/profile/yourusername" },
  { id: "inshorts", label: "Inshorts", placeholder: "https://inshorts.com/en/news" },
];

const getPlatformBadge = (platformName, titleText) => {
  const key = `${platformName || ""} ${titleText || ""}`.toLowerCase();
  if (key.includes("instagram")) {
    return { short: "IG", bg: "linear-gradient(135deg, #f59e0b, #ec4899, #8b5cf6)", color: "#fff" };
  }
  if (key.includes("facebook")) return { short: "FB", bg: "#1877f2", color: "#fff" };
  if (key.includes("whatsapp")) return { short: "WA", bg: "#22c55e", color: "#052e16" };
  if (key.includes("youtube")) return { short: "YT", bg: "#dc2626", color: "#fff" };
  if (key.includes("telegram")) return { short: "TG", bg: "#0088cc", color: "#fff" };
  if (key.includes("twitter") || key === "x" || key.includes("x (twitter)")) {
    return { short: "X", bg: "#111827", color: "#fff" };
  }
  if (key.includes("linkedin")) return { short: "LI", bg: "#0a66c2", color: "#fff" };
  if (key.includes("snapchat")) return { short: "SN", bg: "#facc15", color: "#090d16" };
  if (key.includes("sharechat")) return { short: "SC", bg: "#f97316", color: "#fff" };
  if (key.includes("inshorts")) return { short: "IN", bg: "#ef4444", color: "#fff" };
  return { short: "WEB", bg: "#6366f1", color: "#fff" };
};

const getUserIdBadge = (email, uid) => {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (cleanEmail && OWNER_EMAILS.map((e) => e.toLowerCase()).includes(cleanEmail)) {
    return OWNER_FIRST_ID;
  }
  const base = (uid || "USER").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const numPart = base
    .split("")
    .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 8999, 1000);
  return `SD${numPart + 1000}`;
};

function VerifiedBlueTick({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-label="Verified"
      style={{
        display: "inline-block",
        flexShrink: 0,
        filter: "drop-shadow(0 0 6px rgba(56, 189, 248, 0.85))",
      }}
    >
      <defs>
        <linearGradient id="linkoraBlueBadgeGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.8L14.6 3.7L17.8 3.5L19.1 6.4L21.8 8.1L21.3 11.3L22.6 14.3L20.4 16.7L19.9 19.9L16.7 20.6L14.5 22.8L11.5 21.5L8.4 22.4L6.3 19.9L3.1 19.4L2.9 16.2L1.1 13.6L2.7 10.7L2.6 7.5L5.5 6.1L7.1 3.3L10.3 3.6L12 1.8Z"
        fill="url(#linkoraBlueBadgeGrad)"
        stroke="#e0f2fe"
        strokeWidth="1.2"
      />
      <path
        d="M7.6 12.3L10.5 15.2L16.5 9.2"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ThreeDUserTag({ label = "USER" }) {
  return (
    <span
      className="linkora-3d-user-tag"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        fontSize: 10,
        fontWeight: 900,
        letterSpacing: 0.7,
        padding: "4px 10px",
        borderRadius: 999,
        background: "linear-gradient(135deg, #38bdf8, #818cf8, #c084fc)",
        color: "#060818",
        border: "1px solid rgba(255,255,255,0.65)",
        boxShadow: "0 4px 12px rgba(56, 189, 248, 0.45), inset 0 1px 1px rgba(255,255,255,0.85)",
      }}
    >
      {label}
    </span>
  );
}

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const viewMode = params.get("view") === "links";
  const targetUid = params.get("u") || "";

  const [publicProfile, setPublicProfile] = useState(null);
  const [publicLoading, setPublicLoading] = useState(viewMode);

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!viewMode);
  const [saving, setSaving] = useState(false);
  const [downloadingHd, setDownloadingHd] = useState(false);
  const [downloadingQrCard, setDownloadingQrCard] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [paymentQrSrc, setPaymentQrSrc] = useState("");
  const [utrRef, setUtrRef] = useState("");
  const [lang, setLang] = useState("bn");
  const [statusMsg, setStatusMsg] = useState("");

  // নতুন নরমাল ইউজারদের ফ্রি ডাউনলোড ব্যবহারের কাউন্ট (প্রত্যেকটি ৩টি করে ফ্রি)
  const [freeQrDownloadsUsed, setFreeQrDownloadsUsed] = useState(0);
  const [freePvcDownloadsUsed, setFreePvcDownloadsUsed] = useState(0);

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [profileBgURL, setProfileBgURL] = useState("");
  const [customLogoURL, setCustomLogoURL] = useState("");

  // লগইন পেজের ফটো (Owner / Admin সবাই বদলাতে পারবেন)
  const [loginPhotoURL, setLoginPhotoURL] = useState("");
  const [loginPhotoSrc, setLoginPhotoSrc] = useState(USER_LOGIN_PHOTO_PATH);
  const [useFallbackColorBg, setUseFallbackColorBg] = useState(false);

  const [visibility, setVisibility] = useState("public");
  const [hasPremiumAccess, setHasPremiumAccess] = useState(false);
  const [assignedRole, setAssignedRole] = useState("user");

  // রোল ট্যাগ লেবেলগুলো
  const [ownerLabel, setOwnerLabel] = useState("APP OWNER");
  const [appSiteOwnerLabel, setAppSiteOwnerLabel] = useState("APP SITE OWNER");
  const [superAdminLabel, setSuperAdminLabel] = useState("SUPER ADMIN");
  const [adminLabel, setAdminLabel] = useState("ADMIN");
  const [managerLabel, setManagerLabel] = useState("MANAGER");
  const [userTagLabel, setUserTagLabel] = useState("USER");

  const [roleTargetEmail, setRoleTargetEmail] = useState("");
  const [roleTargetType, setRoleTargetType] = useState("admin");
  const [staffRoles, setStaffRoles] = useState({});

  const [selectedFrameId, setSelectedFrameId] = useState("vip-sovereign-gold");
  const [cardFontId, setCardFontId] = useState("sovereign-gold");
  const [cardPhotoURL, setCardPhotoURL] = useState("");
  const [newCardPhotoUrl, setNewCardPhotoUrl] = useState("");
  const [cardTagline, setCardTagline] = useState("App Owner • App Site Owner • Super Admin • Admin • Manager");
  const [links, setLinks] = useState([]);

  // নরমাল ইউজার ব্যানার/পোস্টার (শুধু Owner ও Admin বদলাতে পারবেন)
  const [normalThemeId, setNormalThemeId] = useState(NORMAL_THEME_PRESETS[0].id);
  const [normalBanners, setNormalBanners] = useState(DEFAULT_NORMAL_BANNERS);
  const [premiumBanners, setPremiumBanners] = useState(DEFAULT_PREMIUM_BANNERS);
  const [newNormalBannerUrl, setNewNormalBannerUrl] = useState("");
  const [newPremiumBannerUrl, setNewPremiumBannerUrl] = useState("");
  const [slideIndex, setSlideIndex] = useState(0);

  const [platform, setPlatform] = useState("Instagram");
  const [customTitle, setCustomTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");

  const normalizedUserEmail = (user?.email || "").trim().toLowerCase();
  const isAppOwner = Boolean(
    normalizedUserEmail &&
      OWNER_EMAILS.map((e) => e.trim().toLowerCase()).includes(normalizedUserEmail)
  );
  const delegatedRole = normalizedUserEmail ? staffRoles[normalizedUserEmail] : "";
  const isDelegatedSuperAdmin = delegatedRole === "super_admin";
  const isDelegatedAdmin = delegatedRole === "admin";
  const isDelegatedManager = delegatedRole === "manager";
  const isStaffRole = isDelegatedSuperAdmin || isDelegatedAdmin || isDelegatedManager;

  // শুধু ওনার ও অ্যাডমিন নরমাল ইউজার ব্যানার ও লগইন ফটো কন্ট্রোল করতে পারবেন
  const canOwnerOrAdminManageBanners = isAppOwner || isDelegatedAdmin;
  const canFullControl = isAppOwner;
  const isPremiumUnlocked = isAppOwner || isStaffRole || hasPremiumAccess;

  const remainingFreeQr = Math.max(0, FREE_QR_CARD_LIMIT - freeQrDownloadsUsed);
  const remainingFreePvc = Math.max(0, FREE_PVC_CARD_LIMIT - freePvcDownloadsUsed);

  const canDownloadQrCard = isPremiumUnlocked || remainingFreeQr > 0;
  const canDownloadPvcCard = isPremiumUnlocked || remainingFreePvc > 0;

  const activeUserBannerList = isPremiumUnlocked ? premiumBanners : normalBanners;

  const memberIdNumber = getUserIdBadge(user?.email, user?.uid);
  const vipLevelLabel = isAppOwner
    ? "VIP LVL MAX • OWNER"
    : isDelegatedSuperAdmin
    ? "VIP LVL 10 • SUPER ADMIN"
    : isDelegatedAdmin
    ? "VIP LVL 9 • ADMIN"
    : isDelegatedManager
    ? "VIP LVL 8 • MANAGER"
    : isPremiumUnlocked
    ? "VIP LVL 5 • PREMIUM"
    : `FREE TRIAL (${remainingFreeQr} QR / ${remainingFreePvc} PVC)`;

  const planTier = isAppOwner
    ? `${ownerLabel} • ${appSiteOwnerLabel} (FREE)`
    : isStaffRole
    ? `${String(delegatedRole).replace("_", " ").toUpperCase()} • FREE PREMIUM`
    : isPremiumUnlocked
    ? "PREMIUM VIP"
    : `FREE (${remainingFreeQr} QR • ${remainingFreePvc} PVC LEFT)`;

  const activeFrame = VIP_FRAMES.find((f) => f.id === selectedFrameId) || VIP_FRAMES[0];
  const activeStyle = UNIQUE_CARD_STYLES.find((f) => f.id === cardFontId) || UNIQUE_CARD_STYLES[0];

  const linksPageUrl = user
    ? `${window.location.origin}/?view=links&u=${encodeURIComponent(user.uid)}`
    : window.location.origin;

  const upiIntentUrl = `upi://pay?pa=${encodeURIComponent(YOUR_UPI_ID)}&pn=${encodeURIComponent(
    BRAND_APP_NAME
  )}&am=${PREMIUM_AMOUNT}&cu=INR`;

  useEffect(() => {
    document.title = `${BRAND_APP_NAME} (${BRAND_PACKAGE_ID}) — Smart Profile, Links & VIP PVC Card`;
  }, []);

  // গ্লোবাল লগইন ফটো ও ব্যানার লোড করা
  useEffect(() => {
    const loadFirebaseGlobalConfig = async () => {
      try {
        const globalSnap = await getDoc(doc(db, "appSettings", "globalBanners"));
        if (globalSnap.exists()) {
          const gData = globalSnap.data();
          if (typeof gData.loginPhotoURL === "string" && gData.loginPhotoURL.trim()) {
            setLoginPhotoURL(gData.loginPhotoURL.trim());
            setLoginPhotoSrc(gData.loginPhotoURL.trim());
            setUseFallbackColorBg(false);
          }
          if (typeof gData.normalThemeId === "string" && gData.normalThemeId.trim()) {
            setNormalThemeId(gData.normalThemeId.trim());
          }
          if (Array.isArray(gData.normalBanners) && gData.normalBanners.length > 0) {
            setNormalBanners(gData.normalBanners);
          }
          if (Array.isArray(gData.premiumBanners) && gData.premiumBanners.length > 0) {
            setPremiumBanners(gData.premiumBanners);
          }
          if (gData.staffRoles && typeof gData.staffRoles === "object") {
            setStaffRoles((prev) => ({ ...gData.staffRoles, ...prev }));
          }
        }
      } catch (err) {
        console.error("Global config load error:", err);
      }
    };
    loadFirebaseGlobalConfig();
  }, []);

  useEffect(() => {
    if (loginPhotoURL && loginPhotoURL.trim()) {
      setLoginPhotoSrc(loginPhotoURL.trim());
      setUseFallbackColorBg(false);
    } else {
      setLoginPhotoSrc(USER_LOGIN_PHOTO_PATH);
      setUseFallbackColorBg(false);
    }
  }, [loginPhotoURL]);

  useEffect(() => {
    const generatedUpiQr = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=14&data=${encodeURIComponent(
      upiIntentUrl
    )}`;
    setPaymentQrSrc(generatedUpiQr);
  }, [upiIntentUrl]);

  useEffect(() => {
    let activeList = DEFAULT_NORMAL_BANNERS;
    if (viewMode) {
      const pubIsPrem = Boolean(publicProfile?.isPremium || publicProfile?.isOwner);
      if (pubIsPrem && Array.isArray(publicProfile?.premiumBanners) && publicProfile.premiumBanners.length > 0) {
        activeList = publicProfile.premiumBanners;
      } else if (!pubIsPrem && Array.isArray(publicProfile?.normalBanners) && publicProfile.normalBanners.length > 0) {
        activeList = publicProfile.normalBanners;
      } else if (Array.isArray(publicProfile?.banners) && publicProfile.banners.length > 0) {
        activeList = pubIsPrem ? publicProfile.banners : [publicProfile.banners[0]];
      }
    } else {
      activeList = activeUserBannerList.length > 0 ? activeUserBannerList : DEFAULT_NORMAL_BANNERS;
    }

    if (activeList.length <= 1) {
      setSlideIndex(0);
      return;
    }
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % activeList.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [viewMode, publicProfile, activeUserBannerList]);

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

  useEffect(() => {
    if (viewMode) return;
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await loadUserData(currentUser);
      } else {
        setHasPremiumAccess(false);
        setFreeQrDownloadsUsed(0);
        setFreePvcDownloadsUsed(0);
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

  const loadUserData = async (currentUser) => {
    try {
      const snap = await getDoc(doc(db, "users", currentUser.uid));
      if (snap.exists()) {
        const data = snap.data();
        setDisplayName(data.displayName || currentUser.displayName || "");
        setBio(typeof data.bio === "string" ? data.bio : "");
        setPhotoURL(data.photoURL || currentUser.photoURL || "");
        if (typeof data.profileBgURL === "string") setProfileBgURL(data.profileBgURL);
        if (typeof data.customLogoURL === "string") setCustomLogoURL(data.customLogoURL);
        if (data.visibility) setVisibility(data.visibility);
        if (data.pvcFrameId) setSelectedFrameId(data.pvcFrameId);
        if (data.cardFontId) setCardFontId(data.cardFontId);
        if (typeof data.cardPhotoURL === "string") setCardPhotoURL(data.cardPhotoURL);
        if (typeof data.cardTagline === "string" && data.cardTagline.trim()) {
          setCardTagline(data.cardTagline);
        }
        if (typeof data.freeQrDownloadsUsed === "number") {
          setFreeQrDownloadsUsed(data.freeQrDownloadsUsed);
        }
        if (typeof data.freePvcDownloadsUsed === "number") {
          setFreePvcDownloadsUsed(data.freePvcDownloadsUsed);
        }
        if (data.roleLabels) {
          if (data.roleLabels.owner) setOwnerLabel(data.roleLabels.owner);
          if (data.roleLabels.appSiteOwner) setAppSiteOwnerLabel(data.roleLabels.appSiteOwner);
          if (data.roleLabels.superAdmin) setSuperAdminLabel(data.roleLabels.superAdmin);
          if (data.roleLabels.admin) setAdminLabel(data.roleLabels.admin);
          if (data.roleLabels.manager) setManagerLabel(data.roleLabels.manager);
          if (data.roleLabels.userTag) setUserTagLabel(data.roleLabels.userTag);
        }
        if (data.staffRoles && typeof data.staffRoles === "object") {
          setStaffRoles(data.staffRoles);
        }
        if (data.assignedRole) setAssignedRole(data.assignedRole);
        setHasPremiumAccess(Boolean(data.isPremium || data.plan === "premium"));
        if (Array.isArray(data.links)) setLinks(data.links);

        if (typeof data.normalThemeId === "string" && data.normalThemeId.trim()) {
          setNormalThemeId(data.normalThemeId.trim());
        }
        if (Array.isArray(data.normalBanners) && data.normalBanners.length > 0) {
          setNormalBanners(data.normalBanners);
        }
        if (Array.isArray(data.premiumBanners) && data.premiumBanners.length > 0) {
          setPremiumBanners(data.premiumBanners);
        }
      } else {
        setDisplayName(currentUser.displayName || "");
        setPhotoURL(currentUser.photoURL || "");
        setHasPremiumAccess(false);
        setFreeQrDownloadsUsed(0);
        setFreePvcDownloadsUsed(0);
      }

      const globalSnap = await getDoc(doc(db, "appSettings", "globalBanners"));
      if (globalSnap.exists()) {
        const gData = globalSnap.data();
        if (typeof gData.loginPhotoURL === "string" && gData.loginPhotoURL.trim()) {
          setLoginPhotoURL(gData.loginPhotoURL.trim());
        }
        if (typeof gData.normalThemeId === "string" && gData.normalThemeId.trim()) {
          setNormalThemeId(gData.normalThemeId.trim());
        }
        if (Array.isArray(gData.normalBanners) && gData.normalBanners.length > 0) {
          setNormalBanners(gData.normalBanners);
        }
        if (Array.isArray(gData.premiumBanners) && gData.premiumBanners.length > 0) {
          setPremiumBanners(gData.premiumBanners);
        }
        if (gData.staffRoles && typeof gData.staffRoles === "object") {
          setStaffRoles((prev) => ({ ...gData.staffRoles, ...prev }));
        }
      }
    } catch (err) {
      console.error("Load error:", err);
    }
  };

  const persistDownloadUsage = async (nextQrCount, nextPvcCount) => {
    if (!user) return;
    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          freeQrDownloadsUsed: nextQrCount,
          freePvcDownloadsUsed: nextPvcCount,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      console.error("Download usage save error:", err);
    }
  };

  const handleAssignStaffRole = (e) => {
    e.preventDefault();
    if (!canFullControl) return;
    const cleanEmail = roleTargetEmail.trim().toLowerCase();
    if (!cleanEmail) return;
    setStaffRoles((prev) => ({
      ...prev,
      [cleanEmail]: roleTargetType,
    }));
    setRoleTargetEmail("");
    setStatusMsg(
      lang === "bn"
        ? `${cleanEmail}-কে ${roleTargetType.replace("_", " ").toUpperCase()} রোল ও ফ্রি প্রিমিয়াম দেওয়া হয়েছে! সেভ করতে Save চাপ দিন।`
        : `Assigned ${roleTargetType.replace("_", " ").toUpperCase()} role + Free Premium to ${cleanEmail}! Click Save below.`
    );
  };

  const handleRemoveStaffRole = (emailKey) => {
    if (!canFullControl) return;
    setStaffRoles((prev) => {
      const copy = { ...prev };
      delete copy[emailKey];
      return copy;
    });
  };

  const compressImageFile = (file, maxSize, quality, callback) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // লগইন পেজের ফটো আপলোড ও সেভ (Owner / Admin)
  const handleLoginPhotoFileChange = (e) => {
    if (!canOwnerOrAdminManageBanners) return;
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 760, 0.74, async (dataUrl) => {
      setLoginPhotoURL(dataUrl);
      setLoginPhotoSrc(dataUrl);
      setUseFallbackColorBg(false);
      try {
        await setDoc(
          doc(db, "appSettings", "globalBanners"),
          { loginPhotoURL: dataUrl, updatedAt: serverTimestamp() },
          { merge: true }
        );
        setStatusMsg(
          lang === "bn"
            ? "লগইন পেজের নতুন ফটো সেভ হয়েছে!"
            : "New login page photo saved!"
        );
      } catch (err) {
        setStatusMsg(err.message);
      }
    });
  };

  const handleDpFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 240, 0.72, (dataUrl) => {
      setPhotoURL(dataUrl);
      setStatusMsg(
        lang === "bn"
          ? "নতুন DP সিলেক্ট হয়েছে! সেভ করতে নিচে Save বাটনে চাপ দিন।"
          : "New DP selected! Click Save below to store it."
      );
    });
  };

  const handleProfileBgFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 720, 0.74, (dataUrl) => {
      setProfileBgURL(dataUrl);
      setStatusMsg(
        lang === "bn"
          ? "প্রোফাইল ব্যাকগ্রাউন্ড ফটো সেট হয়েছে! সেভ করতে Save বাটনে চাপ দিন।"
          : "Profile background photo set! Click Save to persist."
      );
    });
  };

  const handleCustomLogoFileChange = (e) => {
    if (!canFullControl) return;
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 300, 0.8, (dataUrl) => {
      setCustomLogoURL(dataUrl);
      setStatusMsg(
        lang === "bn"
          ? "কাস্টম লোগো সেট হয়েছে! সেভ করতে Save চাপ দিন।"
          : "Custom logo set! Click Save to persist."
      );
    });
  };

  const handleCardBgFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 800, 0.75, (dataUrl) => {
      setCardPhotoURL(dataUrl);
      setStatusMsg(
        lang === "bn"
          ? "পুরো PVC কার্ডের ব্যাকগ্রাউন্ড ফটো সেট হয়েছে!"
          : "Full PVC card photo background set!"
      );
    });
  };

  // নরমাল ইউজারদের ব্যানার / পোস্টার হ্যান্ডলার (শুধু Owner ও Admin)
  const handleSelectNormalThemePreset = (preset) => {
    if (!canOwnerOrAdminManageBanners) return;
    setNormalThemeId(preset.id);
    setNormalBanners([preset.url]);
    setSlideIndex(0);
    setStatusMsg(
      lang === "bn"
        ? `"${preset.titleBn}" নরমাল ইউজার ব্যানারে সেট হয়েছে! সেভ করতে Save চাপ দিন।`
        : `"${preset.titleEn}" set on normal user banner! Click Save to persist.`
    );
  };

  const handleAddNormalBannerFile = (e) => {
    if (!canOwnerOrAdminManageBanners) return;
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 640, 0.74, (dataUrl) => {
      setNormalThemeId("custom-user-poster");
      setNormalBanners((prev) => [...prev, dataUrl]);
      setStatusMsg(
        lang === "bn"
          ? "নরমাল ইউজারদের ব্যানার/পোস্টারে আপনার ফটো যুক্ত হয়েছে! সেভ করতে Save চাপ দিন।"
          : "Photo added to normal user banners/posters! Click Save to persist."
      );
    });
  };

  const handleAddNormalBannerUrl = (e) => {
    e.preventDefault();
    if (!canOwnerOrAdminManageBanners) return;
    const clean = newNormalBannerUrl.trim();
    if (!clean) return;
    setNormalThemeId("custom-url-poster");
    setNormalBanners((prev) => [...prev, clean]);
    setNewNormalBannerUrl("");
    setStatusMsg(
      lang === "bn"
        ? "নরমাল ইউজারদের ব্যানার/পোস্টারে নতুন ফটো যুক্ত হয়েছে! সেভ করতে Save চাপ দিন।"
        : "New photo added to normal user banners/posters! Click Save to persist."
    );
  };

  const handleRemoveNormalBanner = (idx) => {
    if (!canOwnerOrAdminManageBanners) return;
    setNormalBanners((prev) => {
      const filtered = prev.filter((_, i) => i !== idx);
      return filtered.length > 0 ? filtered : DEFAULT_NORMAL_BANNERS;
    });
    setSlideIndex(0);
  };

  const handleAddPremiumBannerFile = (e) => {
    if (!canFullControl) return;
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 640, 0.74, (dataUrl) => {
      setPremiumBanners((prev) => [...prev, dataUrl]);
      setStatusMsg(
        lang === "bn"
          ? "প্রিমিয়াম/VIP ইউজারদের ব্যানারে নতুন ছবি যুক্ত হয়েছে! সেভ করতে Save চাপ দিন।"
          : "Premium/VIP banner photo added! Click Save to persist."
      );
    });
  };

  const handleAddPremiumBannerUrl = (e) => {
    e.preventDefault();
    if (!canFullControl) return;
    const clean = newPremiumBannerUrl.trim();
    if (!clean) return;
    setPremiumBanners((prev) => [...prev, clean]);
    setNewPremiumBannerUrl("");
    setStatusMsg(
      lang === "bn"
        ? "প্রিমিয়াম/VIP ব্যানার ছবি যুক্ত হয়েছে! সেভ করতে Save চাপ দিন।"
        : "Premium/VIP banner added! Click Save to persist."
    );
  };

  const handleRemovePremiumBanner = (idx) => {
    if (!canFullControl) return;
    setPremiumBanners((prev) => prev.filter((_, i) => i !== idx));
    setSlideIndex(0);
  };

  const handleResetGmailDp = () => {
    if (user?.photoURL) {
      setPhotoURL(user.photoURL);
      setStatusMsg(
        lang === "bn"
          ? "Gmail DP ফিরিয়ে আনা হয়েছে। সেভ করতে Save বাটনে চাপ দিন।"
          : "Restored Gmail DP. Click Save to apply."
      );
    }
  };

  const generateQrImage = (text) => {
    const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=16&data=${encodeURIComponent(
      text
    )}`;
    setQrDataUrl(apiUrl);
  };

  const loadImageElement = (src) =>
    new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  const drawRoundedRectPath = (ctx, x, y, w, h, r) => {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  };

  const handleDownloadFullQrCard = async () => {
    if (!canDownloadQrCard) {
      setShowPremiumModal(true);
      setStatusMsg(
        lang === "bn"
          ? `আপনার ৩টি ফ্রি QR কার্ড ডাউনলোড শেষ হয়েছে! আরও ডাউনলোড করতে প্রিমিয়াম (${PREMIUM_PRICE}) নিন।`
          : `You have used all ${FREE_QR_CARD_LIMIT} free QR card downloads! Upgrade to Premium (${PREMIUM_PRICE}) to continue.`
      );
      return;
    }

    setDownloadingQrCard(true);
    try {
      const width = 900;
      const height = 1260;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      ctx.save();
      drawRoundedRectPath(ctx, 20, 20, width - 40, height - 40, 44);
      ctx.clip();

      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#070b24");
      bgGrad.addColorStop(0.5, "#161b54");
      bgGrad.addColorStop(1, "#3b0d6e");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      drawRoundedRectPath(ctx, 20, 20, width - 40, height - 40, 44);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#c084fc";
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 44px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${BRAND_APP_NAME} Connect Pro`, width / 2, 102);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "24px sans-serif";
      ctx.fillText(`One QR • All Links • ID #${memberIdNumber}`, width / 2, 146);

      drawRoundedRectPath(ctx, 70, 185, width - 140, 430, 32);
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#38bdf8";
      ctx.stroke();

      const dpImg = await loadImageElement(photoURL || customLogoURL);
      const dpX = width / 2;
      const dpY = 268;
      const dpR = 58;
      ctx.save();
      ctx.beginPath();
      ctx.arc(dpX, dpY, dpR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (dpImg) {
        ctx.drawImage(dpImg, dpX - dpR, dpY - dpR, dpR * 2, dpR * 2);
      } else {
        ctx.fillStyle = "#2563eb";
        ctx.fillRect(dpX - dpR, dpY - dpR, dpR * 2, dpR * 2);
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(dpX, dpY, dpR, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#facc15";
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 32px sans-serif";
      ctx.fillText(`${displayName || "User"}  ✓  #${memberIdNumber}`, width / 2, 368);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "20px sans-serif";
      ctx.fillText(`${links.length} Links Connected`, width / 2, 404);

      const topLinks = links.slice(0, 3);
      topLinks.forEach((item, idx) => {
        const yPos = 432 + idx * 54;
        const badge = getPlatformBadge(item.platform, item.title);
        drawRoundedRectPath(ctx, 130, yPos, width - 260, 42, 21);
        ctx.fillStyle = badge.bg.startsWith("linear") ? "#ec4899" : badge.bg;
        ctx.fill();
        ctx.fillStyle = badge.color;
        ctx.font = "bold 20px sans-serif";
        ctx.fillText(`${badge.short} • ${item.title}`, width / 2, yPos + 28);
      });

      const qrImg = await loadImageElement(qrDataUrl);
      const qrBoxSize = 310;
      const qrBoxX = (width - qrBoxSize) / 2;
      const qrBoxY = 655;
      drawRoundedRectPath(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 28);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#c084fc";
      ctx.stroke();

      if (qrImg) {
        ctx.drawImage(qrImg, qrBoxX + 20, qrBoxY + 20, qrBoxSize - 40, qrBoxSize - 40);
      }

      const centerLogoImg = await loadImageElement(customLogoURL);
      ctx.save();
      ctx.beginPath();
      ctx.arc(width / 2, qrBoxY + qrBoxSize / 2, 32, 0, Math.PI * 2);
      ctx.fillStyle = "#090d16";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#facc15";
      ctx.stroke();
      ctx.clip();
      if (centerLogoImg) {
        ctx.drawImage(centerLogoImg, width / 2 - 32, qrBoxY + qrBoxSize / 2 - 32, 64, 64);
      } else {
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText("L", width / 2, qrBoxY + qrBoxSize / 2 + 8);
      }
      ctx.restore();

      drawRoundedRectPath(ctx, 140, 1005, width - 280, 66, 33);
      const ctaGrad = ctx.createLinearGradient(140, 1005, width - 140, 1071);
      ctaGrad.addColorStop(0, "#7c3aed");
      ctaGrad.addColorStop(1, "#ec4899");
      ctx.fillStyle = ctaGrad;
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText("Scan Me & Connect Instantly", width / 2, 1047);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "18px sans-serif";
      ctx.fillText(linksPageUrl, width / 2, 1135);

      const fullDataUrl = canvas.toDataURL("image/png", 1.0);
      const a = document.createElement("a");
      a.href = fullDataUrl;
      a.download = `linkora-full-qr-card-${memberIdNumber}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      if (!isPremiumUnlocked) {
        const nextQr = Math.min(FREE_QR_CARD_LIMIT, freeQrDownloadsUsed + 1);
        const leftAfter = Math.max(0, FREE_QR_CARD_LIMIT - nextQr);
        setFreeQrDownloadsUsed(nextQr);
        await persistDownloadUsage(nextQr, freePvcDownloadsUsed);
        setStatusMsg(
          lang === "bn"
            ? `QR কার্ড ডাউনলোড হয়েছে! আর ${leftAfter}টি ফ্রি QR কার্ড বাকি আছে।`
            : `QR Card downloaded! ${leftAfter} free QR card downloads remaining.`
        );
      } else {
        setStatusMsg(
          lang === "bn"
            ? "প্রোফাইল ও লিংকসহ পুরো QR কার্ড PNG ডাউনলোড হয়েছে!"
            : "Full QR Profile Card PNG downloaded!"
        );
      }
    } catch (err) {
      console.error("Full QR download error:", err);
      setStatusMsg(
        lang === "bn"
          ? "কার্ড ডাউনলোডে সমস্যা হয়েছে, আবার চেষ্টা করুন।"
          : "Could not download full QR card, please try again."
      );
    } finally {
      setDownloadingQrCard(false);
    }
  };

  // 3D ব্যাজ, লোগো ও রিংসহ HD PVC কার্ড ডাউনলোড
  const handleDownloadHdPvcCard = async () => {
    if (!canDownloadPvcCard) {
      setShowPremiumModal(true);
      setStatusMsg(
        lang === "bn"
          ? `আপনার ৩টি ফ্রি PVC কার্ড ডাউনলোড শেষ হয়েছে! আরও ডাউনলোড করতে প্রিমিয়াম (${PREMIUM_PRICE}) নিন।`
          : `You have used all ${FREE_PVC_CARD_LIMIT} free PVC card downloads! Upgrade to Premium (${PREMIUM_PRICE}) to continue.`
      );
      return;
    }

    setDownloadingHd(true);
    try {
      const width = 1200;
      const height = 750;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      const draw3dPill = (x, y, w, h, r, colors, text, textColor = "#ffffff", fontSize = 14) => {
        ctx.save();
        ctx.shadowColor = colors[0] || activeFrame.canvasAccent;
        ctx.shadowBlur = 18;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 6;

        drawRoundedRectPath(ctx, x, y, w, h, r);
        const grad = ctx.createLinearGradient(x, y, x + w, y + h);
        grad.addColorStop(0, colors[0]);
        grad.addColorStop(0.55, colors[1] || colors[0]);
        grad.addColorStop(1, colors[2] || colors[1] || colors[0]);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        ctx.lineWidth = 2.2;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
        ctx.stroke();

        ctx.save();
        drawRoundedRectPath(ctx, x + 2, y + 2, w - 4, h / 2, Math.max(4, r - 2));
        ctx.clip();
        const sheenGrad = ctx.createLinearGradient(x, y, x, y + h / 2);
        sheenGrad.addColorStop(0, "rgba(255, 255, 255, 0.45)");
        sheenGrad.addColorStop(1, "rgba(255, 255, 255, 0.05)");
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(x, y, w, h / 2);
        ctx.restore();

        ctx.save();
        drawRoundedRectPath(ctx, x + 1, y + 1, w - 2, h - 2, r);
        ctx.clip();
        const diagGrad = ctx.createLinearGradient(x, y + h, x + w, y);
        diagGrad.addColorStop(0.35, "rgba(255,255,255,0)");
        diagGrad.addColorStop(0.5, "rgba(255,255,255,0.25)");
        diagGrad.addColorStop(0.65, "rgba(255,255,255,0)");
        ctx.fillStyle = diagGrad;
        ctx.fillRect(x, y, w, h);
        ctx.restore();

        ctx.fillStyle = textColor;
        ctx.font = `900 ${fontSize}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 1.5;
        ctx.fillText(text, x + w / 2, y + h / 2 + 0.5);
        ctx.restore();
      };

      ctx.save();
      drawRoundedRectPath(ctx, 24, 24, width - 48, height - 48, 44);
      ctx.clip();

      const bgPhoto = await loadImageElement(cardPhotoURL);
      if (bgPhoto) {
        ctx.drawImage(bgPhoto, 24, 24, width - 48, height - 48);
        ctx.fillStyle = "rgba(9, 13, 22, 0.55)";
        ctx.fillRect(24, 24, width - 48, height - 48);
      } else {
        const grad = ctx.createLinearGradient(24, 24, width - 24, height - 24);
        grad.addColorStop(0, activeFrame.canvasBg1);
        grad.addColorStop(0.55, "#1e1b4b");
        grad.addColorStop(1, activeFrame.canvasBg2);
        ctx.fillStyle = grad;
        ctx.fillRect(24, 24, width - 48, height - 48);
      }

      ctx.save();
      ctx.globalAlpha = 0.25;
      const orb1 = ctx.createRadialGradient(width - 170, 120, 10, width - 170, 120, 230);
      orb1.addColorStop(0, activeFrame.canvasAccent);
      orb1.addColorStop(1, "transparent");
      ctx.fillStyle = orb1;
      ctx.beginPath();
      ctx.arc(width - 170, 120, 230, 0, Math.PI * 2);
      ctx.fill();

      const orb2 = ctx.createRadialGradient(140, height - 90, 10, 140, height - 90, 210);
      orb2.addColorStop(0, "#ec4899");
      orb2.addColorStop(1, "transparent");
      ctx.fillStyle = orb2;
      ctx.beginPath();
      ctx.arc(140, height - 90, 210, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();

      ctx.save();
      ctx.shadowColor = activeFrame.canvasAccent;
      ctx.shadowBlur = 26;
      drawRoundedRectPath(ctx, 24, 24, width - 48, height - 48, 44);
      ctx.lineWidth = 8;
      ctx.strokeStyle = activeFrame.canvasAccent;
      ctx.stroke();
      ctx.restore();

      const logoImg = await loadImageElement(customLogoURL);
      const logoCenterX = 98;
      const logoCenterY = 88;
      const logoR = 24;

      ctx.save();
      ctx.shadowColor = activeFrame.canvasAccent;
      ctx.shadowBlur = 18;
      const logoRingGrad = ctx.createLinearGradient(
        logoCenterX - logoR,
        logoCenterY - logoR,
        logoCenterX + logoR,
        logoCenterY + logoR
      );
      logoRingGrad.addColorStop(0, "#fde047");
      logoRingGrad.addColorStop(0.5, "#ec4899");
      logoRingGrad.addColorStop(1, "#38bdf8");
      ctx.beginPath();
      ctx.arc(logoCenterX, logoCenterY, logoR + 3.5, 0, Math.PI * 2);
      ctx.fillStyle = logoRingGrad;
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(logoCenterX, logoCenterY, logoR, 0, Math.PI * 2);
      ctx.clip();
      if (logoImg) {
        ctx.drawImage(logoImg, logoCenterX - logoR, logoCenterY - logoR, logoR * 2, logoR * 2);
      } else {
        const monGrad = ctx.createLinearGradient(
          logoCenterX - logoR,
          logoCenterY - logoR,
          logoCenterX + logoR,
          logoCenterY + logoR
        );
        monGrad.addColorStop(0, "#fde047");
        monGrad.addColorStop(1, "#f59e0b");
        ctx.fillStyle = monGrad;
        ctx.fillRect(logoCenterX - logoR, logoCenterY - logoR, logoR * 2, logoR * 2);
        ctx.fillStyle = "#090d16";
        ctx.font = "900 22px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("L", logoCenterX, logoCenterY + 1);
      }
      ctx.restore();

      ctx.save();
      ctx.fillStyle = activeFrame.canvasAccent;
      ctx.font = "900 22px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 8;
      ctx.fillText(
        `${BRAND_APP_NAME.toUpperCase()} VIP CARD • ${activeStyle.badgeText}`,
        136,
        88
      );
      ctx.restore();

      const topRightText = isAppOwner
        ? `👑 ${ownerLabel} • ${appSiteOwnerLabel}`
        : activeFrame.nameEn.toUpperCase();
      ctx.font = "900 15px sans-serif";
      const topPillW = Math.min(410, Math.max(250, ctx.measureText(topRightText).width + 36));
      draw3dPill(
        width - 74 - topPillW,
        64,
        topPillW,
        46,
        23,
        ["#fde047", "#f59e0b", "#ec4899"],
        topRightText,
        "#090d16",
        14
      );

      const nameGrad = ctx.createLinearGradient(74, 145, 760, 195);
      nameGrad.addColorStop(0, "#fde047");
      nameGrad.addColorStop(0.5, "#f472b6");
      nameGrad.addColorStop(1, "#38bdf8");

      ctx.save();
      ctx.fillStyle = nameGrad;
      ctx.font = activeStyle.canvasFont;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      const cleanName = displayName || "User";
      ctx.fillText(cleanName, 74, 178);
      ctx.restore();

      const nameWidth = ctx.measureText(cleanName).width;
      const tickX = 74 + nameWidth + 30;
      const tickY = 162;

      ctx.save();
      ctx.shadowColor = "rgba(56, 189, 248, 0.95)";
      ctx.shadowBlur = 18;
      const tickGrad = ctx.createLinearGradient(tickX - 18, tickY - 18, tickX + 18, tickY + 18);
      tickGrad.addColorStop(0, "#38bdf8");
      tickGrad.addColorStop(0.55, "#0284c7");
      tickGrad.addColorStop(1, "#1d4ed8");
      ctx.beginPath();
      ctx.arc(tickX, tickY, 19, 0, Math.PI * 2);
      ctx.fillStyle = tickGrad;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = "#e0f2fe";
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 20px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✓", tickX, tickY + 1);
      ctx.restore();

      draw3dPill(
        tickX + 30,
        tickY - 17,
        130,
        34,
        17,
        ["#fde047", "#f472b6", "#38bdf8"],
        `#${memberIdNumber}`,
        "#090d16",
        14
      );

      if (isAppOwner) {
        const roleChips = [
          { text: `👑 ${ownerLabel}`, colors: ["#fbbf24", "#ea580c", "#db2777"] },
          { text: `🛡️ ${appSiteOwnerLabel}`, colors: ["#8b5cf6", "#c026d3", "#f59e0b"] },
          { text: `⚡ ${superAdminLabel}`, colors: ["#f43f5e", "#e11d48", "#9333ea"] },
          { text: `💎 ${adminLabel}`, colors: ["#38bdf8", "#0284c7", "#4f46e5"] },
          { text: `🎯 ${managerLabel}`, colors: ["#34d399", "#059669", "#0d9488"] },
        ];

        ctx.font = "900 12.5px sans-serif";
        let chipX = 74;
        const chipY = 202;
        roleChips.forEach((chip) => {
          const textW = ctx.measureText(chip.text).width;
          const w = Math.max(84, textW + 24);
          if (chipX + w <= width - 355) {
            draw3dPill(chipX, chipY, w, 34, 17, chip.colors, chip.text, "#ffffff", 12);
            chipX += w + 8;
          }
        });
      }

      const dpImg = await loadImageElement(photoURL || customLogoURL);
      const dpX = 158;
      const dpY = 402;
      const dpR = 80;

      ctx.save();
      ctx.shadowColor = activeFrame.canvasAccent;
      ctx.shadowBlur = 26;
      const dpRingGrad = ctx.createLinearGradient(dpX - dpR - 8, dpY - dpR - 8, dpX + dpR + 8, dpY + dpR + 8);
      dpRingGrad.addColorStop(0, "#fde047");
      dpRingGrad.addColorStop(0.5, "#f472b6");
      dpRingGrad.addColorStop(1, "#38bdf8");
      ctx.beginPath();
      ctx.arc(dpX, dpY, dpR + 8, 0, Math.PI * 2);
      ctx.fillStyle = dpRingGrad;
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(dpX, dpY, dpR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (dpImg) {
        ctx.drawImage(dpImg, dpX - dpR, dpY - dpR, dpR * 2, dpR * 2);
      } else {
        ctx.fillStyle = "#334155";
        ctx.fillRect(dpX - dpR, dpY - dpR, dpR * 2, dpR * 2);
      }
      ctx.restore();

      ctx.beginPath();
      ctx.arc(dpX, dpY, dpR, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#090d16";
      ctx.stroke();

      ctx.save();
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
      ctx.shadowBlur = 8;

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(`${links.length} Active Links • ${vipLevelLabel}`, 272, 358);

      ctx.fillStyle = "#fde047";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(`ID NO: #${memberIdNumber} • ${activeFrame.nameEn}`, 272, 406);

      ctx.fillStyle = activeFrame.canvasAccent;
      ctx.font = "bold 23px sans-serif";
      ctx.fillText("Scan QR for Linkora Profile", 272, 454);
      ctx.restore();

      const qrImg = await loadImageElement(qrDataUrl);
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      drawRoundedRectPath(ctx, width - 334, 265, 260, 260, 24);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.lineWidth = 4;
      ctx.strokeStyle = activeFrame.canvasAccent;
      ctx.stroke();
      if (qrImg) {
        ctx.drawImage(qrImg, width - 314, 285, 220, 220);
      }
      ctx.restore();

      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(74, 610);
      ctx.lineTo(width - 74, 610);
      ctx.stroke();

      ctx.save();
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "600 22px sans-serif";
      ctx.fillText(
        (
          cardTagline ||
          `${ownerLabel} • ${appSiteOwnerLabel} • ${superAdminLabel} • ${adminLabel} • ${managerLabel}`
        ).slice(0, 52),
        74,
        662
      );

      ctx.fillStyle = activeFrame.canvasAccent;
      ctx.font = "900 28px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(BRAND_APP_NAME.toUpperCase(), width - 74, 664);
      ctx.restore();

      const hdDataUrl = canvas.toDataURL("image/png", 1.0);
      const a = document.createElement("a");
      a.href = hdDataUrl;
      a.download = `linkora-hd-pvc-${memberIdNumber}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      if (!isPremiumUnlocked) {
        const nextPvc = Math.min(FREE_PVC_CARD_LIMIT, freePvcDownloadsUsed + 1);
        const leftAfter = Math.max(0, FREE_PVC_CARD_LIMIT - nextPvc);
        setFreePvcDownloadsUsed(nextPvc);
        await persistDownloadUsage(freeQrDownloadsUsed, nextPvc);
        setStatusMsg(
          lang === "bn"
            ? `PVC কার্ড ডাউনলোড হয়েছে! আর ${leftAfter}টি ফ্রি PVC কার্ড বাকি আছে।`
            : `PVC Card downloaded! ${leftAfter} free PVC card downloads remaining.`
        );
      } else {
        setStatusMsg(
          lang === "bn"
            ? "3D ব্যাজ ও লোগোসহ HD PVC কার্ড PNG ডাউনলোড সম্পন্ন হয়েছে!"
            : "HD PVC Card PNG with 3D badges & logo downloaded successfully!"
        );
      }
    } catch (err) {
      console.error("HD download error:", err);
      setStatusMsg(
        lang === "bn"
          ? "HD কার্ড ডাউনলোডে সমস্যা হয়েছে, আবার চেষ্টা করুন।"
          : "Could not download HD card, please try again."
      );
    } finally {
      setDownloadingHd(false);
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
        ? "লিংক যুক্ত হয়েছে! প্রোফাইলে দেখাতে নিচে Save বাটনে চাপ দিন।"
        : "Link added! Click Save below so it shows on your profile."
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

    const currentRoleKey = isAppOwner
      ? "owner"
      : delegatedRole || assignedRole || "user";

    const safeNormalBanners =
      normalBanners.length > 0 ? normalBanners : DEFAULT_NORMAL_BANNERS;
    const safePremiumBanners =
      premiumBanners.length > 0 ? premiumBanners : DEFAULT_PREMIUM_BANNERS;

    const payload = {
      uid: user.uid,
      email: user.email || "",
      appName: BRAND_APP_NAME,
      packageId: BRAND_PACKAGE_ID,
      memberId: memberIdNumber,
      vipLevel: vipLevelLabel,
      customLogoURL: customLogoURL.trim(),
      profileBgURL: profileBgURL.trim(),
      freeQrDownloadsUsed,
      freePvcDownloadsUsed,
      assignedRole: currentRoleKey,
      roleLabels: {
        owner: ownerLabel.trim() || "APP OWNER",
        appSiteOwner: appSiteOwnerLabel.trim() || "APP SITE OWNER",
        superAdmin: superAdminLabel.trim() || "SUPER ADMIN",
        admin: adminLabel.trim() || "ADMIN",
        manager: managerLabel.trim() || "MANAGER",
        userTag: userTagLabel.trim() || "USER",
      },
      staffRoles,
      displayName: displayName.trim(),
      bio: bio.trim(),
      photoURL: photoURL.trim(),
      cardPhotoURL: cardPhotoURL.trim(),
      visibility,
      isSuperAdmin: isAppOwner || isDelegatedSuperAdmin,
      isAdmin: isAppOwner || isDelegatedSuperAdmin || isDelegatedAdmin,
      isManager:
        isAppOwner || isDelegatedSuperAdmin || isDelegatedAdmin || isDelegatedManager,
      isOwner: isAppOwner,
      isPremium: isPremiumUnlocked,
      pvcFrameId: selectedFrameId,
      cardFontId,
      cardTagline:
        cardTagline.trim() ||
        `${ownerLabel} • ${appSiteOwnerLabel} • ${superAdminLabel} • ${adminLabel} • ${managerLabel}`,
      plan: isAppOwner
        ? "owner_pro_free"
        : isStaffRole
        ? "staff_premium_free"
        : isPremiumUnlocked
        ? "premium"
        : "user_free",
      normalThemeId,
      normalBanners: safeNormalBanners,
      premiumBanners: safePremiumBanners,
      banners: isPremiumUnlocked ? safePremiumBanners : safeNormalBanners,
      links,
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, "users", user.uid), payload, { merge: true });
      await setDoc(doc(db, "publicProfiles", user.uid), payload, { merge: true });

      if (canOwnerOrAdminManageBanners) {
        await setDoc(
          doc(db, "appSettings", "globalBanners"),
          {
            ...(loginPhotoURL.trim() ? { loginPhotoURL: loginPhotoURL.trim() } : {}),
            normalThemeId,
            normalBanners: safeNormalBanners,
            ...(canFullControl ? { premiumBanners: safePremiumBanners, staffRoles } : {}),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }

      setStatusMsg(
        lang === "bn"
          ? "লগইন ফটো, নরমাল ব্যানার/পোস্টার, 3D রোল ট্যাগ ও প্রোফাইল সেভ হয়েছে!"
          : "Login photo, normal banners/posters, 3D role tags & profile saved!"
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

  const handleSubmitUtr = async (e) => {
    e.preventDefault();
    if (!user || !utrRef.trim()) return;
    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          premiumRequest: {
            utr: utrRef.trim(),
            amount: PREMIUM_AMOUNT,
            status: "pending_verification",
            requestedAt: serverTimestamp(),
          },
        },
        { merge: true }
      );
      setUtrRef("");
      setShowPremiumModal(false);
      setStatusMsg(
        lang === "bn"
          ? "পেমেন্ট রেফারেন্স (UTR) পাঠানো হয়েছে! ভেরিফিকেশনের পর প্রিমিয়াম ও VIP ফ্রেম চালু হবে।"
          : "Payment reference submitted! Premium & VIP frames will activate after verification."
      );
    } catch (err) {
      setStatusMsg(err.message);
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

  const renderNameAndAuthorityBlock = (
    nameText,
    styleObj,
    frameObj,
    ownerFlag,
    vipText,
    idText,
    labelsObj,
    roleKey,
    premiumFlag,
    centered = false
  ) => {
    const lblOwner = labelsObj?.owner || ownerLabel || "APP OWNER";
    const lblAppSiteOwner = labelsObj?.appSiteOwner || appSiteOwnerLabel || "APP SITE OWNER";
    const lblSuper = labelsObj?.superAdmin || superAdminLabel || "SUPER ADMIN";
    const lblAdmin = labelsObj?.admin || adminLabel || "ADMIN";
    const lblManager = labelsObj?.manager || managerLabel || "MANAGER";
    const lblUser = labelsObj?.userTag || userTagLabel || "USER";
    const hasStaff =
      roleKey === "manager" || roleKey === "super_admin" || roleKey === "admin";

    return (
      <div style={{ textAlign: centered ? "center" : "left" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: centered ? "center" : "flex-start",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: 23,
              fontWeight: 900,
              fontStyle: styleObj.cssFontStyle,
              fontFamily: styleObj.cssFontFamily,
              background: frameObj.nameGradient,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {nameText || "User"}
          </span>
          {(ownerFlag || premiumFlag) && <VerifiedBlueTick size={19} />}
          <span
            style={{
              fontSize: 10,
              fontWeight: 900,
              padding: "3px 9px",
              borderRadius: 999,
              background: "linear-gradient(90deg, #fde047, #f472b6, #38bdf8)",
              color: "#090d16",
              boxShadow: "0 0 12px rgba(251, 191, 36, 0.5)",
            }}
          >
            ID #{idText}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            gap: 6,
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: centered ? "center" : "flex-start",
            marginTop: 8,
          }}
        >
          {!ownerFlag && !hasStaff && <ThreeDUserTag label={lblUser} />}
          <span
            style={{
              fontSize: 10,
              fontWeight: 800,
              padding: "4px 10px",
              borderRadius: 999,
              background: "rgba(237, 233, 254, 0.92)",
              color: "#5b21b6",
              border: "1px solid rgba(196, 181, 253, 0.8)",
            }}
          >
            {vipText}
          </span>

          {ownerFlag && (
            <>
              <span className="linkora-3d-role-pill role-3d-app-owner">
                <span>👑</span>
                <span>{lblOwner}</span>
              </span>
              <span className="linkora-3d-role-pill role-3d-app-site-owner">
                <span>🛡️</span>
                <span>{lblAppSiteOwner}</span>
              </span>
              <span className="linkora-3d-role-pill role-3d-super-admin">
                <span>⚡</span>
                <span>{lblSuper}</span>
              </span>
              <span className="linkora-3d-role-pill role-3d-admin">
                <span>💎</span>
                <span>{lblAdmin}</span>
              </span>
              <span className="linkora-3d-role-pill role-3d-manager">
                <span>🎯</span>
                <span>{lblManager}</span>
              </span>
            </>
          )}

          {!ownerFlag && roleKey === "super_admin" && (
            <span className="linkora-3d-role-pill role-3d-super-admin">
              <span>⚡</span>
              <span>{lblSuper}</span>
            </span>
          )}
          {!ownerFlag && roleKey === "admin" && (
            <span className="linkora-3d-role-pill role-3d-admin">
              <span>💎</span>
              <span>{lblAdmin}</span>
            </span>
          )}
          {!ownerFlag && roleKey === "manager" && (
            <span className="linkora-3d-role-pill role-3d-manager">
              <span>🎯</span>
              <span>{lblManager}</span>
            </span>
          )}
        </div>
      </div>
    );
  };

  const renderAnimatedAvatarFrame = (
    imgSrc,
    altText,
    frameObj,
    size = 114,
    compact = false,
    showVerify = false
  ) => {
    const outerSize = size + (compact ? 14 : 24);
    return (
      <div
        className="linkora-anim-frame-wrap"
        style={{
          width: outerSize,
          height: outerSize,
          margin: compact ? 0 : "-54px auto 12px",
          position: "relative",
          zIndex: 2,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {!compact && (
          <div
            style={{
              position: "absolute",
              top: -12,
              left: "50%",
              transform: "translateX(-50%)",
              background: "linear-gradient(90deg, #fde047, #f59e0b, #ec4899, #38bdf8)",
              color: "#090d16",
              fontSize: 10,
              fontWeight: 900,
              padding: "2px 10px",
              borderRadius: 999,
              border: "2px solid #ffffff",
              zIndex: 4,
              whiteSpace: "nowrap",
            }}
          >
            VIP 3D
          </div>
        )}

        <div
          className="linkora-animated-aura"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: frameObj.ringGradient,
            boxShadow: `0 0 22px ${frameObj.borderColor}, 0 0 38px rgba(244, 114, 182, 0.55)`,
          }}
        />

        {imgSrc ? (
          <img
            src={imgSrc}
            alt={altText || "Profile"}
            style={{
              width: size,
              height: size,
              borderRadius: "50%",
              objectFit: "cover",
              position: "relative",
              zIndex: 2,
              border: "3px solid #090d16",
              display: "block",
            }}
          />
        ) : (
          <div
            style={{
              width: size,
              height: size,
              borderRadius: "50%",
              background: "#1e293b",
              color: "#f8fafc",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              fontSize: Math.round(size * 0.34),
              position: "relative",
              zIndex: 2,
              border: "3px solid #090d16",
            }}
          >
            {(altText || "L").slice(0, 1).toUpperCase()}
          </div>
        )}

        {showVerify && (
          <div
            style={{
              position: "absolute",
              bottom: compact ? -2 : 2,
              right: compact ? -2 : 4,
              zIndex: 5,
              background: "#090d16",
              borderRadius: "50%",
              padding: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <VerifiedBlueTick size={compact ? 18 : 22} />
          </div>
        )}
      </div>
    );
  };

  const renderBannerSlider = (items) => {
    const list = Array.isArray(items) && items.length > 0 ? items : DEFAULT_NORMAL_BANNERS;
    const safeIndex = slideIndex % list.length;

    return (
      <div
        style={{
          position: "relative",
          borderRadius: 18,
          overflow: "hidden",
          marginBottom: 14,
          border: "1.5px solid rgba(148, 163, 184, 0.35)",
          background: "#0f172a",
          boxShadow: "0 10px 24px rgba(15, 23, 42, 0.18)",
        }}
      >
        <img
          src={list[safeIndex]}
          alt={`Banner ${safeIndex + 1}`}
          style={{
            width: "100%",
            height: 165,
            objectFit: "cover",
            display: "block",
            transition: "all 0.35s ease",
          }}
        />
        {list.length > 1 && (
          <div
            style={{
              position: "absolute",
              bottom: 8,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              gap: 6,
              background: "rgba(15, 23, 42, 0.55)",
              padding: "4px 10px",
              borderRadius: 999,
            }}
          >
            {list.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSlideIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                style={{
                  width: idx === safeIndex ? 18 : 8,
                  height: 8,
                  borderRadius: 999,
                  border: "none",
                  cursor: "pointer",
                  background: idx === safeIndex ? "#ffffff" : "rgba(255,255,255,0.5)",
                  transition: "all 0.25s ease",
                }}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  // শুধু ওনার ও অ্যাডমিনের জন্য আলাদা Normal User Banner কন্ট্রোল কার্ড
  const renderDedicatedNormalUserBannerPanel = () => {
    if (!canOwnerOrAdminManageBanners) return null;

    return (
      <div
        style={{
          background: "#ffffff",
          border: "2px solid #6366f1",
          borderRadius: 18,
          padding: 14,
          marginBottom: 18,
          boxShadow: "0 8px 22px rgba(79, 70, 229, 0.12)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
            marginBottom: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, color: "#1e1b4b" }}>
              {lang === "bn"
                ? "নরমাল ইউজার ব্যানার / পোস্টার কন্ট্রোল (শুধু Owner ও Admin)"
                : "Normal User Banner / Poster Control (Owner & Admin Only)"}
            </div>
            <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>
              {lang === "bn"
                ? "নরমাল ইউজারদের প্রোফাইলে কোন ছবি/পোস্টার দেখবে তা এখান থেকে বদলান বা আপলোড করুন।"
                : "Select, upload, or remove posters/banners shown to normal users."}
            </div>
          </div>
          <span
            style={{
              fontSize: 10,
              fontWeight: 900,
              padding: "4px 9px",
              borderRadius: 999,
              background: "#e0e7ff",
              color: "#3730a3",
            }}
          >
            {isAppOwner ? "OWNER LOCKED" : "ADMIN ACCESS"}
          </span>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
          {NORMAL_THEME_PRESETS.map((preset) => {
            const active = normalThemeId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectNormalThemePreset(preset)}
                style={{
                  padding: "6px 11px",
                  borderRadius: 8,
                  border: active ? "2px solid #4f46e5" : "1px solid #cbd5e1",
                  background: active ? "#e0e7ff" : "#f8fafc",
                  color: active ? "#312e81" : "#0f172a",
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {lang === "bn" ? preset.titleBn : preset.titleEn}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          <label
            style={{
              padding: "7px 12px",
              background: "#1e1b4b",
              color: "#fff",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {lang === "bn" ? "+ গ্যালারি থেকে ব্যানার/পোস্টার" : "+ Upload Banner/Poster"}
            <input
              type="file"
              accept="image/*"
              onChange={handleAddNormalBannerFile}
              style={{ display: "none" }}
            />
          </label>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <input
            type="text"
            value={newNormalBannerUrl}
            onChange={(e) => setNewNormalBannerUrl(e.target.value)}
            placeholder={
              lang === "bn"
                ? "নরমাল ইউজার ব্যানারের ছবির লিংক (URL) দিন..."
                : "Paste normal user banner photo URL..."
            }
            style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 12 }}
          />
          <button
            type="button"
            onClick={handleAddNormalBannerUrl}
            style={{
              padding: "8px 14px",
              background: "#4f46e5",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {lang === "bn" ? "যোগ করুন" : "Add"}
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {normalBanners.map((bUrl, idx) => (
            <div
              key={idx}
              style={{
                position: "relative",
                width: 104,
                height: 60,
                borderRadius: 8,
                overflow: "hidden",
                border: "2px solid #4f46e5",
              }}
            >
              <img src={bUrl} alt="Normal Banner" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              {normalBanners.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveNormalBanner(idx)}
                  style={{
                    position: "absolute",
                    top: 2,
                    right: 2,
                    background: "rgba(153,27,27,0.9)",
                    color: "#fff",
                    border: "none",
                    borderRadius: 4,
                    fontSize: 10,
                    cursor: "pointer",
                    padding: "1px 5px",
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderUniquePvcCard = () => {
    const hasFullPhoto = Boolean(cardPhotoURL && cardPhotoURL.trim());
    return (
      <div
        className="linkora-anim-card-border"
        style={{
          maxWidth: 460,
          margin: "16px auto",
          borderRadius: 20,
          padding: 20,
          color: "#f8fafc",
          background: hasFullPhoto
            ? `linear-gradient(180deg, rgba(9,13,22,0.58) 0%, rgba(9,13,22,0.72) 100%), url("${cardPhotoURL}") center/cover no-repeat`
            : activeFrame.bgGradient,
          border: `2.5px solid ${activeFrame.borderColor}`,
          position: "relative",
          overflow: "hidden",
          textAlign: "left",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {customLogoURL ? (
              <img
                src={customLogoURL}
                alt="Logo"
                style={{ width: 26, height: 26, borderRadius: 8, objectFit: "cover", border: `1.5px solid ${activeFrame.accentColor}` }}
              />
            ) : (
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  background: activeFrame.ringGradient,
                  color: "#090d16",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 900,
                  fontSize: 12,
                }}
              >
                L
              </span>
            )}
            <span style={{ fontSize: 10, letterSpacing: 1.2, color: activeFrame.accentColor, fontWeight: 900 }}>
              {BRAND_APP_NAME.toUpperCase()} VIP • {activeStyle.badgeText}
            </span>
          </div>

          <span
            style={{
              fontSize: 10,
              fontWeight: 900,
              padding: "4px 10px",
              borderRadius: 999,
              background: activeFrame.accentColor,
              color: "#090d16",
            }}
          >
            {isAppOwner ? `${ownerLabel} • ${appSiteOwnerLabel}` : lang === "bn" ? activeFrame.nameBn : activeFrame.nameEn}
          </span>
        </div>

        <div style={{ marginBottom: 14 }}>
          {renderNameAndAuthorityBlock(
            displayName,
            activeStyle,
            activeFrame,
            isAppOwner,
            vipLevelLabel,
            memberIdNumber,
            {
              owner: ownerLabel,
              appSiteOwner: appSiteOwnerLabel,
              superAdmin: superAdminLabel,
              admin: adminLabel,
              manager: managerLabel,
              userTag: userTagLabel,
            },
            delegatedRole || assignedRole,
            isPremiumUnlocked,
            false
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {photoURL ? (
              <img
                src={photoURL}
                alt="PVC DP"
                style={{
                  width: 66,
                  height: 66,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: `3px solid ${activeFrame.accentColor}`,
                }}
              />
            ) : (
              <div
                style={{
                  width: 66,
                  height: 66,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                }}
              >
                DP
              </div>
            )}
            <div>
              <div style={{ fontSize: 12, color: "#f8fafc", fontWeight: 700 }}>
                {links.length} {lang === "bn" ? "টি লিংক যুক্ত" : "Active Links"}
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 900,
                  marginTop: 3,
                  background: activeFrame.nameGradient,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                ID NO: #{memberIdNumber}
              </div>
              <div style={{ fontSize: 11, color: activeFrame.accentColor, marginTop: 4, fontWeight: 700 }}>
                Scan QR for Linkora Profile
              </div>
            </div>
          </div>

          {qrDataUrl && (
            <div
              style={{
                background: "#ffffff",
                padding: 6,
                borderRadius: 12,
                border: `2px solid ${activeFrame.accentColor}`,
                flexShrink: 0,
              }}
            >
              <img
                src={qrDataUrl}
                alt="PVC QR"
                style={{ width: 84, height: 84, display: "block" }}
              />
            </div>
          )}
        </div>

        <div
          style={{
            marginTop: 16,
            paddingTop: 10,
            borderTop: "1px dashed rgba(255,255,255,0.3)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 11,
            color: "#f1f5f9",
            gap: 8,
          }}
        >
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {cardTagline || `${ownerLabel} • ${appSiteOwnerLabel} • ${superAdminLabel} • ${adminLabel} • ${managerLabel}`}
          </span>
          <span style={{ color: activeFrame.accentColor, fontWeight: 800, flexShrink: 0 }}>
            {BRAND_APP_NAME.toUpperCase()}
          </span>
        </div>
      </div>
    );
  };

  const shared3dStyles = `
    @keyframes linkoraAuraSpin {
      0% { transform: rotate(0deg) scale(1); filter: hue-rotate(0deg); }
      50% { transform: rotate(180deg) scale(1.06); filter: hue-rotate(60deg); }
      100% { transform: rotate(360deg) scale(1); filter: hue-rotate(0deg); }
    }
    @keyframes linkoraCardGlow {
      0%, 100% { box-shadow: 0 12px 28px rgba(15, 23, 42, 0.28), 0 0 18px rgba(251, 191, 36, 0.45); }
      50% { box-shadow: 0 16px 36px rgba(15, 23, 42, 0.38), 0 0 34px rgba(236, 72, 153, 0.72); }
    }
    @keyframes linkora3dTagFloat {
      0%, 100% { transform: translateY(0px) rotateX(0deg); }
      50% { transform: translateY(-2px) rotateX(10deg); }
    }
    @keyframes linkoraRoleShine {
      0% { left: -120%; }
      100% { left: 160%; }
    }
    .linkora-animated-aura {
      animation: linkoraAuraSpin 4.5s linear infinite;
    }
    .linkora-anim-card-border {
      animation: linkoraCardGlow 2.4s ease-in-out infinite;
    }
    .linkora-3d-user-tag {
      animation: linkora3dTagFloat 2.8s ease-in-out infinite;
    }
    .linkora-3d-role-pill {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 10px;
      font-weight: 900;
      letter-spacing: 0.65px;
      padding: 4px 11px;
      border-radius: 999px;
      color: #ffffff;
      text-transform: uppercase;
      border: 1.5px solid rgba(255, 255, 255, 0.55);
      transform: perspective(500px) translateZ(4px);
      transition: transform 0.25s ease, filter 0.25s ease;
    }
    .linkora-3d-role-pill::after {
      content: "";
      position: absolute;
      top: 0;
      left: -120%;
      width: 55%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent);
      transform: skewX(-22deg);
      animation: linkoraRoleShine 3.2s infinite;
    }
    .linkora-3d-role-pill:hover {
      transform: perspective(500px) translateY(-2px) scale(1.04);
      filter: brightness(1.12);
    }
    .role-3d-app-owner {
      background: linear-gradient(135deg, #f59e0b 0%, #ea580c 52%, #db2777 100%);
      box-shadow: 0 4px 14px rgba(245, 158, 11, 0.55), inset 0 1.5px 1px rgba(255, 255, 255, 0.7);
    }
    .role-3d-app-site-owner {
      background: linear-gradient(135deg, #7c3aed 0%, #c026d3 52%, #f59e0b 100%);
      box-shadow: 0 4px 14px rgba(192, 38, 211, 0.55), inset 0 1.5px 1px rgba(255, 255, 255, 0.7);
    }
    .role-3d-super-admin {
      background: linear-gradient(135deg, #e11d48 0%, #9333ea 100%);
      box-shadow: 0 4px 14px rgba(225, 29, 72, 0.5), inset 0 1.5px 1px rgba(255, 255, 255, 0.65);
    }
    .role-3d-admin {
      background: linear-gradient(135deg, #0284c7 0%, #4f46e5 100%);
      box-shadow: 0 4px 14px rgba(2, 132, 199, 0.5), inset 0 1.5px 1px rgba(255, 255, 255, 0.65);
    }
    .role-3d-manager {
      background: linear-gradient(135deg, #059669 0%, #0d9488 100%);
      box-shadow: 0 4px 14px rgba(5, 150, 105, 0.5), inset 0 1.5px 1px rgba(255, 255, 255, 0.65);
    }
    .linkora-app-shell {
      max-width: 820px;
      margin: 0 auto;
      padding: 12px 14px 88px;
      font-family: sans-serif;
      background: linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%);
      min-height: 100vh;
    }
    .linkora-bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 40;
      background: rgba(9, 13, 22, 0.94);
      backdrop-filter: blur(12px);
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      padding: 8px 12px;
      display: flex;
      justify-content: center;
    }
    .linkora-bottom-nav-inner {
      width: 100%;
      max-width: 820px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }
  `;

  if (viewMode) {
    if (publicLoading) {
      return (
        <div style={{ padding: 28, fontFamily: "sans-serif", textAlign: "center" }}>
          Loading {BRAND_APP_NAME} profile...
        </div>
      );
    }

    if (!publicProfile) {
      return (
        <div style={{ maxWidth: 440, margin: "60px auto", padding: 24, fontFamily: "sans-serif", textAlign: "center" }}>
          <p>কোনো {BRAND_APP_NAME} প্রোফাইল বা লিংক পাওয়া যায়নি।</p>
        </div>
      );
    }

    const savedLinks = Array.isArray(publicProfile.links) ? publicProfile.links : [];
    const pubFrame = VIP_FRAMES.find((f) => f.id === publicProfile.pvcFrameId) || VIP_FRAMES[0];
    const pubStyle = UNIQUE_CARD_STYLES.find((f) => f.id === publicProfile.cardFontId) || UNIQUE_CARD_STYLES[0];
    const pubId = publicProfile.memberId || getUserIdBadge(publicProfile.email, targetUid);
    const pubOwner = Boolean(publicProfile.isOwner || pubId === OWNER_FIRST_ID);
    const pubIsPremium = Boolean(pubOwner || publicProfile.isPremium);
    const pubVip = publicProfile.vipLevel || (pubOwner ? "VIP LVL MAX • OWNER" : "VIP LVL 3");
    const pubCardBg = publicProfile.profileBgURL
      ? `linear-gradient(180deg, rgba(9,13,22,0.56) 0%, rgba(9,13,22,0.74) 100%), url("${publicProfile.profileBgURL}") center/cover no-repeat`
      : pubFrame.bgGradient;

    const pubBannerList = pubIsPremium
      ? Array.isArray(publicProfile.premiumBanners) && publicProfile.premiumBanners.length > 0
        ? publicProfile.premiumBanners
        : publicProfile.banners || DEFAULT_PREMIUM_BANNERS
      : Array.isArray(publicProfile.normalBanners) && publicProfile.normalBanners.length > 0
      ? publicProfile.normalBanners
      : publicProfile.banners
      ? [publicProfile.banners[0]]
      : DEFAULT_NORMAL_BANNERS;

    return (
      <div
        style={{
          maxWidth: 480,
          margin: "12px auto",
          padding: 16,
          fontFamily: "sans-serif",
          textAlign: "center",
        }}
      >
        <style>{shared3dStyles}</style>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "#090d16",
            color: "#f8fafc",
            padding: "11px 14px",
            borderRadius: 16,
            marginBottom: 14,
            border: `1.5px solid ${pubFrame.borderColor}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {publicProfile.customLogoURL ? (
              <img
                src={publicProfile.customLogoURL}
                alt="Logo"
                style={{ width: 28, height: 28, borderRadius: 8, objectFit: "cover" }}
              />
            ) : (
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: pubFrame.accentColor,
                  color: "#090d16",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 900,
                  fontSize: 12,
                }}
              >
                L
              </span>
            )}
            <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: 0.6 }}>
              {BRAND_APP_NAME}
            </span>
          </div>
          <span
            style={{
              fontSize: 10,
              fontWeight: 800,
              padding: "3px 9px",
              borderRadius: 999,
              background: "rgba(34, 197, 94, 0.2)",
              color: "#86efac",
            }}
          >
            LIVE APP HUB
          </span>
        </div>

        {renderBannerSlider(pubBannerList)}

        <div
          className="linkora-anim-card-border"
          style={{
            background: pubCardBg,
            border: `2.5px solid ${pubFrame.borderColor}`,
            borderRadius: 22,
            padding: "0 16px 20px",
            color: "#f8fafc",
            marginBottom: 18,
          }}
        >
          {renderAnimatedAvatarFrame(
            publicProfile.photoURL,
            publicProfile.displayName,
            pubFrame,
            114,
            false,
            Boolean(pubOwner || publicProfile.isPremium)
          )}

          {renderNameAndAuthorityBlock(
            publicProfile.displayName,
            pubStyle,
            pubFrame,
            pubOwner,
            pubVip,
            pubId,
            publicProfile.roleLabels,
            publicProfile.assignedRole,
            Boolean(publicProfile.isPremium),
            true
          )}

          {publicProfile.bio && (
            <p style={{ margin: "12px 0 0", color: "#e2e8f0", fontSize: 13 }}>
              {publicProfile.bio}
            </p>
          )}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 10,
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            padding: 14,
            marginBottom: 16,
          }}
        >
          {[
            { label: "Links", badge: String(savedLinks.length), bg: "#dbeafe", color: "#1d4ed8" },
            { label: "VIP Tier", badge: pubOwner ? "MAX" : "VIP", bg: "#fef3c7", color: "#92400e" },
            { label: "ID Card", badge: pubId, bg: "#ede9fe", color: "#6d28d9" },
            { label: "Verified", badge: "✓", bg: "#dcfce7", color: "#15803d" },
          ].map((tile) => (
            <div key={tile.label} style={{ textAlign: "center" }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  background: tile.bg,
                  color: tile.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 6px",
                  fontWeight: 900,
                  fontSize: 12,
                }}
              >
                {tile.badge}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#0f172a" }}>{tile.label}</div>
            </div>
          ))}
        </div>

        {savedLinks.length === 0 ? (
          <p style={{ color: "#64748b" }}>এখনো কোনো লিংক যুক্ত করা হয়নি।</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {savedLinks.map((item) => {
              const badge = getPlatformBadge(item.platform, item.title);
              return (
                <a
                  key={item.id || item.url}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "13px 16px",
                    borderRadius: 16,
                    background: "linear-gradient(90deg, #0f172a, #1e293b)",
                    color: "#fff",
                    textDecoration: "none",
                    fontWeight: 600,
                    border: "1px solid rgba(255,255,255,0.1)",
                    boxShadow: "0 6px 14px rgba(15, 23, 42, 0.16)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: "50%",
                        background: badge.bg,
                        color: badge.color,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 10,
                        fontWeight: 900,
                        flexShrink: 0,
                      }}
                    >
                      {badge.short}
                    </span>
                    <span>{item.title || item.platform || "Open Link"}</span>
                  </div>
                  <span style={{ fontSize: 12, color: pubFrame.accentColor }}>OPEN ↗</span>
                </a>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ padding: 24, fontFamily: "sans-serif", textAlign: "center" }}>
        Loading {BRAND_APP_NAME}...
      </div>
    );
  }

  // Login Screen
  if (!user) {
    return (
      <div
        className="linkora-3d-full-login"
        style={{
          minHeight: "100vh",
          width: "100%",
          padding: 20,
          fontFamily: "sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          color: "#f8fafc",
          background: "linear-gradient(135deg, #090d16 0%, #3b0764 48%, #0369a1 100%)",
        }}
      >
        <style>{`
          @keyframes linkora3dPhotoMotion {
            0% {
              transform: perspective(900px) scale(1.06) rotateY(-5deg) rotateX(3deg);
              filter: hue-rotate(0deg) saturate(1.25) contrast(1.1);
            }
            33% {
              transform: perspective(900px) scale(1.14) rotateY(4deg) rotateX(-2deg);
              filter: hue-rotate(18deg) saturate(1.4) contrast(1.16);
            }
            66% {
              transform: perspective(900px) scale(1.18) rotateY(-4deg) rotateX(4deg);
              filter: hue-rotate(-18deg) saturate(1.45) contrast(1.18);
            }
            100% {
              transform: perspective(900px) scale(1.06) rotateY(-5deg) rotateX(3deg);
              filter: hue-rotate(0deg) saturate(1.25) contrast(1.1);
            }
          }
          @keyframes linkora3dColorSweep {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          .linkora-3d-photo-bg {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            z-index: 0;
            animation: linkora3dPhotoMotion 8s ease-in-out infinite;
          }
          .linkora-3d-color-sweep {
            position: fixed;
            inset: 0;
            z-index: 1;
            background: linear-gradient(
              130deg,
              rgba(9, 13, 22, 0.34) 0%,
              rgba(236, 72, 153, 0.26) 32%,
              rgba(139, 92, 246, 0.28) 65%,
              rgba(250, 204, 21, 0.2) 100%
            );
            background-size: 280% 280%;
            animation: linkora3dColorSweep 7s ease infinite;
          }
        `}</style>

        {!useFallbackColorBg && (
          <img
            src={loginPhotoSrc}
            alt="Login 3D Background"
            onError={() => {
              if (loginPhotoURL && loginPhotoSrc !== USER_LOGIN_PHOTO_PATH) {
                setLoginPhotoSrc(USER_LOGIN_PHOTO_PATH);
              } else if (loginPhotoSrc !== DEFAULT_NORMAL_BANNERS[0]) {
                setLoginPhotoSrc(DEFAULT_NORMAL_BANNERS[0]);
              } else {
                setUseFallbackColorBg(true);
              }
            }}
            className="linkora-3d-photo-bg"
          />
        )}

        <div className="linkora-3d-color-sweep" />

        <div
          style={{
            width: "100%",
            maxWidth: 430,
            background: "rgba(9, 13, 22, 0.68)",
            backdropFilter: "blur(14px)",
            border: "2px solid rgba(250, 204, 21, 0.72)",
            borderRadius: 24,
            padding: 26,
            position: "relative",
            zIndex: 2,
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.72), 0 0 34px rgba(236, 72, 153, 0.45)",
            textAlign: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <h2 style={{ margin: 0, fontSize: 30, fontWeight: 900, letterSpacing: 0.6 }}>
              {BRAND_APP_NAME}
            </h2>
            <VerifiedBlueTick size={22} />
          </div>

          <p style={{ color: "#e2e8f0", margin: "8px 0 22px", fontSize: 13 }}>
            Smart Profile, Social Hub & VIP Card • Start ID #{OWNER_FIRST_ID}
          </p>

          <button
            onClick={handleGoogleLogin}
            style={{
              width: "100%",
              padding: "14px 20px",
              background: "linear-gradient(90deg, #2563eb, #7c3aed, #db2777)",
              color: "#fff",
              border: "none",
              borderRadius: 14,
              cursor: "pointer",
              fontSize: 15,
              fontWeight: 800,
              boxShadow: "0 10px 24px rgba(124, 58, 237, 0.5)",
            }}
          >
            Continue with Google
          </button>

          {statusMsg && <p style={{ color: "#fda4af", marginTop: 12, fontSize: 13 }}>{statusMsg}</p>}
        </div>
      </div>
    );
  }

  const currentPlaceholder =
    POPULAR_PLATFORMS.find((p) => p.label === platform)?.placeholder ||
    "https://example.com/your-link";

  const heroCardBackground =
    profileBgURL && profileBgURL.trim()
      ? `linear-gradient(180deg, rgba(9, 13, 22, 0.56) 0%, rgba(9, 13, 22, 0.74) 100%), url("${profileBgURL}") center/cover no-repeat`
      : activeFrame.bgGradient;

  return (
    <div className="linkora-app-shell">
      <style>{shared3dStyles}</style>

      {/* Native App Top Bar */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
          padding: "10px 14px",
          borderRadius: 16,
          background: "rgba(9, 13, 22, 0.94)",
          backdropFilter: "blur(10px)",
          color: "#f8fafc",
          border: "1px solid rgba(255,255,255,0.12)",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {customLogoURL ? (
            <img
              src={customLogoURL}
              alt="Logo"
              style={{ width: 34, height: 34, borderRadius: 10, objectFit: "cover", border: "1.5px solid #38bdf8" }}
            />
          ) : (
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                background: activeFrame.ringGradient,
                color: "#090d16",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 900,
                fontSize: 14,
              }}
            >
              L
            </span>
          )}
          <strong style={{ fontSize: 18 }}>{BRAND_APP_NAME}</strong>
          <span
            style={{
              fontSize: 10,
              fontWeight: 800,
              padding: "3px 9px",
              borderRadius: 999,
              background: isPremiumUnlocked ? "rgba(34,197,94,0.2)" : "#1e293b",
              color: isPremiumUnlocked ? "#86efac" : "#cbd5e1",
            }}
          >
            {planTier}
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => setLang(lang === "bn" ? "en" : "bn")}
            style={{
              padding: "6px 12px",
              borderRadius: 8,
              border: "1px solid #334155",
              background: "#1e293b",
              color: "#f8fafc",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {lang === "bn" ? "English" : "বাংলা"}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              padding: "6px 12px",
              borderRadius: 8,
              border: "1px solid #334155",
              background: "#1e293b",
              color: "#f8fafc",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {lang === "bn" ? "লগআউট" : "Logout"}
          </button>
        </div>
      </div>

      {/* App Profile Hero Card */}
      <div
        className="linkora-anim-card-border"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: 14,
          marginBottom: 14,
          background: heroCardBackground,
          color: "#f8fafc",
          border: `2.5px solid ${activeFrame.borderColor}`,
          borderRadius: 22,
          padding: 18,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          {renderAnimatedAvatarFrame(
            photoURL,
            displayName,
            activeFrame,
            88,
            true,
            isPremiumUnlocked
          )}
          <div style={{ flex: 1, minWidth: 210 }}>
            {renderNameAndAuthorityBlock(
              displayName,
              activeStyle,
              activeFrame,
              isAppOwner,
              vipLevelLabel,
              memberIdNumber,
              {
                owner: ownerLabel,
                appSiteOwner: appSiteOwnerLabel,
                superAdmin: superAdminLabel,
                admin: adminLabel,
                manager: managerLabel,
                userTag: userTagLabel,
              },
              delegatedRole || assignedRole,
              isPremiumUnlocked,
              false
            )}
            <div style={{ fontSize: 11, color: "#cbd5e1", marginTop: 8 }}>
              {visibility.toUpperCase()} • {user.email}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 8,
            background: "rgba(15, 23, 42, 0.65)",
            padding: "12px 8px",
            borderRadius: 16,
            border: "1px solid rgba(255,255,255,0.14)",
            textAlign: "center",
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            style={{ background: "transparent", border: "none", cursor: "pointer", color: "#f8fafc" }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #3b82f6, #2563eb)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 5px",
                fontWeight: 900,
                fontSize: 13,
              }}
            >
              {links.length}
            </div>
            <div style={{ fontSize: 10, fontWeight: 700 }}>Links</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("qr")}
            style={{ background: "transparent", border: "none", cursor: "pointer", color: "#f8fafc" }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #10b981, #059669)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 5px",
                fontWeight: 900,
                fontSize: 11,
              }}
            >
              QR
            </div>
            <div style={{ fontSize: 10, fontWeight: 700 }}>QR Card</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("pvc")}
            style={{ background: "transparent", border: "none", cursor: "pointer", color: "#f8fafc" }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #a855f7, #ec4899)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 5px",
                fontWeight: 900,
                fontSize: 11,
              }}
            >
              VIP
            </div>
            <div style={{ fontSize: 10, fontWeight: 700 }}>PVC Card</div>
          </button>

          <button
            type="button"
            onClick={() => setShowPremiumModal(true)}
            style={{ background: "transparent", border: "none", cursor: "pointer", color: "#f8fafc" }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #f59e0b, #eab308)",
                color: "#090d16",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 5px",
                fontWeight: 900,
                fontSize: 11,
              }}
            >
              {isPremiumUnlocked ? "PRO" : "₹99"}
            </div>
            <div style={{ fontSize: 10, fontWeight: 700 }}>
              {isPremiumUnlocked ? "Active" : "Upgrade"}
            </div>
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(115px, 1fr))", gap: 8 }}>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            style={{
              padding: "9px 10px",
              borderRadius: 12,
              border: "none",
              cursor: "pointer",
              background: activeTab === "profile" ? "#2563eb" : "#e2e8f0",
              color: activeTab === "profile" ? "#fff" : "#0f172a",
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            {lang === "bn" ? "1. প্রোফাইল ও লিংক" : "1. Profile & Links"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("qr")}
            style={{
              padding: "9px 10px",
              borderRadius: 12,
              border: "none",
              cursor: "pointer",
              background: activeTab === "qr" ? "#2563eb" : "#e2e8f0",
              color: activeTab === "qr" ? "#fff" : "#0f172a",
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            {lang === "bn" ? "2. QR কোড" : "2. QR Code"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pvc")}
            style={{
              padding: "9px 10px",
              borderRadius: 12,
              border: "none",
              cursor: "pointer",
              background: activeTab === "pvc" ? "#7c3aed" : "#ede9fe",
              color: activeTab === "pvc" ? "#fff" : "#5b21b6",
              fontWeight: 800,
              fontSize: 12,
            }}
          >
            {lang === "bn" ? "3. PVC কার্ড" : "3. PVC Card"}
          </button>
          <button
            type="button"
            onClick={() => setShowPremiumModal(true)}
            style={{
              padding: "9px 10px",
              borderRadius: 12,
              border: "none",
              cursor: "pointer",
              background: "#fef3c7",
              color: "#92400e",
              fontWeight: 800,
              fontSize: 12,
            }}
          >
            {isPremiumUnlocked ? "4. Premium (Active)" : "4. Premium"}
          </button>
          <a
            href={linksPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "9px 10px",
              borderRadius: 12,
              background: "#ffffff",
              color: "#090d16",
              textDecoration: "none",
              fontWeight: 800,
              fontSize: 12,
              textAlign: "center",
            }}
          >
            {lang === "bn" ? "5. লাইভ হাব" : "5. Live Hub"}
          </a>
        </div>
      </div>

      {/* ব্যানার / পোস্টার স্লাইডার */}
      {renderBannerSlider(activeUserBannerList)}

      {/* শুধু Owner ও Admin-এর জন্য আলাদা Normal User Banner কন্ট্রোল */}
      {renderDedicatedNormalUserBannerPanel()}

      {showPremiumModal && (
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #f59e0b",
            borderRadius: 16,
            padding: 16,
            marginBottom: 18,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, color: "#92400e" }}>
              {isAppOwner
                ? `${ownerLabel} • ${appSiteOwnerLabel} • ${superAdminLabel} • ${adminLabel} • ${managerLabel} Status`
                : isStaffRole
                ? `${String(delegatedRole).replace("_", " ").toUpperCase()} Free Premium`
                : `Upgrade to ${BRAND_APP_NAME} Premium (${PREMIUM_PRICE})`}
            </h3>
            <button
              type="button"
              onClick={() => setShowPremiumModal(false)}
              style={{ border: "none", background: "transparent", fontSize: 18, cursor: "pointer" }}
            >
              ✕
            </button>
          </div>

          {isPremiumUnlocked ? (
            <p style={{ margin: "10px 0 0", color: "#166534", fontWeight: 600 }}>
              {lang === "bn"
                ? `আপনার অ্যাকাউন্টে (ID #${memberIdNumber}) প্রিমিয়াম আনলক করা আছে—সব VIP ফ্রেম, প্রিমিয়াম ব্যানার, QR কার্ড ও HD PVC কার্ড ডাউনলোড চালু আছে।`
                : `Premium is unlocked for ID #${memberIdNumber}—all VIP frames, premium banners, QR card & HD PVC Card downloads are active.`}
            </p>
          ) : (
            <div style={{ marginTop: 12 }}>
              <p style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 700, color: "#92400e" }}>
                {lang === "bn"
                  ? `ফ্রি ব্যবহার: QR কার্ড (${freeQrDownloadsUsed}/${FREE_QR_CARD_LIMIT} ব্যবহৃত), PVC কার্ড (${freePvcDownloadsUsed}/${FREE_PVC_CARD_LIMIT} ব্যবহৃত)। আনলিমিটেড ডাউনলোডের জন্য ${PREMIUM_PRICE} প্রিমিয়াম নিন।`
                  : `Free quota: QR (${freeQrDownloadsUsed}/${FREE_QR_CARD_LIMIT} used), PVC (${freePvcDownloadsUsed}/${FREE_PVC_CARD_LIMIT} used). Upgrade to ${PREMIUM_PRICE} for unlimited downloads.`}
              </p>
              <p style={{ margin: "0 0 10px", fontSize: 14, fontWeight: 700, color: "#0f172a" }}>
                {lang === "bn"
                  ? `নিরাপদ QR স্ক্যান বা UPI অ্যাপের মাধ্যমে ${PREMIUM_PRICE} পেমেন্ট করুন:`
                  : `Pay ${PREMIUM_PRICE} by scanning the QR or via your UPI app:`}
              </p>

              <div
                style={{
                  background: "#ffffff",
                  padding: 12,
                  borderRadius: 12,
                  border: "1px solid #fde68a",
                  width: 224,
                  margin: "10px auto",
                  textAlign: "center",
                }}
              >
                <img
                  src={paymentQrSrc}
                  alt="Secure Payment QR"
                  onError={() => {
                    if (paymentQrSrc !== YOUR_UPI_QR_IMAGE) {
                      setPaymentQrSrc(YOUR_UPI_QR_IMAGE);
                    }
                  }}
                  style={{ width: 200, height: 200, objectFit: "contain", display: "block", margin: "0 auto" }}
                />
                <div style={{ fontSize: 11, color: "#475569", marginTop: 6, fontWeight: 700 }}>
                  VERIFIED QR • {PREMIUM_PRICE}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 12 }}>
                <a
                  href={upiIntentUrl}
                  style={{
                    padding: "8px 16px",
                    background: "#16a34a",
                    color: "#fff",
                    borderRadius: 8,
                    textDecoration: "none",
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  Pay {PREMIUM_PRICE} via UPI App
                </a>
              </div>

              <form onSubmit={handleSubmitUtr} style={{ display: "flex", gap: 8 }}>
                <input
                  type="text"
                  required
                  value={utrRef}
                  onChange={(e) => setUtrRef(e.target.value)}
                  placeholder="Enter UTR / Transaction ID"
                  style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
                <button
                  type="submit"
                  style={{
                    padding: "8px 14px",
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Submit
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {statusMsg && (
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: "#eff6ff",
            border: "1px solid #bfdbfe",
            color: "#1e3a8a",
            marginBottom: 16,
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          {statusMsg}
        </div>
      )}

      {activeTab === "profile" && (
        <div>
          <form
            onSubmit={handleSaveAll}
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 18,
              padding: 16,
              marginBottom: 20,
              boxShadow: "0 4px 14px rgba(15, 23, 42, 0.05)",
            }}
          >
            <h3 style={{ marginTop: 0 }}>
              {lang === "bn" ? "আপনার প্রোফাইল, ব্যাকগ্রাউন্ড ফটো ও DP" : "Your profile, background photo & DP"}
            </h3>

            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14, flexWrap: "wrap" }}>
              {photoURL ? (
                <img
                  src={photoURL}
                  alt="Selected DP"
                  style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", border: "2px solid #cbd5e1" }}
                />
              ) : (
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    background: "#e2e8f0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                  }}
                >
                  No DP
                </div>
              )}
              <div style={{ display: "grid", gap: 8 }}>
                <label
                  style={{
                    display: "inline-block",
                    padding: "8px 12px",
                    background: "#0f172a",
                    color: "#fff",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {lang === "bn" ? "ফোন/গ্যালারি থেকে DP বদলান" : "Choose DP from device"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleDpFileChange}
                    style={{ display: "none" }}
                  />
                </label>
                {user?.photoURL && (
                  <button
                    type="button"
                    onClick={handleResetGmailDp}
                    style={{
                      padding: "6px 10px",
                      background: "#f1f5f9",
                      color: "#334155",
                      border: "1px solid #cbd5e1",
                      borderRadius: 6,
                      cursor: "pointer",
                      fontSize: 12,
                    }}
                  >
                    {lang === "bn" ? "Gmail DP ব্যবহার করুন" : "Use Gmail DP"}
                  </button>
                )}
              </div>

              {canFullControl && (
                <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
                  {customLogoURL && (
                    <img
                      src={customLogoURL}
                      alt="Custom Logo Preview"
                      style={{ width: 36, height: 36, borderRadius: 8, objectFit: "cover", border: "1.5px solid #38bdf8" }}
                    />
                  )}
                  <label
                    style={{
                      padding: "7px 10px",
                      background: "#0284c7",
                      color: "#fff",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {lang === "bn" ? "+ কাস্টম লোগো দিন" : "+ Custom Logo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCustomLogoFileChange}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>
              )}
            </div>

            <div
              style={{
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: 12,
                marginBottom: 14,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#0f172a" }}>
                  {lang === "bn"
                    ? "প্রোফাইল কার্ডের ব্যাকগ্রাউন্ড ফটো (সবাই নিজের ফটো দিতে পারবেন)"
                    : "Profile Card Background Photo (Available for Everyone)"}
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  <label
                    style={{
                      padding: "6px 11px",
                      background: "#7c3aed",
                      color: "#fff",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {lang === "bn" ? "+ ব্যাকগ্রাউন্ড ফটো দিন" : "+ Upload Background"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfileBgFileChange}
                      style={{ display: "none" }}
                    />
                  </label>
                  {profileBgURL && (
                    <button
                      type="button"
                      onClick={() => setProfileBgURL("")}
                      style={{
                        padding: "6px 10px",
                        background: "#fee2e2",
                        color: "#991b1b",
                        border: "none",
                        borderRadius: 8,
                        cursor: "pointer",
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {lang === "bn" ? "মুছুন" : "Clear"}
                    </button>
                  )}
                </div>
              </div>
              <input
                type="text"
                value={profileBgURL}
                onChange={(e) => setProfileBgURL(e.target.value)}
                placeholder={
                  lang === "bn"
                    ? "অথবা ব্যাকগ্রাউন্ড ছবির লিংক (URL) দিন..."
                    : "Or paste background photo URL..."
                }
                style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 12 }}
              />
            </div>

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
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={lang === "bn" ? "নিজের সম্পর্কে সংক্ষেপে লিখুন..." : "Write a short bio..."}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}
            />

            <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>
              {lang === "bn" ? "অথবা DP ছবির লিংক (Photo URL)" : "Or paste DP Photo URL"}
            </label>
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
                borderRadius: 10,
                cursor: "pointer",
                fontWeight: 700,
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

          {canFullControl && (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 18,
                padding: 16,
                marginBottom: 20,
                boxShadow: "0 4px 14px rgba(15, 23, 42, 0.05)",
              }}
            >
              <h3 style={{ marginTop: 0 }}>
                {lang === "bn"
                  ? "ওনারের 3D রোল ট্যাগ (APP OWNER, APP SITE OWNER, SUPER ADMIN, ADMIN, MANAGER) ও স্টাফ কন্ট্রোল"
                  : "Owner 3D Role Tags & Staff Control (Owner Only)"}
              </h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                    1. App Owner Tag
                  </label>
                  <input
                    type="text"
                    value={ownerLabel}
                    onChange={(e) => setOwnerLabel(e.target.value)}
                    style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                    2. App Site Owner Tag
                  </label>
                  <input
                    type="text"
                    value={appSiteOwnerLabel}
                    onChange={(e) => setAppSiteOwnerLabel(e.target.value)}
                    style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                    3. Super Admin Tag
                  </label>
                  <input
                    type="text"
                    value={superAdminLabel}
                    onChange={(e) => setSuperAdminLabel(e.target.value)}
                    style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                    4. Admin Tag
                  </label>
                  <input
                    type="text"
                    value={adminLabel}
                    onChange={(e) => setAdminLabel(e.target.value)}
                    style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                    5. Manager Tag
                  </label>
                  <input
                    type="text"
                    value={managerLabel}
                    onChange={(e) => setManagerLabel(e.target.value)}
                    style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                    3D User Tag Text
                  </label>
                  <input
                    type="text"
                    value={userTagLabel}
                    onChange={(e) => setUserTagLabel(e.target.value)}
                    style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                  />
                </div>
              </div>

              <form
                onSubmit={handleAssignStaffRole}
                style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}
              >
                <input
                  type="email"
                  value={roleTargetEmail}
                  onChange={(e) => setRoleTargetEmail(e.target.value)}
                  placeholder={
                    lang === "bn"
                      ? "যাকে রোল + ফ্রি প্রিমিয়াম দেবেন তার Gmail..."
                      : "User Gmail to grant role + Free Premium..."
                  }
                  style={{ flex: 1, minWidth: 200, padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
                <select
                  value={roleTargetType}
                  onChange={(e) => setRoleTargetType(e.target.value)}
                  style={{ padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                >
                  <option value="admin">Admin (Banner Control + Free Premium)</option>
                  <option value="super_admin">Super Admin (Free Premium)</option>
                  <option value="manager">Manager (Free Premium)</option>
                </select>
                <button
                  type="submit"
                  style={{
                    padding: "8px 14px",
                    background: "#7c3aed",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontWeight: 700,
                  }}
                >
                  {lang === "bn" ? "রোল দিন" : "Assign Role"}
                </button>
              </form>

              {Object.keys(staffRoles).length > 0 && (
                <div style={{ display: "grid", gap: 6 }}>
                  {Object.entries(staffRoles).map(([mailKey, roleVal]) => (
                    <div
                      key={mailKey}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 10px",
                        borderRadius: 8,
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        fontSize: 12,
                      }}
                    >
                      <span>
                        <strong>{mailKey}</strong> → <b>{String(roleVal).replace("_", " ").toUpperCase()}</b> (FREE PREMIUM)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveStaffRole(mailKey)}
                        style={{
                          padding: "4px 8px",
                          background: "#fee2e2",
                          color: "#991b1b",
                          border: "none",
                          borderRadius: 6,
                          cursor: "pointer",
                          fontSize: 11,
                        }}
                      >
                        {lang === "bn" ? "সরান" : "Remove"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* লগইন ফটো (Owner / Admin) + প্রিমিয়াম ব্যানার কন্ট্রোল */}
          {canOwnerOrAdminManageBanners && (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 18,
                padding: 16,
                marginBottom: 20,
                boxShadow: "0 4px 14px rgba(15, 23, 42, 0.05)",
              }}
            >
              <h3 style={{ marginTop: 0 }}>
                {lang === "bn"
                  ? "লগইন পেজের ফটো ও প্রিমিয়াম ব্যানার কন্ট্রোল"
                  : "Login Page Photo & Premium Banners"}
              </h3>

              <div
                style={{
                  background: "#eef2ff",
                  border: "1px solid #818cf8",
                  borderRadius: 12,
                  padding: 12,
                  marginBottom: 14,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 800, color: "#1e1b4b", marginBottom: 6 }}>
                  {lang === "bn"
                    ? "লগইন পেজের ফটো (Owner ও Admin বদলাতে পারবেন)"
                    : "Login Page Photo (Editable by Owner & Admin)"}
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
                  <label
                    style={{
                      padding: "7px 12px",
                      background: "#4f46e5",
                      color: "#fff",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {lang === "bn" ? "+ গ্যালারি থেকে লগইন ফটো দিন" : "+ Choose Login Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLoginPhotoFileChange}
                      style={{ display: "none" }}
                    />
                  </label>
                  {loginPhotoURL && (
                    <button
                      type="button"
                      onClick={() => {
                        setLoginPhotoURL("");
                        setLoginPhotoSrc(USER_LOGIN_PHOTO_PATH);
                      }}
                      style={{
                        padding: "7px 10px",
                        background: "#fee2e2",
                        color: "#991b1b",
                        border: "none",
                        borderRadius: 8,
                        cursor: "pointer",
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {lang === "bn" ? "ডিফল্টে ফেরান" : "Reset Default"}
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={loginPhotoURL}
                  onChange={(e) => setLoginPhotoURL(e.target.value)}
                  placeholder={
                    lang === "bn"
                      ? "লগইন পেজের ছবির লিংক (URL) দিন..."
                      : "Paste login photo URL..."
                  }
                  style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #a5b4fc", fontSize: 12 }}
                />
              </div>

              {canFullControl && (
                <div
                  style={{
                    background: "#fdf4ff",
                    border: "1px solid #e879f9",
                    borderRadius: 12,
                    padding: 12,
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#701a75", marginBottom: 6 }}>
                    {lang === "bn"
                      ? "প্রিমিয়াম / VIP ইউজারদের আলাদা ব্যানার"
                      : "Premium / VIP Users Separate Banners"}
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                    <label
                      style={{
                        padding: "7px 12px",
                        background: "#7c3aed",
                        color: "#fff",
                        borderRadius: 8,
                        cursor: "pointer",
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {lang === "bn" ? "+ গ্যালারি থেকে প্রিমিয়াম ব্যানার" : "+ Upload Premium Banner"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAddPremiumBannerFile}
                        style={{ display: "none" }}
                      />
                    </label>
                  </div>

                  <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                    <input
                      type="text"
                      value={newPremiumBannerUrl}
                      onChange={(e) => setNewPremiumBannerUrl(e.target.value)}
                      placeholder={
                        lang === "bn"
                          ? "অথবা প্রিমিয়াম ব্যানার ছবির লিংক দিন..."
                          : "Or paste Premium banner URL..."
                      }
                      style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 12 }}
                    />
                    <button
                      type="button"
                      onClick={handleAddPremiumBannerUrl}
                      style={{
                        padding: "8px 14px",
                        background: "#c026d3",
                        color: "#fff",
                        border: "none",
                        borderRadius: 8,
                        cursor: "pointer",
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {lang === "bn" ? "যোগ করুন" : "Add"}
                    </button>
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {premiumBanners.map((bUrl, idx) => (
                      <div
                        key={idx}
                        style={{
                          position: "relative",
                          width: 96,
                          height: 56,
                          borderRadius: 8,
                          overflow: "hidden",
                          border: "1.5px solid #c026d3",
                        }}
                      >
                        <img src={bUrl} alt="Premium Banner" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        {premiumBanners.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemovePremiumBanner(idx)}
                            style={{
                              position: "absolute",
                              top: 2,
                              right: 2,
                              background: "rgba(153,27,27,0.85)",
                              color: "#fff",
                              border: "none",
                              borderRadius: 4,
                              fontSize: 10,
                              cursor: "pointer",
                              padding: "1px 4px",
                            }}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 10 Popular Platforms + Custom Link Builder */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 18,
              padding: 16,
              boxShadow: "0 4px 14px rgba(15, 23, 42, 0.05)",
            }}
          >
            <h3 style={{ marginTop: 0 }}>
              {lang === "bn"
                ? "জনপ্রিয় ১০টি প্ল্যাটফর্ম ও কাস্টম লিংক (Instagram, Facebook, WhatsApp, YouTube, Telegram...)"
                : "10 Popular Platforms & Custom Link"}
            </h3>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
              {POPULAR_PLATFORMS.map((p) => {
                const active = platform === p.label;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlatform(p.label)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 999,
                      border: active ? "2px solid #2563eb" : "1px solid #cbd5e1",
                      background: active ? "#eff6ff" : "#f8fafc",
                      color: active ? "#1d4ed8" : "#334155",
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setPlatform("Custom")}
                style={{
                  padding: "6px 10px",
                  borderRadius: 999,
                  border: platform === "Custom" ? "2px solid #7c3aed" : "1px solid #cbd5e1",
                  background: platform === "Custom" ? "#f3e8ff" : "#f8fafc",
                  color: platform === "Custom" ? "#6d28d9" : "#334155",
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                + Custom
              </button>
            </div>

            <form onSubmit={handleAddLink} style={{ display: "grid", gap: 10, marginBottom: 16 }}>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
              >
                {POPULAR_PLATFORMS.map((p) => (
                  <option key={p.id} value={p.label}>
                    {p.label}
                  </option>
                ))}
                <option value="Custom">
                  {lang === "bn" ? "কাস্টম লিংক (নিজে নাম ও ওয়েবসাইট দিন)" : "Custom Link"}
                </option>
              </select>

              {platform === "Custom" && (
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={
                    lang === "bn"
                      ? "ওয়েবসাইট বা লিংকের নাম (যেমন: আমার ওয়েবসাইট / স্টোর)"
                      : "Website or link title"
                  }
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
                  borderRadius: 10,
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
                {links.map((item) => {
                  const badge = getPlatformBadge(item.platform, item.title);
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: 10,
                        border: "1px solid #e2e8f0",
                        borderRadius: 12,
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
                        <span
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: "50%",
                            background: badge.bg,
                            color: badge.color,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 10,
                            fontWeight: 900,
                            flexShrink: 0,
                          }}
                        >
                          {badge.short}
                        </span>
                        <div style={{ overflow: "hidden" }}>
                          <strong>{item.title}</strong>
                          <div style={{ fontSize: 13, color: "#475569", wordBreak: "break-all" }}>
                            {item.url}
                          </div>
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
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* QR Code Tab */}
      {activeTab === "qr" && (
        <div
          style={{
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 18,
            padding: 20,
            textAlign: "center",
          }}
        >
          <h3 style={{ marginTop: 0 }}>
            {isPremiumUnlocked
              ? lang === "bn"
                ? "প্রিমিয়াম QR Connect Pro কার্ড"
                : "Premium QR Connect Pro Card"
              : lang === "bn"
              ? `আপনার QR কোড (বাকি ফ্রি ডাউনলোড: ${remainingFreeQr}/${FREE_QR_CARD_LIMIT})`
              : `Your QR Code (Free Downloads Left: ${remainingFreeQr}/${FREE_QR_CARD_LIMIT})`}
          </h3>

          <div
            style={{
              maxWidth: 460,
              margin: "12px auto",
              borderRadius: 22,
              padding: 16,
              color: "#ffffff",
              background: "linear-gradient(135deg, #070b24 0%, #161b54 45%, #3b0d6e 100%)",
              border: "2px solid #a855f7",
              boxShadow: "0 16px 36px rgba(22, 27, 84, 0.45)",
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 0.4 }}>
              {BRAND_APP_NAME} <span style={{ color: "#facc15" }}>Connect Pro</span>
            </div>
            <div style={{ fontSize: 11, color: "#e2e8f0", marginBottom: 14 }}>
              One QR • All Links • ID #{memberIdNumber}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
                gap: 12,
                alignItems: "center",
              }}
            >
              <div
                style={{
                  background: "rgba(15, 23, 42, 0.78)",
                  borderRadius: 16,
                  padding: 12,
                  border: "1.5px solid #38bdf8",
                }}
              >
                <div style={{ position: "relative", width: 72, height: 72, margin: "0 auto 8px" }}>
                  <img
                    src={photoURL || customLogoURL || DEFAULT_NORMAL_BANNERS[0]}
                    alt="Profile"
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "2.5px solid #facc15",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: -2,
                      right: -2,
                      background: "#090d16",
                      borderRadius: "50%",
                      padding: 2,
                    }}
                  >
                    <VerifiedBlueTick size={16} />
                  </div>
                </div>
                <div style={{ fontWeight: 800, fontSize: 14 }}>{displayName || "User"}</div>
                <div style={{ fontSize: 10, color: "#cbd5e1", marginBottom: 8 }}>
                  {links.length} Links Connected
                </div>
                <div style={{ display: "grid", gap: 5 }}>
                  {links.slice(0, 4).map((item) => {
                    const badge = getPlatformBadge(item.platform, item.title);
                    return (
                      <div
                        key={item.id}
                        style={{
                          padding: "5px 8px",
                          borderRadius: 999,
                          background: badge.bg,
                          color: badge.color,
                          fontSize: 11,
                          fontWeight: 800,
                          textAlign: "left",
                        }}
                      >
                        {badge.short} • {item.title}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ textAlign: "center" }}>
                {qrDataUrl && (
                  <div
                    style={{
                      position: "relative",
                      display: "inline-block",
                      background: "#ffffff",
                      padding: 8,
                      borderRadius: 16,
                      border: "3px solid #c084fc",
                    }}
                  >
                    <img
                      src={qrDataUrl}
                      alt="Premium QR"
                      style={{ width: 142, height: 142, display: "block" }}
                    />
                    {customLogoURL ? (
                      <img
                        src={customLogoURL}
                        alt="Center Logo"
                        style={{
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          width: 36,
                          height: 36,
                          borderRadius: "50%",
                          objectFit: "cover",
                          border: "2px solid #facc15",
                        }}
                      />
                    ) : (
                      <span
                        style={{
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          width: 34,
                          height: 34,
                          borderRadius: "50%",
                          background: "#090d16",
                          color: "#facc15",
                          border: "2px solid #facc15",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 11,
                          fontWeight: 900,
                        }}
                      >
                        L
                      </span>
                    )}
                  </div>
                )}
                <div
                  style={{
                    marginTop: 10,
                    padding: "6px 12px",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #7c3aed, #ec4899)",
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  Scan Me & Connect Instantly
                </div>
              </div>
            </div>
          </div>

          <p style={{ fontSize: 13, color: "#475569", wordBreak: "break-all" }}>{linksPageUrl}</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 12 }}>
            <button
              type="button"
              disabled={downloadingQrCard}
              onClick={handleDownloadFullQrCard}
              style={{
                padding: "10px 18px",
                background: canDownloadQrCard ? "#16a34a" : "#f59e0b",
                color: "#fff",
                border: "none",
                borderRadius: 10,
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              {downloadingQrCard
                ? lang === "bn"
                  ? "পুরো কার্ড তৈরি হচ্ছে..."
                  : "Generating Full Card..."
                : canDownloadQrCard
                ? lang === "bn"
                  ? `পুরো QR কার্ড ডাউনলোড (PNG)${!isPremiumUnlocked ? ` • ${remainingFreeQr} ফ্রি` : ""}`
                  : `Download Full QR Card (PNG)${!isPremiumUnlocked ? ` • ${remainingFreeQr} Free` : ""}`
                : lang === "bn"
                ? `ফ্রি সীমা শেষ • প্রিমিয়াম নিন (${PREMIUM_PRICE})`
                : `Free Limit Reached • Get Premium (${PREMIUM_PRICE})`}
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
                borderRadius: 10,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {lang === "bn" ? "লিংক কপি করুন" : "Copy Link"}
            </button>
          </div>
        </div>
      )}

      {/* PVC Card Tab */}
      {activeTab === "pvc" && (
        <div
          style={{
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 18,
            padding: 20,
            textAlign: "center",
          }}
        >
          <h3 style={{ marginTop: 0 }}>
            {lang === "bn"
              ? `ইউনিক প্রিমিয়াম PVC কার্ড ও VIP ফ্রেম${!isPremiumUnlocked ? ` (বাকি ফ্রি: ${remainingFreePvc}/${FREE_PVC_CARD_LIMIT})` : ""}`
              : `Unique Premium PVC Card & VIP Frames${!isPremiumUnlocked ? ` (Free Left: ${remainingFreePvc}/${FREE_PVC_CARD_LIMIT})` : ""}`}
          </h3>

          <div>
            <div
              style={{
                display: "flex",
                gap: 8,
                justifyContent: "center",
                flexWrap: "wrap",
                marginBottom: 12,
              }}
            >
              {VIP_FRAMES.map((frame) => {
                const selected = frame.id === selectedFrameId;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setSelectedFrameId(frame.id)}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 999,
                      border: `2px solid ${frame.borderColor}`,
                      background: selected ? frame.borderColor : "#f8fafc",
                      color: selected ? "#090d16" : "#0f172a",
                      fontWeight: 700,
                      fontSize: 12,
                      cursor: "pointer",
                    }}
                  >
                    {lang === "bn" ? frame.nameBn : frame.nameEn}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                maxWidth: 460,
                margin: "0 auto 14px",
                display: "grid",
                gap: 8,
                textAlign: "left",
                background: "#f8fafc",
                padding: 12,
                borderRadius: 12,
                border: "1px solid #e2e8f0",
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: "#0f172a" }}>
                {lang === "bn"
                  ? "পুরো PVC কার্ডের ব্যাকগ্রাউন্ড ফটো (যেকোনো ফটো দিন)"
                  : "Full PVC Card Photo Background (Any Photo)"}
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <label
                  style={{
                    padding: "7px 12px",
                    background: "#0f172a",
                    color: "#fff",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {lang === "bn" ? "+ গ্যালারি থেকে ফটো" : "+ Upload Card Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCardBgFileChange}
                    style={{ display: "none" }}
                  />
                </label>
                {cardPhotoURL && (
                  <button
                    type="button"
                    onClick={() => setCardPhotoURL("")}
                    style={{
                      padding: "7px 10px",
                      background: "#fee2e2",
                      color: "#991b1b",
                      border: "none",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {lang === "bn" ? "ফটো মুছুন" : "Clear Photo"}
                  </button>
                )}
              </div>

              <div style={{ display: "flex", gap: 6 }}>
                <input
                  type="text"
                  value={newCardPhotoUrl}
                  onChange={(e) => setNewCardPhotoUrl(e.target.value)}
                  placeholder={
                    lang === "bn"
                      ? "অথবা কার্ডের ছবির লিংক (URL) দিন..."
                      : "Or paste card photo URL..."
                  }
                  style={{
                    flex: 1,
                    padding: "7px 10px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    fontSize: 12,
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newCardPhotoUrl.trim()) {
                      setCardPhotoURL(newCardPhotoUrl.trim());
                      setNewCardPhotoUrl("");
                    }
                  }}
                  style={{
                    padding: "7px 12px",
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {lang === "bn" ? "লাগান" : "Apply"}
                </button>
              </div>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", marginTop: 4 }}>
                {UNIQUE_CARD_STYLES.map((styleItem) => (
                  <button
                    key={styleItem.id}
                    type="button"
                    onClick={() => setCardFontId(styleItem.id)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: 8,
                      border: cardFontId === styleItem.id ? "2px solid #7c3aed" : "1px solid #cbd5e1",
                      background: cardFontId === styleItem.id ? "#ede9fe" : "#fff",
                      color: "#0f172a",
                      fontWeight: 700,
                      fontSize: 11,
                      cursor: "pointer",
                    }}
                  >
                    {lang === "bn" ? styleItem.labelBn : styleItem.labelEn}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={cardTagline}
                onChange={(e) => setCardTagline(e.target.value)}
                placeholder={
                  lang === "bn"
                    ? "কার্ডের নিচের ট্যাগলাইন লিখুন..."
                    : "Enter custom card tagline..."
                }
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  fontSize: 12,
                }}
              />
            </div>

            {renderUniquePvcCard()}

            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 12 }}>
              <button
                type="button"
                disabled={downloadingHd}
                onClick={handleDownloadHdPvcCard}
                style={{
                  padding: "11px 22px",
                  background: canDownloadPvcCard
                    ? "linear-gradient(90deg, #7c3aed, #db2777)"
                    : "#f59e0b",
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                {downloadingHd
                  ? lang === "bn"
                    ? "HD কার্ড তৈরি হচ্ছে..."
                    : "Generating HD Card..."
                  : canDownloadPvcCard
                  ? lang === "bn"
                    ? `ডাইরেক্ট HD ডাউনলোড (PNG)${!isPremiumUnlocked ? ` • ${remainingFreePvc} ফ্রি` : ""}`
                    : `Direct HD Download (PNG)${!isPremiumUnlocked ? ` • ${remainingFreePvc} Free` : ""}`
                  : lang === "bn"
                  ? `ফ্রি সীমা শেষ • প্রিমিয়াম নিন (${PREMIUM_PRICE})`
                  : `Free Limit Reached • Get Premium (${PREMIUM_PRICE})`}
              </button>
              <button
                type="button"
                onClick={handleSaveAll}
                style={{
                  padding: "11px 16px",
                  background: "#0f172a",
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                {lang === "bn" ? "কার্ড সেটিং সেভ করুন" : "Save Card Style"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Native App Bottom Navigation Bar */}
      <div className="linkora-bottom-nav">
        <div className="linkora-bottom-nav-inner">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            style={{
              padding: "8px 6px",
              borderRadius: 10,
              border: "none",
              cursor: "pointer",
              fontSize: 11,
              fontWeight: 800,
              background: activeTab === "profile" ? "#2563eb" : "#1e293b",
              color: "#fff",
            }}
          >
            {lang === "bn" ? "প্রোফাইল" : "Profile"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("qr")}
            style={{
              padding: "8px 6px",
              borderRadius: 10,
              border: "none",
              cursor: "pointer",
              fontSize: 11,
              fontWeight: 800,
              background: activeTab === "qr" ? "#16a34a" : "#1e293b",
              color: "#fff",
            }}
          >
            QR Card
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pvc")}
            style={{
              padding: "8px 6px",
              borderRadius: 10,
              border: "none",
              cursor: "pointer",
              fontSize: 11,
              fontWeight: 800,
              background: activeTab === "pvc" ? "#7c3aed" : "#1e293b",
              color: "#fff",
            }}
          >
            PVC Card
          </button>
          <a
            href={linksPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "8px 6px",
              borderRadius: 10,
              background: "#facc15",
              color: "#090d16",
              textDecoration: "none",
              fontSize: 11,
              fontWeight: 900,
              textAlign: "center",
            }}
          >
            {lang === "bn" ? "লাইভ হাব" : "Live Hub"}
          </a>
        </div>
      </div>
    </div>
  );
}
