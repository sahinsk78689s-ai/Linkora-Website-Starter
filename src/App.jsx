import React, { useEffect, useState } from "react";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";

// অ্যাপের মূল ওনার জিমেইল আইডি (একমাত্র পূর্ণ নিয়ন্ত্রণ আপনার হাতে)
const OWNER_EMAILS = [
  "sahinsk78689s@gmail.com",
];

// আপনার ফাস্ট ওনার আইডি ও অ্যাপের মূল নাম
const OWNER_FIRST_ID = "SD0001";
const BRAND_APP_NAME = "Linkora";

// আপনার স্থায়ী UPI ID ও প্রিমিয়াম তথ্য
const YOUR_UPI_ID = "7866902918@ybl";
const YOUR_UPI_QR_IMAGE = "/upi-qr.png";
const PREMIUM_AMOUNT = 99;
const PREMIUM_PRICE = `₹${PREMIUM_AMOUNT}`;

const PVC_FRAMES = [
  {
    id: "royal-gold",
    nameBn: "রয়্যাল গোল্ড VIP",
    nameEn: "Royal Gold VIP",
    bgGradient: "linear-gradient(135deg, #090d16 0%, #1e1b4b 50%, #4c1d95 100%)",
    borderColor: "#fbbf24",
    accentColor: "#fbbf24",
    ringGradient: "conic-gradient(from 0deg, #fde047, #ef4444, #f472b6, #38bdf8, #fde047)",
    nameGradient: "linear-gradient(90deg, #fde047, #f472b6, #38bdf8)",
    canvasBg1: "#090d16",
    canvasBg2: "#4c1d95",
    canvasAccent: "#fbbf24",
  },
  {
    id: "cyber-neon",
    nameBn: "সাইবার নিয়ন ফ্রেম",
    nameEn: "Cyber Neon Frame",
    bgGradient: "linear-gradient(135deg, #041322 0%, #0f172a 50%, #0369a1 100%)",
    borderColor: "#22d3ee",
    accentColor: "#22d3ee",
    ringGradient: "conic-gradient(from 0deg, #22d3ee, #a855f7, #f472b6, #38bdf8, #22d3ee)",
    nameGradient: "linear-gradient(90deg, #67e8f9, #a78bfa, #f472b6)",
    canvasBg1: "#041322",
    canvasBg2: "#0369a1",
    canvasAccent: "#22d3ee",
  },
  {
    id: "aurora-luxury",
    nameBn: "অরোরা লাক্সারি ফ্রেম",
    nameEn: "Aurora Luxury Frame",
    bgGradient: "linear-gradient(135deg, #1f0728 0%, #581c87 52%, #be185d 100%)",
    borderColor: "#f472b6",
    accentColor: "#f9a8d4",
    ringGradient: "conic-gradient(from 0deg, #f472b6, #fde047, #c084fc, #fb7185, #f472b6)",
    nameGradient: "linear-gradient(90deg, #fbcfe8, #fde047, #93c5fd)",
    canvasBg1: "#1f0728",
    canvasBg2: "#be185d",
    canvasAccent: "#f472b6",
  },
  {
    id: "emerald-vip",
    nameBn: "এমারেল্ড VIP ফ্রেম",
    nameEn: "Emerald VIP Frame",
    bgGradient: "linear-gradient(135deg, #04201b 0%, #064e3b 52%, #0f766e 100%)",
    borderColor: "#34d399",
    accentColor: "#6ee7b7",
    ringGradient: "conic-gradient(from 0deg, #34d399, #fde047, #22d3ee, #10b981, #34d399)",
    nameGradient: "linear-gradient(90deg, #a7f3d0, #fde047, #67e8f9)",
    canvasBg1: "#04201b",
    canvasBg2: "#0f766e",
    canvasAccent: "#34d399",
  },
  {
    id: "crimson-velvet",
    nameBn: "ক্রিমসন ভেলভেট VIP",
    nameEn: "Crimson Velvet VIP",
    bgGradient: "linear-gradient(135deg, #1a0509 0%, #4c0519 52%, #9f1239 100%)",
    borderColor: "#fb7185",
    accentColor: "#fda4af",
    ringGradient: "conic-gradient(from 0deg, #fb7185, #fde047, #ef4444, #f472b6, #fb7185)",
    nameGradient: "linear-gradient(90deg, #fecdd3, #fde047, #f472b6)",
    canvasBg1: "#1a0509",
    canvasBg2: "#9f1239",
    canvasAccent: "#fb7185",
  },
  {
    id: "midnight-diamond",
    nameBn: "মিডনাইট ডায়মন্ড",
    nameEn: "Midnight Diamond",
    bgGradient: "linear-gradient(135deg, #020617 0%, #1e293b 50%, #312e81 100%)",
    borderColor: "#c084fc",
    accentColor: "#e9d5ff",
    ringGradient: "conic-gradient(from 0deg, #c084fc, #38bdf8, #fde047, #818cf8, #c084fc)",
    nameGradient: "linear-gradient(90deg, #e9d5ff, #38bdf8, #fde047)",
    canvasBg1: "#020617",
    canvasBg2: "#312e81",
    canvasAccent: "#c084fc",
  },
];

