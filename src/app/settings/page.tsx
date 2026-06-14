"use client";

import { useCallback, useEffect, useState } from "react";
import type { AppSettings, LanguageCode, ThemeMode } from "@/types/gesture";
import { DEFAULT_SETTINGS } from "@/types/gesture";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/lib/i18n/provider";
import { loadSettings, saveSettings } from "@/lib/storage";
import { useTheme } from "next-themes";

/**
 * Settings page with i18n, theme, and accessibility options.
 */
export default function SettingsPage(): JSX.Element {
  const { t, setLanguage } = useTranslation();
  const { setTheme } = useTheme();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);

  useEffect(() => {
    setSettings(loadSettings());
    void navigator.mediaDevices?.enumerateDevices().then((all) => {
      setDevices(all.filter((d) => d.kind === "videoinput"));
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-contrast",
      settings.highContrast ? "high" : "normal",
    );
    if (settings.reducedMotion) {
      document.documentElement.classList.add("reduce-motion");
    } else {
      document.documentElement.classList.remove("reduce-motion");
    }
  }, [settings.highContrast, settings.reducedMotion]);

  const update = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleSave = (): void => {
    saveSettings(settings);
    setLanguage(settings.language);
    setTheme(settings.theme);
  };

  return (
    <main id="main-content" className="mx-auto max-w-lg space-y-6 p-4">
      <h1 className="text-2xl font-bold">{t("settings.title")}</h1>

      <div className="space-y-2">
        <Label htmlFor="language-select">{t("settings.language")}</Label>
        <Select
          value={settings.language}
          onValueChange={(v) => update("language", v as LanguageCode)}
        >
          <SelectTrigger id="language-select" aria-label={t("settings.language")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="ru">Русский</SelectItem>
            <SelectItem value="kz">Қазақша</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="camera-select">{t("settings.camera")}</Label>
        <Select
          value={settings.cameraDeviceId ?? "default"}
          onValueChange={(v) => update("cameraDeviceId", v === "default" ? null : v)}
        >
          <SelectTrigger id="camera-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Default</SelectItem>
            {devices.map((d) => (
              <SelectItem key={d.deviceId} value={d.deviceId}>
                {d.label || d.deviceId}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tts-rate">{t("settings.ttsRate")}: {settings.ttsRate.toFixed(1)}</Label>
        <Slider
          id="tts-rate"
          min={0.5}
          max={2}
          step={0.1}
          value={[settings.ttsRate]}
          onValueChange={([v]) => update("ttsRate", v ?? 1)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="sensitivity">
          {t("settings.sensitivity")}: {Math.round(settings.recognitionSensitivity * 100)}%
        </Label>
        <Slider
          id="sensitivity"
          min={0.3}
          max={0.95}
          step={0.05}
          value={[settings.recognitionSensitivity]}
          onValueChange={([v]) => update("recognitionSensitivity", v ?? 0.65)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="theme-select">{t("settings.theme")}</Label>
        <Select value={settings.theme} onValueChange={(v) => update("theme", v as ThemeMode)}>
          <SelectTrigger id="theme-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="light">{t("settings.theme.light")}</SelectItem>
            <SelectItem value="dark">{t("settings.theme.dark")}</SelectItem>
            <SelectItem value="system">{t("settings.theme.system")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="skeleton-toggle">{t("settings.skeleton")}</Label>
        <Switch
          id="skeleton-toggle"
          checked={settings.showSkeleton}
          onCheckedChange={(v) => update("showSkeleton", v)}
        />
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="contrast-toggle">{t("settings.highContrast")}</Label>
        <Switch
          id="contrast-toggle"
          checked={settings.highContrast}
          onCheckedChange={(v) => update("highContrast", v)}
        />
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="motion-toggle">{t("settings.reducedMotion")}</Label>
        <Switch
          id="motion-toggle"
          checked={settings.reducedMotion}
          onCheckedChange={(v) => update("reducedMotion", v)}
        />
      </div>

      <Button onClick={handleSave} className="w-full min-h-11">
        {t("settings.save")}
      </Button>
    </main>
  );
}
