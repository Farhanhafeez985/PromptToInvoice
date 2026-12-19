"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  X,
  User,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  Check,
  Trash2,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

export default function ProfileSettingsModal({ open, onClose }) {
  const {
    user,
    updateName,
    changePassword,
    getGeminiKey,
    setGeminiKey,
    deleteGeminiKey,
  } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [savingName, setSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [savingKey, setSavingKey] = useState(false);
  const [deletingKey, setDeletingKey] = useState(false);

  const hasKey = Boolean(user?.hasGeminiApiKey);

  const userRef = useRef(user);
  userRef.current = user;
  const getGeminiKeyRef = useRef(getGeminiKey);
  getGeminiKeyRef.current = getGeminiKey;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    let active = true;

    setName(userRef.current?.name || "");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setApiKey("");
    setShowKey(false);

    // Load the saved key so it is visible (masked, with an eye toggle).
    Promise.resolve(getGeminiKeyRef.current?.()).then((result) => {
      if (active && result?.ok) {
        setApiKey(result.data?.apiKey || "");
      }
    });

    const onKeyDown = (e) => {
      if (e.key === "Escape") onCloseRef.current?.();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      active = false;
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  const handleNameSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      toast("Name is required", "error");
      return;
    }
    setSavingName(true);
    const result = await updateName(trimmed);
    setSavingName(false);
    if (result.ok) toast("Profile name updated", "success");
    else toast(result.error || "Could not update name", "error");
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast("Fill in current and new password", "error");
      return;
    }
    if (newPassword.length < 8) {
      toast("New password must be at least 8 characters", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast("New passwords do not match", "error");
      return;
    }
    setSavingPassword(true);
    const result = await changePassword({ currentPassword, newPassword });
    setSavingPassword(false);
    if (result.ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast("Password updated", "success");
    } else {
      toast(result.error || "Could not update password", "error");
    }
  };

  const handleKeySubmit = async (e) => {
    e.preventDefault();
    const trimmed = apiKey.trim();
    if (!trimmed) {
      toast("Enter a Gemini API key", "error");
      return;
    }
    setSavingKey(true);
    const result = await setGeminiKey(trimmed);
    setSavingKey(false);
    if (result.ok) {
      setApiKey(result.data?.apiKey || trimmed);
      setShowKey(false);
      toast("Gemini API key updated", "success");
    } else {
      toast(result.error || "Could not update API key", "error");
    }
  };

  const handleDeleteKey = async () => {
    if (!hasKey) return;
    if (typeof window !== "undefined" && !window.confirm("Delete your saved Gemini API key?")) {
      return;
    }
    setDeletingKey(true);
    const result = await deleteGeminiKey();
    setDeletingKey(false);
    if (result.ok) {
      setApiKey("");
      toast("Gemini API key removed", "success");
    } else {
      toast(result.error || "Could not remove API key", "error");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-settings-title"
    >
      <div
        className="absolute inset-0 bg-gray-950/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-5">
          <div>
            <h2
              id="profile-settings-title"
              className="text-lg font-bold text-gray-900"
            >
              Profile Settings
            </h2>
            <p className="mt-0.5 text-sm text-gray-500">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close profile settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <section>
            <div className="mb-3 flex items-center gap-2">
              <User className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-gray-900">
                Profile name
              </h3>
            </div>
            <form onSubmit={handleNameSubmit} className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={inputClass}
                autoComplete="name"
              />
              <button
                type="submit"
                disabled={savingName}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingName ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                Save
              </button>
            </form>
          </section>

          <section className="border-t border-gray-100 pt-5">
            <div className="mb-3 flex items-center gap-2">
              <Lock className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-gray-900">
                Update password
              </h3>
            </div>
            <form onSubmit={handlePasswordSubmit} className="space-y-3">
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className={inputClass}
                autoComplete="current-password"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8)"
                  className={inputClass}
                  autoComplete="new-password"
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className={inputClass}
                  autoComplete="new-password"
                />
              </div>
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
                Update password
              </button>
            </form>
          </section>

          <section className="border-t border-gray-100 pt-5">
            <div className="mb-1 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-gray-900">
                Gemini API key for AI invoices
              </h3>
            </div>
            <p className="mb-3 text-xs text-gray-500">
              {hasKey
                ? "A custom Gemini API key is saved for your account."
                : "No custom key saved. AI invoices use the shared server key if configured."}
            </p>
            <form onSubmit={handleKeySubmit} className="space-y-3">
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={hasKey ? "Enter a new key to replace it" : "AIza..."}
                  className={`${inputClass} pr-11`}
                  autoComplete="off"
                  spellCheck={false}
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 transition hover:text-gray-700"
                  aria-label={showKey ? "Hide API key" : "Show API key"}
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="submit"
                  disabled={savingKey}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingKey && <Loader2 className="h-4 w-4 animate-spin" />}
                  {hasKey ? "Update API key" : "Save API key"}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteKey}
                  disabled={!hasKey || deletingKey}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {deletingKey ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Delete key
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