const CARD_FONT_STYLES = [
  {
    id: "italic-modern",
    labelBn: "স্টাইলিশ ইটালিক",
    labelEn: "Stylish Italic",
    cssFontStyle: "italic",
    cssFontFamily: "sans-serif",
    canvasFont: "italic bold 52px sans-serif",
  },
  {
    id: "bold-clean",
    labelBn: "মডার্ন বোল্ড",
    labelEn: "Modern Bold",
    cssFontStyle: "normal",
    cssFontFamily: "sans-serif",
    canvasFont: "bold 52px sans-serif",
  },
  {
    id: "royal-serif",
    labelBn: "রয়্যাল সেরিফ",
    labelEn: "Royal Serif",
    cssFontStyle: "italic",
    cssFontFamily: "Georgia, serif",
    canvasFont: "italic bold 52px Georgia, serif",
  },
];

const DEFAULT_BANNERS = [
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=70",
  "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=900&q=70",
  "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=900&q=70",
];

const DEFAULT_PLATFORMS = [
  { id: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourusername" },
  { id: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourusername" },
  { id: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { id: "whatsapp", label: "WhatsApp", placeholder: "https://wa.me/91XXXXXXXXXX" },
];

const getPlatformBadge = (platformName, titleText) => {
  const key = `${platformName || ""} ${titleText || ""}`.toLowerCase();
  if (key.includes("instagram")) {
    return { short: "IG", bg: "linear-gradient(135deg, #f59e0b, #ec4899, #8b5cf6)", color: "#fff" };
  }
  if (key.includes("facebook")) {
    return { short: "FB", bg: "#1877f2", color: "#fff" };
  }
  if (key.includes("youtube")) {
    return { short: "YT", bg: "#ef4444", color: "#fff" };
  }
  if (key.includes("whatsapp")) {
    return { short: "WA", bg: "#22c55e", color: "#052e16" };
  }
  return { short: "★", bg: "#fbbf24", color: "#090d16" };
};

// ওনারের জন্য #SD0001 এবং অন্যদের জন্য #SD + নম্বর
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
  const [activeTab, setActiveTab] = useState("profile");
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [paymentQrSrc, setPaymentQrSrc] = useState("");
  const [utrRef, setUtrRef] = useState("");
  const [lang, setLang] = useState("bn");
  const [statusMsg, setStatusMsg] = useState("");

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [hasPremiumAccess, setHasPremiumAccess] = useState(false);
  const [assignedRole, setAssignedRole] = useState("member");
  const [ownerLabel, setOwnerLabel] = useState("APP OWNER");
  const [superAdminLabel, setSuperAdminLabel] = useState("SUPER ADMIN");
  const [adminLabel, setAdminLabel] = useState("ADMIN");
  const [managerLabel, setManagerLabel] = useState("MANAGER");
  const [roleTargetEmail, setRoleTargetEmail] = useState("");
  const [roleTargetType, setRoleTargetType] = useState("super_admin");
  const [staffRoles, setStaffRoles] = useState({});

  const [selectedFrameId, setSelectedFrameId] = useState("royal-gold");
  const [cardFontId, setCardFontId] = useState("italic-modern");
  const [cardTagline, setCardTagline] = useState("Super Admin • App Owner • Admin • Manager");
  const [links, setLinks] = useState([]);
  const [banners, setBanners] = useState(DEFAULT_BANNERS);
  const [newBannerUrl, setNewBannerUrl] = useState("");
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

  // একমাত্র App Owner সবকিছু করতে ও পরিবর্তন করতে পারবেন
  const canFullControl = isAppOwner;
  const isPremiumUnlocked =
    isAppOwner || isDelegatedSuperAdmin || isDelegatedAdmin || isDelegatedManager || hasPremiumAccess;

  const memberIdNumber = getUserIdBadge(user?.email, user?.uid);
  const vipLevelLabel = isAppOwner
    ? "VIP LVL MAX • SUPER OWNER"
    : isDelegatedSuperAdmin
    ? "VIP LVL 10 • SUPER ADMIN"
    : isDelegatedAdmin
    ? "VIP LVL 9 • ADMIN"
    : isDelegatedManager
    ? "VIP LVL 7 • MANAGER"
    : isPremiumUnlocked
    ? "VIP LVL 5 • PREMIUM"
    : "VIP LVL 1 • FREE";

  const planTier = isAppOwner
    ? `${superAdminLabel} • ${ownerLabel} • ${adminLabel} • ${managerLabel} (FREE)`
    : isDelegatedSuperAdmin
    ? `${superAdminLabel} ACCESS`
    : isDelegatedAdmin
    ? `${adminLabel} ACCESS`
    : isDelegatedManager
    ? `${managerLabel} ACCESS`
    : isPremiumUnlocked
    ? "PREMIUM VIP"
    : "FREE";

  const activeFrame =
    PVC_FRAMES.find((f) => f.id === selectedFrameId) || PVC_FRAMES[0];
  const activeFont =
    CARD_FONT_STYLES.find((f) => f.id === cardFontId) || CARD_FONT_STYLES[0];

  const linksPageUrl = user
    ? `${window.location.origin}/?view=links&u=${encodeURIComponent(user.uid)}`
    : window.location.origin;

  const upiIntentUrl = `upi://pay?pa=${encodeURIComponent(YOUR_UPI_ID)}&pn=${encodeURIComponent(
    BRAND_APP_NAME
  )}&am=${PREMIUM_AMOUNT}&cu=INR`;

  useEffect(() => {
    document.title = `${BRAND_APP_NAME} — Smart Profile, Links & VIP PVC Card`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        "Linkora — Create your smart digital profile, share all social links in one place, generate QR codes, and design VIP PVC cards."
      );
    }
  }, []);

  useEffect(() => {
    const generatedUpiQr = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=14&data=${encodeURIComponent(
      upiIntentUrl
    )}`;
    setPaymentQrSrc(generatedUpiQr);
  }, [upiIntentUrl]);

  useEffect(() => {
    const activeList = viewMode
      ? Array.isArray(publicProfile?.banners) && publicProfile.banners.length > 0
        ? publicProfile.banners
        : DEFAULT_BANNERS
      : banners.length > 0
      ? banners
      : DEFAULT_BANNERS;

    if (activeList.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % activeList.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [viewMode, publicProfile, banners]);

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
        if (data.visibility) setVisibility(data.visibility);
        if (data.pvcFrameId) setSelectedFrameId(data.pvcFrameId);
        if (data.cardFontId) setCardFontId(data.cardFontId);
        if (typeof data.cardTagline === "string" && data.cardTagline.trim()) {
          setCardTagline(data.cardTagline);
        }
        if (data.roleLabels) {
          if (data.roleLabels.owner) setOwnerLabel(data.roleLabels.owner);
          if (data.roleLabels.superAdmin) setSuperAdminLabel(data.roleLabels.superAdmin);
          if (data.roleLabels.admin) setAdminLabel(data.roleLabels.admin);
          if (data.roleLabels.manager) setManagerLabel(data.roleLabels.manager);
        }
        if (data.staffRoles && typeof data.staffRoles === "object") {
          setStaffRoles(data.staffRoles);
        }
        if (data.assignedRole) setAssignedRole(data.assignedRole);
        setHasPremiumAccess(Boolean(data.isPremium || data.plan === "premium"));
        if (Array.isArray(data.links)) setLinks(data.links);
        if (Array.isArray(data.banners) && data.banners.length > 0) setBanners(data.banners);
      } else {
        setDisplayName(currentUser.displayName || "");
        setPhotoURL(currentUser.photoURL || "");
        setHasPremiumAccess(false);
      }
    } catch (err) {
      console.error("Load error:", err);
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
        ? `${cleanEmail}-কে ${roleTargetType.replace("_", " ").toUpperCase()} রোল দেওয়া হয়েছে! সেভ করতে Save বাটনে চাপ দিন।`
        : `Assigned ${roleTargetType.replace("_", " ").toUpperCase()} role to ${cleanEmail}! Click Save below to persist.`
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

  const handleAddBannerFile = (e) => {
    if (!canFullControl) return;
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 600, 0.7, (dataUrl) => {
      setBanners((prev) => [...prev, dataUrl]);
      setStatusMsg(
        lang === "bn"
          ? "স্লাইডার ব্যানারে নতুন ছবি যুক্ত হয়েছে! সেভ করতে Save বাটনে চাপ দিন।"
          : "New banner slide added! Click Save to persist."
      );
    });
  };

  const handleAddBannerUrl = (e) => {
    e.preventDefault();
    if (!canFullControl) return;
    const clean = newBannerUrl.trim();
    if (!clean) return;
    setBanners((prev) => [...prev, clean]);
    setNewBannerUrl("");
    setStatusMsg(
      lang === "bn"
        ? "ব্যানার ছবি যুক্ত হয়েছে! সেভ করতে Save বাটনে চাপ দিন।"
        : "Banner photo added! Click Save to persist."
    );
  };

  const handleRemoveBanner = (idx) => {
    if (!canFullControl) return;
    setBanners((prev) => prev.filter((_, i) => i !== idx));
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

  const handleDownloadQr = async () => {
    try {
      setStatusMsg(lang === "bn" ? "QR কোড ডাউনলোড হচ্ছে..." : "Downloading QR code...");
      const response = await fetch(qrDataUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `linkora-qr-${memberIdNumber}.png`;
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

  const handleDownloadHdPvcCard = async () => {
    if (!isPremiumUnlocked) return;
    setDownloadingHd(true);
    try {
      const width = 1200;
      const height = 750;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      drawRoundedRectPath(ctx, 24, 24, width - 48, height - 48, 44);
      const grad = ctx.createLinearGradient(24, 24, width - 24, height - 24);
      grad.addColorStop(0, activeFrame.canvasBg1);
      grad.addColorStop(1, activeFrame.canvasBg2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = activeFrame.canvasAccent;
      ctx.beginPath();
      ctx.arc(width - 180, 120, 180, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.lineWidth = 8;
      ctx.strokeStyle = activeFrame.canvasAccent;
      ctx.stroke();

      ctx.fillStyle = activeFrame.canvasAccent;
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(`LINKORA VIP PVC • ID #${memberIdNumber}`, 74, 96);

      drawRoundedRectPath(ctx, width - 334, 62, 260, 48, 24);
      ctx.fillStyle = activeFrame.canvasAccent;
      ctx.fill();
      ctx.fillStyle = "#090d16";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(isAppOwner ? `${superAdminLabel} • VIP` : activeFrame.nameEn.toUpperCase(), width - 310, 93);

      const nameGrad = ctx.createLinearGradient(74, 145, 780, 195);
      nameGrad.addColorStop(0, "#fde047");
      nameGrad.addColorStop(0.5, "#f472b6");
      nameGrad.addColorStop(1, "#38bdf8");
      ctx.fillStyle = nameGrad;
      ctx.font = activeFont.canvasFont;
      ctx.fillText(`✦ ${displayName || "User"} ✦`, 74, 180);

      const dpImg = await loadImageElement(photoURL);
      const dpX = 158;
      const dpY = 365;
      const dpR = 84;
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
      ctx.lineWidth = 6;
      ctx.strokeStyle = activeFrame.canvasAccent;
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText(`${links.length} Active Links • ${vipLevelLabel}`, 275, 335);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "24px sans-serif";
      ctx.fillText(`ID NO: #${memberIdNumber}`, 275, 380);

      ctx.fillStyle = activeFrame.canvasAccent;
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("Scan QR for Linkora Profile", 275, 425);

      const qrImg = await loadImageElement(qrDataUrl);
      drawRoundedRectPath(ctx, width - 334, 250, 260, 260, 24);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      if (qrImg) {
        ctx.drawImage(qrImg, width - 314, 270, 220, 220);
      }

      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(74, 610);
      ctx.lineTo(width - 74, 610);
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "23px sans-serif";
      ctx.fillText((cardTagline || `${superAdminLabel} • ${ownerLabel} • ${adminLabel} • ${managerLabel}`).slice(0, 46), 74, 662);

      ctx.fillStyle = activeFrame.canvasAccent;
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(BRAND_APP_NAME.toUpperCase(), width - 225, 664);

      const hdDataUrl = canvas.toDataURL("image/png", 1.0);
      const a = document.createElement("a");
      a.href = hdDataUrl;
      a.download = `linkora-hd-pvc-${memberIdNumber}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      setStatusMsg(
        lang === "bn"
          ? "HD PVC কার্ড PNG ডাউনলোড সম্পন্ন হয়েছে!"
          : "HD PVC Card PNG downloaded successfully!"
      );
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
      : delegatedRole || assignedRole;

    const payload = {
      uid: user.uid,
      email: user.email || "",
      memberId: memberIdNumber,
      vipLevel: vipLevelLabel,
      assignedRole: currentRoleKey,
      roleLabels: {
        owner: ownerLabel.trim() || "APP OWNER",
        superAdmin: superAdminLabel.trim() || "SUPER ADMIN",
        admin: adminLabel.trim() || "ADMIN",
        manager: managerLabel.trim() || "MANAGER",
      },
      staffRoles,
      displayName: displayName.trim(),
      bio: bio.trim(),
      photoURL: photoURL.trim(),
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
        `${superAdminLabel} • ${ownerLabel} • ${adminLabel} • ${managerLabel}`,
      plan: isAppOwner ? "owner_pro_free" : isPremiumUnlocked ? "premium" : "free",
      banners: banners.length > 0 ? banners : DEFAULT_BANNERS,
      links,
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, "users", user.uid), payload, { merge: true });
      await setDoc(doc(db, "publicProfiles", user.uid), payload, { merge: true });
      setStatusMsg(
        lang === "bn"
          ? "প্রোফাইল, আইডি, রোল ও লিংক সেভ হয়েছে!"
          : "Profile, ID, roles & links saved!"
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
            upiId: YOUR_UPI_ID,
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

  const renderAuthorityBadges = (ownerFlag, vipText, idText, labelsObj, roleKey) => {
    const lblOwner = labelsObj?.owner || ownerLabel || "APP OWNER";
    const lblSuper = labelsObj?.superAdmin || superAdminLabel || "SUPER ADMIN";
    const lblAdmin = labelsObj?.admin || adminLabel || "ADMIN";
    const lblManager = labelsObj?.manager || managerLabel || "MANAGER";

    return (
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 6 }}>
        <span
          style={{
            fontSize: 10,
            fontWeight: 900,
            padding: "4px 9px",
            borderRadius: 999,
            background: "linear-gradient(90deg, #fde047, #f472b6, #38bdf8)",
            color: "#090d16",
            boxShadow: "0 0 12px rgba(251, 191, 36, 0.55)",
          }}
        >
          ID #{idText}
        </span>
        <span
          style={{
            fontSize: 10,
            fontWeight: 800,
            padding: "4px 9px",
            borderRadius: 999,
            background: "#ede9fe",
            color: "#5b21b6",
          }}
        >
          {vipText}
        </span>
        {ownerFlag && (
          <>
            <span
              style={{
                fontSize: 10,
                fontWeight: 900,
                padding: "4px 9px",
                borderRadius: 999,
                background: "linear-gradient(90deg, #f59e0b, #ef4444)",
                color: "#fff",
                boxShadow: "0 0 10px rgba(239, 68, 68, 0.45)",
              }}
            >
              {lblSuper}
            </span>
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                padding: "4px 9px",
                borderRadius: 999,
                background: "#fef3c7",
                color: "#92400e",
              }}
            >
              {lblOwner}
            </span>
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                padding: "4px 9px",
                borderRadius: 999,
                background: "#dcfce7",
                color: "#166534",
              }}
            >
              {lblAdmin}
            </span>
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                padding: "4px 9px",
                borderRadius: 999,
                background: "#dbeafe",
                color: "#1e40af",
              }}
            >
              {lblManager}
            </span>
          </>
        )}
        {!ownerFlag && roleKey === "super_admin" && (
          <span
            style={{
              fontSize: 10,
              fontWeight: 900,
              padding: "4px 9px",
              borderRadius: 999,
              background: "linear-gradient(90deg, #f59e0b, #ef4444)",
              color: "#fff",
            }}
          >
            {lblSuper}
          </span>
        )}
        {!ownerFlag && roleKey === "admin" && (
          <span
            style={{
              fontSize: 10,
              fontWeight: 800,
              padding: "4px 9px",
              borderRadius: 999,
              background: "#dcfce7",
              color: "#166534",
            }}
          >
            {lblAdmin}
          </span>
        )}
        {!ownerFlag && roleKey === "manager" && (
          <span
            style={{
              fontSize: 10,
              fontWeight: 800,
              padding: "4px 9px",
              borderRadius: 999,
              background: "#dbeafe",
              color: "#1e40af",
            }}
          >
            {lblManager}
          </span>
        )}
      </div>
    );
  };

  // Shining Crown/Winged Avatar Frame Component
  const renderShiningAvatarFrame = (imgSrc, altText, frameObj, size = 122) => {
    if (!imgSrc) return null;
    return (
      <div
        className="linkora-shining-frame"
        style={{
          width: size + 26,
          height: size + 26,
          margin: "-56px auto 12px",
          position: "relative",
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Top Crown Crest */}
        <div
          style={{
            position: "absolute",
            top: -12,
            left: "50%",
            transform: "translateX(-50%)",
            background: "linear-gradient(90deg, #fde047, #f59e0b, #ef4444)",
            color: "#090d16",
            fontSize: 11,
            fontWeight: 900,
            padding: "2px 10px",
            borderRadius: 999,
            border: "2px solid #fffbeb",
            boxShadow: "0 0 14px rgba(251, 191, 36, 0.9)",
            zIndex: 4,
            whiteSpace: "nowrap",
          }}
        >
          ♛ VIP FRAME
        </div>

        {/* Left & Right Glowing Wing Accents */}
        <span
          style={{
            position: "absolute",
            left: -8,
            top: "50%",
            transform: "translateY(-50%) rotate(-18deg)",
            fontSize: 18,
            color: frameObj.borderColor,
            filter: `drop-shadow(0 0 8px ${frameObj.borderColor})`,
            zIndex: 3,
          }}
        >
          ✦
        </span>
        <span
          style={{
            position: "absolute",
            right: -8,
            top: "50%",
            transform: "translateY(-50%) rotate(18deg)",
            fontSize: 18,
            color: frameObj.borderColor,
            filter: `drop-shadow(0 0 8px ${frameObj.borderColor})`,
            zIndex: 3,
          }}
        >
          ✦
        </span>

        {/* Rotating Shining Ring */}
        <div
          className="linkora-spin-ring"
          style={{
            position: "absolute",
            inset: 4,
            borderRadius: "50%",
            background: frameObj.ringGradient,
            boxShadow: `0 0 24px ${frameObj.borderColor}, 0 0 42px rgba(244, 114, 182, 0.45)`,
          }}
        />

        {/* Photo Inside */}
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
      </div>
    );
  };

  const renderBannerSlider = (items) => {
    const list = Array.isArray(items) && items.length > 0 ? items : DEFAULT_BANNERS;
    const safeIndex = slideIndex % list.length;

    return (
      <div
        style={{
          position: "relative",
          borderRadius: 14,
          overflow: "hidden",
          marginBottom: 18,
          border: "1px solid #e2e8f0",
          background: "#0f172a",
        }}
      >
        <img
          src={list[safeIndex]}
          alt={`Banner ${safeIndex + 1}`}
          style={{
            width: "100%",
            height: 155,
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
              background: "rgba(15, 23, 42, 0.45)",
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

  const renderUniquePvcCard = () => (
    <div
      className="linkora-shining-card"
      style={{
        maxWidth: 460,
        margin: "16px auto",
        borderRadius: 20,
        padding: 20,
        color: "#f8fafc",
        background: activeFrame.bgGradient,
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
        }}
      >
        <div>
          <div
            style={{
              fontSize: 10,
              letterSpacing: 1.5,
              color: activeFrame.accentColor,
              fontWeight: 800,
            }}
          >
            LINKORA VIP PVC • ID #{memberIdNumber}
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 900,
              fontStyle: activeFont.cssFontStyle,
              fontFamily: activeFont.cssFontFamily,
              marginTop: 4,
              background: activeFrame.nameGradient,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              textShadow: "0 2px 10px rgba(0,0,0,0.25)",
            }}
          >
            ✦ {displayName || "User"} ✦
          </div>
        </div>
        <span
          style={{
            fontSize: 10,
            fontWeight: 800,
            padding: "5px 10px",
            borderRadius: 999,
            background: activeFrame.accentColor,
            color: "#090d16",
            flexShrink: 0,
          }}
        >
          {isAppOwner ? `${superAdminLabel} • VIP` : lang === "bn" ? activeFrame.nameBn : activeFrame.nameEn}
        </span>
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
                fontSize: 11,
              }}
            >
              DP
            </div>
          )}
          <div>
            <div style={{ fontSize: 12, color: "#f1f5f9", fontWeight: 600 }}>
              {links.length} {lang === "bn" ? "টি লিংক যুক্ত" : "Active Links"} • {vipLevelLabel}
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
          borderTop: "1px dashed rgba(255,255,255,0.25)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 11,
          color: "#e2e8f0",
          gap: 8,
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {cardTagline || `${superAdminLabel} • ${ownerLabel} • ${adminLabel} • ${managerLabel}`}
        </span>
        <span style={{ color: activeFrame.accentColor, fontWeight: 800, flexShrink: 0 }}>
          {BRAND_APP_NAME.toUpperCase()}
        </span>
      </div>
    </div>
  );

  // Public Profile Hub (?view=links&u=...)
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
    const pubFrame =
      PVC_FRAMES.find((f) => f.id === publicProfile.pvcFrameId) || PVC_FRAMES[0];
    const pubFont =
      CARD_FONT_STYLES.find((f) => f.id === publicProfile.cardFontId) || CARD_FONT_STYLES[0];
    const pubId = publicProfile.memberId || getUserIdBadge(publicProfile.email, targetUid);
    const pubOwner = Boolean(publicProfile.isOwner || pubId === OWNER_FIRST_ID);
    const pubVip = publicProfile.vipLevel || (pubOwner ? "VIP LVL MAX • SUPER OWNER" : "VIP LVL 3");

    return (
      <div
        style={{
          maxWidth: 480,
          margin: "20px auto",
          padding: 18,
          fontFamily: "sans-serif",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "#090d16",
            color: "#f8fafc",
            padding: "10px 14px",
            borderRadius: 12,
            marginBottom: 14,
            border: `1.5px solid ${pubFrame.borderColor}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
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
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.6 }}>
              {BRAND_APP_NAME}
            </span>
          </div>
          <span
            style={{
              fontSize: 10,
              fontWeight: 800,
              padding: "3px 8px",
              borderRadius: 999,
              background: "rgba(34, 197, 94, 0.2)",
              color: "#86efac",
            }}
          >
            ● LIVE HUB
          </span>
        </div>

        {renderBannerSlider(publicProfile.banners)}

        <div
          className="linkora-shining-card"
          style={{
            background: pubFrame.bgGradient,
            border: `2.5px solid ${pubFrame.borderColor}`,
            borderRadius: 18,
            padding: "0 16px 18px",
            color: "#f8fafc",
            marginBottom: 18,
          }}
        >
          {renderShiningAvatarFrame(
            publicProfile.photoURL,
            publicProfile.displayName,
            pubFrame,
            116
          )}

          <h2
            style={{
              margin: "0 0 6px",
              fontSize: 25,
              fontWeight: 900,
              fontStyle: pubFont.cssFontStyle,
              fontFamily: pubFont.cssFontFamily,
              background: pubFrame.nameGradient,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            ✦ {publicProfile.displayName || "User"} ✦
          </h2>

          <div style={{ display: "flex", justifyContent: "center" }}>
            {renderAuthorityBadges(
              pubOwner,
              pubVip,
              pubId,
              publicProfile.roleLabels,
              publicProfile.assignedRole
            )}
          </div>

          {publicProfile.bio && (
            <p style={{ margin: "12px 0 0", color: "#e2e8f0", fontSize: 13 }}>
              {publicProfile.bio}
            </p>
          )}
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
                    borderRadius: 12,
                    background: "linear-gradient(90deg, #0f172a, #1e293b)",
                    color: "#fff",
                    textDecoration: "none",
                    fontWeight: 600,
                    border: "1px solid rgba(255,255,255,0.08)",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.14)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: badge.bg,
                        color: badge.color,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 11,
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

  if (!user) {
    return (
      <div style={{ maxWidth: 480, margin: "60px auto", padding: 24, fontFamily: "sans-serif" }}>
        {renderBannerSlider(DEFAULT_BANNERS)}
        <h2>{BRAND_APP_NAME}</h2>
        <p>One profile. All your connections • Fast ID #{OWNER_FIRST_ID}.</p>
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
    <div style={{ maxWidth: 820, margin: "0 auto", padding: 16, fontFamily: "sans-serif" }}>
      <style>{`
        @keyframes linkoraSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes linkoraShinePulse {
          0%, 100% {
            box-shadow: 0 12px 28px rgba(15, 23, 42, 0.28), 0 0 18px rgba(251, 191, 36, 0.35);
          }
          50% {
            box-shadow: 0 14px 34px rgba(15, 23, 42, 0.36), 0 0 32px rgba(244, 114, 182, 0.65);
          }
        }
        .linkora-spin-ring {
          animation: linkoraSpin 6s linear infinite;
        }
        .linkora-shining-card {
          animation: linkoraShinePulse 2.8s ease-in-out infinite;
        }
      `}</style>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background: "linear-gradient(135deg, #2563eb, #9333ea)",
              color: "#fff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              fontSize: 14,
            }}
          >
            L
          </span>
          <strong style={{ fontSize: 20 }}>{BRAND_APP_NAME}</strong>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: "3px 8px",
              borderRadius: 999,
              background: isPremiumUnlocked ? "#dcfce7" : "#f1f5f9",
              color: isPremiumUnlocked ? "#166534" : "#475569",
            }}
          >
            {planTier}
          </span>
        </div>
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

      {renderBannerSlider(banners)}

      {/* Live App Framed Profile Hub Card */}
      <div
        className="linkora-shining-card"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 14,
          marginBottom: 18,
          background: activeFrame.bgGradient,
          color: "#f8fafc",
          border: `2.5px solid ${activeFrame.borderColor}`,
          borderRadius: 16,
          padding: 16,
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {photoURL && (
            <div
              style={{
                width: 88,
                height: 88,
                position: "relative",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                className="linkora-spin-ring"
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  background: activeFrame.ringGradient,
                  boxShadow: `0 0 18px ${activeFrame.borderColor}`,
                }}
              />
              <img
                src={photoURL}
                alt="Avatar"
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2.5px solid #090d16",
                  position: "relative",
                  zIndex: 2,
                  display: "block",
                }}
              />
            </div>
          )}
          <div>
            <div style={{ fontSize: 10, fontWeight: 800, color: activeFrame.accentColor, letterSpacing: 1 }}>
              {isAppOwner
                ? `${superAdminLabel} • ${ownerLabel} • ${adminLabel} • ${managerLabel} HUB`
                : `${BRAND_APP_NAME.toUpperCase()} LIVE PROFILE`}
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 900,
                fontStyle: activeFont.cssFontStyle,
                fontFamily: activeFont.cssFontFamily,
                background: activeFrame.nameGradient,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              ✦ {displayName || "User"} ✦
            </div>
            {renderAuthorityBadges(
              isAppOwner,
              vipLevelLabel,
              memberIdNumber,
              {
                owner: ownerLabel,
                superAdmin: superAdminLabel,
                admin: adminLabel,
                manager: managerLabel,
              },
              delegatedRole || assignedRole
            )}
            <div style={{ fontSize: 11, color: "#cbd5e1", marginTop: 6 }}>
              {links.length} {lang === "bn" ? "টি লিংক যুক্ত" : "links active"} • {visibility.toUpperCase()} • {user.email}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              background: activeTab === "profile" ? "#2563eb" : "#e2e8f0",
              color: activeTab === "profile" ? "#fff" : "#0f172a",
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            {lang === "bn" ? "প্রোফাইল ও লিংক" : "Profile & Links"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("qr")}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              background: activeTab === "qr" ? "#2563eb" : "#e2e8f0",
              color: activeTab === "qr" ? "#fff" : "#0f172a",
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            QR Code
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pvc")}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              background: activeTab === "pvc" ? "#7c3aed" : "#ede9fe",
              color: activeTab === "pvc" ? "#fff" : "#5b21b6",
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {lang === "bn" ? "PVC কার্ড" : "PVC Card"}
          </button>
          <button
            type="button"
            onClick={() => setShowPremiumModal(true)}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              background: "#fef3c7",
              color: "#92400e",
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {isAppOwner ? "Premium (Free)" : "Premium"}
          </button>
          <a
            href={linksPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              background: "#ffffff",
              color: "#090d16",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {lang === "bn" ? "লাইভ প্রোফাইল দেখুন" : "View Live Hub"}
          </a>
        </div>
      </div>

      {showPremiumModal && (
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #f59e0b",
            borderRadius: 12,
            padding: 16,
            marginBottom: 18,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, color: "#92400e" }}>
              {isAppOwner
                ? `${superAdminLabel} • ${ownerLabel} • ${adminLabel} • ${managerLabel} Status`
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

          {isAppOwner ? (
            <p style={{ margin: "10px 0 0", color: "#166534", fontWeight: 600 }}>
              {lang === "bn"
                ? `আপনি এই অ্যাপের ওনার (ID #${OWNER_FIRST_ID})—সব প্রিমিয়াম ফিচার, রোল কন্ট্রোল, VIP ফ্রেম ও HD PVC কার্ড ডাউনলোড একদম ফ্রি ও আনলকড আছে।`
                : `You are the App Owner (ID #${OWNER_FIRST_ID})—all Premium features, role controls, VIP frames & HD PVC Card downloads are unlocked for free.`}
            </p>
          ) : (
            <div style={{ marginTop: 12 }}>
              <p style={{ margin: "0 0 10px", fontSize: 14 }}>
                {lang === "bn"
                  ? `UPI ID: ${YOUR_UPI_ID} — নিচের QR স্ক্যান করে বা UPI অ্যাপ দিয়ে ${PREMIUM_PRICE} পেমেন্ট করুন:`
                  : `Pay ${PREMIUM_PRICE} via UPI ID (${YOUR_UPI_ID}) or scan the QR below:`}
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
                  alt="UPI Payment QR"
                  onError={() => {
                    if (paymentQrSrc !== YOUR_UPI_QR_IMAGE) {
                      setPaymentQrSrc(YOUR_UPI_QR_IMAGE);
                    }
                  }}
                  style={{ width: 200, height: 200, objectFit: "contain", display: "block", margin: "0 auto" }}
                />
                <div style={{ fontSize: 11, color: "#475569", marginTop: 6, fontWeight: 600 }}>
                  {YOUR_UPI_ID} • {PREMIUM_PRICE}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 12 }}>
                <a
                  href={upiIntentUrl}
                  style={{
                    padding: "8px 14px",
                    background: "#16a34a",
                    color: "#fff",
                    borderRadius: 8,
                    textDecoration: "none",
                    fontWeight: 600,
                    fontSize: 13,
                  }}
                >
                  Open UPI App
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(YOUR_UPI_ID);
                    setStatusMsg(lang === "bn" ? "UPI ID কপি হয়েছে!" : "UPI ID copied!");
                  }}
                  style={{
                    padding: "8px 14px",
                    background: "#e2e8f0",
                    color: "#0f172a",
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: 13,
                  }}
                >
                  Copy UPI ID
                </button>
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

      {activeTab === "profile" && (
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
            <h3 style={{ marginTop: 0 }}>{lang === "bn" ? "আপনার প্রোফাইল ও DP" : "Your profile & DP"}</h3>

            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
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
              {lang === "bn" ? "অথবা ছবির লিংক (Photo URL)" : "Or paste Photo URL"}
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

          {/* Exclusive Full Owner Control: Super Admin, Admin & Manager */}
          {canFullControl && (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <h3 style={{ marginTop: 0 }}>
                {lang === "bn"
                  ? "সুপার অ্যাডমিন, অ্যাডমিন ও ম্যানেজার কন্ট্রোল (শুধু ওনারের জন্য)"
                  : "Super Admin, Admin & Manager Control (Owner Only)"}
              </h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                    Super Admin Label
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
                    Owner Label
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
                    Admin Label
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
                    Manager Label
                  </label>
                  <input
                    type="text"
                    value={managerLabel}
                    onChange={(e) => setManagerLabel(e.target.value)}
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
                      ? "যাকে রোল দেবেন তার Gmail..."
                      : "User Gmail to grant role..."
                  }
                  style={{ flex: 1, minWidth: 200, padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
                <select
                  value={roleTargetType}
                  onChange={(e) => setRoleTargetType(e.target.value)}
                  style={{ padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }}
                >
                  <option value="super_admin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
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
                        <strong>{mailKey}</strong> → <b>{String(roleVal).replace("_", " ").toUpperCase()}</b>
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

          {canFullControl && (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <h3 style={{ marginTop: 0 }}>
                {lang === "bn"
                  ? "স্লাইডার ব্যানার ফটো (শুধু ওনারের জন্য)"
                  : "Sliding Banner Photos (Owner Only)"}
              </h3>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                <label
                  style={{
                    padding: "8px 12px",
                    background: "#0f172a",
                    color: "#fff",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {lang === "bn" ? "+ গ্যালারি থেকে ব্যানার ছবি" : "+ Upload Banner Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAddBannerFile}
                    style={{ display: "none" }}
                  />
                </label>
              </div>

              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <input
                  type="text"
                  value={newBannerUrl}
                  onChange={(e) => setNewBannerUrl(e.target.value)}
                  placeholder={lang === "bn" ? "অথবা ব্যানার ছবির লিংক দিন..." : "Or paste banner image URL..."}
                  style={{ flex: 1, padding: 9, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
                <button
                  type="button"
                  onClick={handleAddBannerUrl}
                  style={{
                    padding: "9px 14px",
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  {lang === "bn" ? "যোগ করুন" : "Add"}
                </button>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {banners.map((bUrl, idx) => (
                  <div
                    key={idx}
                    style={{
                      position: "relative",
                      width: 92,
                      height: 54,
                      borderRadius: 8,
                      overflow: "hidden",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <img src={bUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    {banners.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveBanner(idx)}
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
                        borderRadius: 8,
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
                        <span
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 7,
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

      {activeTab === "qr" && (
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

      {activeTab === "pvc" && (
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
            {lang === "bn" ? "ইউনিক প্রিমিয়াম PVC কার্ড ও VIP ফ্রেম" : "Unique Premium PVC Card & VIP Frames"}
          </h3>

          {isPremiumUnlocked ? (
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
                {PVC_FRAMES.map((frame) => {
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
                }}
              >
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
                  {CARD_FONT_STYLES.map((font) => (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => setCardFontId(font.id)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: 8,
                        border: cardFontId === font.id ? "2px solid #7c3aed" : "1px solid #cbd5e1",
                        background: cardFontId === font.id ? "#ede9fe" : "#fff",
                        color: "#0f172a",
                        fontWeight: 700,
                        fontSize: 11,
                        cursor: "pointer",
                      }}
                    >
                      {lang === "bn" ? font.labelBn : font.labelEn}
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
                    background: "linear-gradient(90deg, #7c3aed, #db2777)",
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
                    : lang === "bn"
                    ? "ডাইরেক্ট HD ডাউনলোড (PNG)"
                    : "Direct HD Download (PNG)"}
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
          ) : (
            <div style={{ padding: 14 }}>
              <p style={{ color: "#475569", marginBottom: 14 }}>
                {lang === "bn"
                  ? "VIP ফ্রেম ও ইউনিক HD PVC কার্ড ডাউনলোড ফিচারটি শুধু প্রিমিয়াম মেম্বারদের জন্য। নিচে চাপ দিয়ে প্রিমিয়াম আনলক করুন।"
                  : "VIP frames and Direct HD PVC Card download are exclusively for Premium members. Unlock Premium below."}
              </p>
              <button
                type="button"
                onClick={() => setShowPremiumModal(true)}
                style={{
                  padding: "10px 18px",
                  background: "#f59e0b",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                {lang === "bn" ? `প্রিমিয়াম নিন (${PREMIUM_PRICE})` : `Get Premium (${PREMIUM_PRICE})`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
