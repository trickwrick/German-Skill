"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { shortLabelCountries } from "../../data/shortLabelCountries";
import { buildThankYouUrl } from "../../lib/thankYouConfig";

const STORAGE_KEY = "fluentauf_christmas_popup_seen";
const SHOW_CHRISTMAS_POPUP = true;

export default function ChristmasDiscountPopup() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("+91");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!SHOW_CHRISTMAS_POPUP || !mounted || pathname.startsWith("/admin")) {
      return;
    }

    const seen = window.sessionStorage.getItem(STORAGE_KEY);
    if (seen) {
      return;
    }

    const timer = window.setTimeout(() => {
      setOpen(true);
      document.body.style.overflow = "hidden";
    }, 300);

    return () => window.clearTimeout(timer);
  }, [mounted, pathname]);

  // Snowfall Canvas Animation
  useEffect(() => {
    if (!open) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    interface Snowflake {
      x: number;
      y: number;
      r: number;
      speedY: number;
      speedX: number;
      opacity: number;
    }

    const flakes: Snowflake[] = Array.from({ length: 75 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 3.5,
      speedY: 0.8 + Math.random() * 1.8,
      speedX: (Math.random() - 0.5) * 0.8,
      opacity: 0.35 + Math.random() * 0.65,
    }));

    function render() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += f.speedX;

        if (f.y > height) {
          f.y = -5;
          f.x = Math.random() * width;
        }
        if (f.x > width) f.x = 0;
        if (f.x < 0) f.x = width;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    }

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [open]);

  function markSeen() {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
  }

  function closePopup() {
    markSeen();
    setOpen(false);
    document.body.style.overflow = "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      message: "Christmas 20% OFF Special Offer",
      phone: phone.trim(),
    };

    try {
      const response = await fetch("/api/discount-popup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Could not submit your request.");
      }

      setSuccess(true);
      markSeen();
      document.body.style.overflow = "";
      setOpen(false);
      router.push(buildThankYouUrl());
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit your request.");
    } finally {
      setLoading(false);
    }
  }

  if (!SHOW_CHRISTMAS_POPUP || !mounted || !open) {
    return null;
  }

  return createPortal(
    <div className="xmas-popup-wrap" role="dialog" aria-modal="true" aria-label="Christmas 20% OFF Offer">
      <button type="button" className="xmas-popup-backdrop" onClick={closePopup} aria-label="Close popup" />

      {/* Live Snowfall Canvas */}
      <canvas ref={canvasRef} className="xmas-snow-canvas" aria-hidden="true" />

      {/* Floating Christmas Elements */}
      <div className="xmas-decor-layer" aria-hidden="true">
        <span className="xmas-float xmas-santa">🎅</span>
        <span className="xmas-float xmas-tree">🎄</span>
        <span className="xmas-float xmas-gift">🎁</span>
        <span className="xmas-float xmas-bell">🔔</span>
        <span className="xmas-float xmas-star">✨</span>
      </div>

      <div className="xmas-popup-card">
        <button type="button" className="xmas-close-btn" onClick={closePopup} aria-label="Close">
          ✕
        </button>

        {/* Festive Header */}
        <div className="xmas-popup-head">
          <div className="xmas-badge">
            <span>🎅</span>
            <span>CHRISTMAS SPECIAL</span>
            <span>🎄</span>
          </div>

          <h2 className="xmas-title">
            Merry Christmas! <span className="xmas-off-highlight">20% OFF</span>
          </h2>
          <p className="xmas-subtitle">
            Gift yourself German fluency this holiday season — flat 20% off on all batches!
          </p>
        </div>

        {success ? (
          <div className="xmas-success">
            <strong>🎄 Merry Christmas! 🎅</strong>
            <p>Your 20% OFF request has been received. Our team will contact you shortly!</p>
          </div>
        ) : (
          <form className="xmas-form" onSubmit={handleSubmit}>
            {error ? <p className="xmas-error">{error}</p> : null}

            {/* Full Name */}
            <div className="xmas-field-group">
              <label className="xmas-field-label">
                Full Name <span className="xmas-required">*</span>
              </label>
              <div className="xmas-input-box">
                <span className="xmas-input-icon" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder=""
                  autoComplete="name"
                  className="xmas-text-input"
                />
              </div>
            </div>

            {/* Email Address */}
            <div className="xmas-field-group">
              <label className="xmas-field-label">
                Email Address
              </label>
              <div className="xmas-input-box">
                <span className="xmas-input-icon" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  type="email"
                  name="email"
                  placeholder=""
                  autoComplete="email"
                  className="xmas-text-input"
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div className="xmas-field-group">
              <label className="xmas-field-label">
                Mobile Number <span className="xmas-required">*</span>
              </label>
              <div className="xmas-phone-container">
                <PhoneInput
                  defaultCountry="in"
                  value={phone}
                  onChange={(value) => setPhone(value)}
                  countries={shortLabelCountries}
                  forceDialCode
                  preferredCountries={["in", "de", "ae", "us", "gb", "ca", "au", "np", "bd", "sg"]}
                  placeholder="Phone Number"
                  required
                  inputProps={{
                    name: "phone",
                    autoComplete: "tel",
                    id: "xmas-phone-input",
                  }}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button type="submit" className="xmas-submit-btn" disabled={loading}>
              <span className="xmas-btn-shine" />
              {loading ? "Submitting..." : "🎁 Claim 20% OFF Now"}
            </button>

            <p className="xmas-footer-note">
              <span className="xmas-verified-icon" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#dcfce7" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
              </span>
              <span>100% Secure &amp; Confidential | Limited Time Christmas Offer</span>
            </p>
          </form>
        )}
      </div>

      <style jsx>{`
        .xmas-popup-wrap {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }

        .xmas-popup-backdrop {
          position: absolute;
          inset: 0;
          border: 0;
          background: rgba(10, 22, 18, 0.72);
          backdrop-filter: blur(5px);
          cursor: pointer;
        }

        .xmas-snow-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 2;
        }

        .xmas-decor-layer {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 3;
          overflow: hidden;
        }

        .xmas-float {
          position: absolute;
          font-size: 2.3rem;
          filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.35));
          animation: xmas-bob 4s ease-in-out infinite alternate;
        }

        .xmas-santa { top: 12%; left: 10%; font-size: 2.8rem; animation-delay: 0s; }
        .xmas-tree { bottom: 14%; left: 11%; font-size: 2.6rem; animation-delay: 0.8s; }
        .xmas-gift { bottom: 16%; right: 11%; font-size: 2.4rem; animation-delay: 1.4s; }
        .xmas-bell { top: 14%; right: 12%; font-size: 2.2rem; animation-delay: 0.5s; }
        .xmas-star { top: 48%; left: 6%; font-size: 1.8rem; animation-delay: 1.9s; }

        @keyframes xmas-bob {
          0% { transform: translateY(0) rotate(-4deg); }
          100% { transform: translateY(-16px) rotate(5deg); }
        }

        .xmas-popup-card {
          position: relative;
          z-index: 10;
          width: min(100%, 490px);
          max-height: 92vh;
          overflow-y: auto;
          padding: 26px 28px 22px;
          border-radius: 18px;
          background: linear-gradient(180deg, #ffffff 0%, #fef9f5 100%);
          color: #0f172a;
          border: 2px solid #dc2626;
          box-shadow: 0 0 30px rgba(220, 38, 38, 0.25), 0 22px 50px rgba(0, 0, 0, 0.35);
          animation: xmas-pop-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        @keyframes xmas-pop-in {
          from { opacity: 0; transform: scale(0.92) translateY(16px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }

        .xmas-close-btn {
          position: absolute;
          top: 14px;
          right: 14px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 1px solid #fecaca;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .xmas-close-btn:hover {
          background: #dc2626;
          color: #ffffff;
        }

        .xmas-popup-head {
          text-align: center;
          padding-right: 20px;
          padding-left: 20px;
          margin-bottom: 18px;
        }

        .xmas-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 14px;
          border-radius: 999px;
          background: linear-gradient(90deg, #dc2626 0%, #15803d 100%);
          color: #ffffff;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          margin-bottom: 8px;
        }

        .xmas-title {
          margin: 0 0 6px;
          font-size: 1.45rem;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.25;
        }

        .xmas-off-highlight {
          color: #dc2626;
          background: #fef2f2;
          padding: 2px 8px;
          border-radius: 8px;
          border: 1px dashed #fca5a5;
        }

        .xmas-subtitle {
          margin: 0;
          font-size: 0.86rem;
          color: #475569;
          line-height: 1.4;
        }

        .xmas-form {
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .xmas-error {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 0.82rem;
          margin: 0;
        }

        .xmas-field-group {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .xmas-field-label {
          font-size: 0.84rem;
          font-weight: 700;
          color: #1e293b;
        }

        .xmas-required {
          color: #dc2626;
        }

        .xmas-input-box {
          display: flex;
          align-items: center;
          border: 1.5px solid #cbd5e1;
          border-radius: 8px;
          background: #ffffff;
          overflow: hidden;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .xmas-input-box:focus-within {
          border-color: #15803d;
          box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.12);
        }

        .xmas-input-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 12px;
          color: #64748b;
          border-right: 1px solid #e2e8f0;
          background: #f8fafc;
          align-self: stretch;
        }

        .xmas-text-input {
          flex: 1;
          width: 100%;
          border: 0;
          outline: none;
          padding: 10px 14px;
          font-size: 16px;
          color: #0f172a;
          background: transparent;
        }

        /* Phone Input */
        .xmas-phone-container :global(.react-international-phone-input-container) {
          width: 100%;
          border: 1.5px solid #cbd5e1;
          border-radius: 8px;
          background: #ffffff;
          overflow: visible !important;
          position: relative;
        }
        .xmas-phone-container :global(.react-international-phone-input-container:focus-within) {
          border-color: #15803d;
          box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.12);
        }
        .xmas-phone-container :global(.react-international-phone-country-selector) {
          position: relative;
        }
        .xmas-phone-container :global(.react-international-phone-country-selector-button) {
          border: 0 !important;
          border-right: 1px solid #e2e8f0 !important;
          background: #f8fafc !important;
          padding: 0 10px !important;
          height: 42px !important;
          border-radius: 6px 0 0 6px !important;
        }
        .xmas-phone-container :global(.react-international-phone-input) {
          border: 0 !important;
          height: 42px !important;
          font-size: 16px !important;
          color: #0f172a !important;
          padding: 0 14px !important;
          width: 100% !important;
          border-radius: 0 6px 6px 0 !important;
        }
        .xmas-phone-container :global(.react-international-phone-country-selector-dropdown) {
          position: absolute !important;
          top: calc(100% + 4px) !important;
          bottom: auto !important;
          left: 0 !important;
          width: 280px !important;
          max-height: 200px !important;
          padding: 4px !important;
          margin: 0 !important;
          border: 1px solid #e2e8f0 !important;
          border-radius: 8px !important;
          background: #ffffff !important;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15) !important;
          overflow-x: hidden !important;
          overflow-y: auto !important;
          z-index: 999999 !important;
        }
        .xmas-phone-container :global(.react-international-phone-country-selector-dropdown__list-item) {
          display: flex !important;
          align-items: center !important;
          gap: 8px !important;
          padding: 8px 10px !important;
          font-size: 0.86rem !important;
          border-radius: 6px !important;
          cursor: pointer !important;
          color: #1e293b !important;
        }
        .xmas-phone-container :global(.react-international-phone-country-selector-dropdown__list-item:hover),
        .xmas-phone-container :global(.react-international-phone-country-selector-dropdown__list-item--focused) {
          background: #f1f5f9 !important;
        }

        .xmas-submit-btn {
          position: relative;
          overflow: hidden;
          margin-top: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 13px 20px;
          border-radius: 8px;
          border: 0;
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          color: #ffffff;
          font-weight: 700;
          font-size: 0.98rem;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(220, 38, 38, 0.35);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .xmas-submit-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(220, 38, 38, 0.45);
        }
        .xmas-submit-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .xmas-btn-shine {
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent);
          transform: skewX(-20deg);
          animation: xmas-shine 3s infinite;
        }

        @keyframes xmas-shine {
          0% { left: -100%; }
          30%, 100% { left: 200%; }
        }

        .xmas-footer-note {
          margin: 4px 0 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 0.78rem;
          font-weight: 500;
          color: #475569;
        }

        .xmas-verified-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .xmas-success {
          text-align: center;
          padding: 24px 10px;
        }
        .xmas-success strong {
          display: block;
          font-size: 1.25rem;
          color: #b91c1c;
          margin-bottom: 6px;
        }
        .xmas-success p {
          color: #475569;
          font-size: 0.9rem;
          margin: 0;
        }

        @media (max-width: 640px) {
          .xmas-decor-layer {
            display: none;
          }
        }
      `}</style>
    </div>,
    document.body,
  );
}
