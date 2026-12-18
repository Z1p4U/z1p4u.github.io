"use client";

import { type CSSProperties, useEffect, useState } from "react";

const greetings = ["Hello", "မင်္ဂလာပါ", "こんにちは", "Bonjour", "Ciao"];

const PROGRESS_DURATION_MS = 3000;
const GREETING_STEP_MS = PROGRESS_DURATION_MS / greetings.length;
const EXIT_DURATION_MS = 840;
const TEXT_FADE_MS = 150;
type InitialHomeLoaderProps = {
  onDone: () => void;
};

export function InitialHomeLoader({ onDone }: InitialHomeLoaderProps) {
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [isTextVisible, setIsTextVisible] = useState(true);
  const [isProgressStarted, setIsProgressStarted] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const startProgress = window.requestAnimationFrame(() => {
      setIsProgressStarted(true);
    });

    const greetingTimers = greetings.slice(1).flatMap((_, index) => {
      const changeAt = GREETING_STEP_MS * (index + 1);

      return [
        window.setTimeout(() => {
          setIsTextVisible(false);
        }, changeAt - TEXT_FADE_MS),
        window.setTimeout(() => {
          setGreetingIndex(index + 1);
          setIsTextVisible(true);
        }, changeAt),
      ];
    });

    const exitTimer = window.setTimeout(() => {
      setIsExiting(true);
    }, PROGRESS_DURATION_MS);

    const doneTimer = window.setTimeout(
      onDone,
      PROGRESS_DURATION_MS + EXIT_DURATION_MS,
    );

    return () => {
      window.cancelAnimationFrame(startProgress);
      greetingTimers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  const durations = {
    "--intro-duration": PROGRESS_DURATION_MS + "ms",
    "--intro-exit-duration": EXIT_DURATION_MS + "ms",
  } as CSSProperties;

  return (
    <div
      className={`home-intro-loader${isExiting ? " is-exiting" : ""}`}
      style={durations}
      role="status"
      aria-live="polite"
    >
      <div className="home-intro-content">
        <p
          key={greetingIndex}
          className="home-intro-greeting"
          data-fading={!isTextVisible}
        >
          {greetings[greetingIndex]}
        </p>
        <div className="home-intro-progress" aria-hidden>
          <span data-started={isProgressStarted} />
        </div>
      </div>
    </div>
  );
}
