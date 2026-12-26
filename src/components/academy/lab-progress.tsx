"use client";
import { useEffect, useState } from "react";

export function LabProgress({
  slug,
  id,
  en,
}: {
  slug: string;
  id: string;
  en: boolean;
}) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const read = () => {
      try {
        setStep(
          JSON.parse(
            localStorage.getItem("sdl:pro:v1:" + id + ":" + slug) || "{}",
          ).at || 0,
        );
      } catch {
        setStep(0);
      }
    };
    read();
    window.addEventListener("pageshow", read);
    return () => window.removeEventListener("pageshow", read);
  }, [id, slug]);
  if (!step) return null;
  return (
    <span>
      {step === 4
        ? en
          ? "Project"
          : "Đồ án"
        : (en ? "Practice" : "Luyện tập") + " " + step + "/4"}
    </span>
  );
}
