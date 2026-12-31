"use client";

export interface LetterRollTextProps {
  text: string;
  className?: string;
}

/**
 * Accessible per-character vertical hover roll using stationary overflow-hidden masks
 * plus CSS ::after data-char duplication (never jumps out of its box, single clean innerText!).
 */
export default function LetterRollText({ text, className = "" }: LetterRollTextProps) {
  return (
    <span className={`letter-roll ${className}`} aria-label={text}>
      {Array.from(text).map((char, idx) => {
        const display = char === " " ? "\u00A0" : char;
        return (
          <span key={`${char}-${idx}`} aria-hidden="true" className="letter-roll-mask">
            <span
              data-char={display}
              className="letter-roll-char"
              style={{ transitionDelay: `${Math.min(idx, 14) * 16}ms` }}
            >
              {display}
            </span>
          </span>
        );
      })}
    </span>
  );
}
