import React, { useState, useEffect, useMemo, useRef } from 'react';

interface TypewriterLetterContentProps {
  paragraphs: readonly string[];
  isTyping: boolean;
  replayNonce: number;
  userScrolledUpRef: React.MutableRefObject<boolean>;
  onComplete: () => void;
}

/**
 * Splits a string into user-perceived grapheme clusters so multi-byte emojis
 * like ❤️ and 😘 never split mid-character during the typewriter animation.
 */
function splitIntoGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  const chars = Array.from(text);
  const clusters: string[] = [];
  for (const ch of chars) {
    if (ch === '\uFE0F' && clusters.length > 0) {
      clusters[clusters.length - 1] += ch;
    } else {
      clusters.push(ch);
    }
  }
  return clusters;
}

/**
 * Isolated, memoized typewriter renderer.
 * Owns the ~30Hz character ticker locally so parent chrome, ambient background,
 * and letter stationery ornaments never re-render while typing on mobile phones.
 */
const TypewriterLetterContentInner: React.FC<TypewriterLetterContentProps> = ({
  paragraphs,
  isTyping,
  replayNonce,
  userScrolledUpRef,
  onComplete,
}) => {
  const paragraphGraphemes = useMemo(
    () => paragraphs.map((p) => splitIntoGraphemes(p)),
    [paragraphs]
  );

  const totalGraphemes = useMemo(
    () => paragraphGraphemes.reduce((acc, curr) => acc + curr.length, 0),
    [paragraphGraphemes]
  );

  const [typedCount, setTypedCount] = useState<number>(() =>
    isTyping ? 0 : totalGraphemes
  );

  const caretRef = useRef<HTMLSpanElement | null>(null);
  const lastAutoScrollTimeRef = useRef<number>(0);
  const scrollRafRef = useRef<number>(0);

  // Reset character count cleanly on replay or when jumping straight to completed view
  useEffect(() => {
    if (isTyping) {
      setTypedCount(0);
      lastAutoScrollTimeRef.current = 0;
    } else {
      setTypedCount(totalGraphemes);
    }
  }, [isTyping, replayNonce, totalGraphemes]);

  // Progressive typewriter ticker with natural punctuation pacing
  useEffect(() => {
    if (!isTyping) return;

    if (typedCount >= totalGraphemes) {
      onComplete();
      return;
    }

    let remaining = typedCount;
    let currentChar = '';
    let isEndOfParagraph = false;

    for (const para of paragraphGraphemes) {
      if (remaining < para.length) {
        currentChar = para[remaining];
        isEndOfParagraph = remaining === para.length - 1;
        break;
      }
      remaining -= para.length;
    }

    let delay = 32;
    if (isEndOfParagraph) {
      delay = 340;
    } else if (currentChar === '.' || currentChar === '!' || currentChar === '?') {
      delay = 150;
    } else if (currentChar === ',') {
      delay = 85;
    }

    const timer = window.setTimeout(() => {
      setTypedCount((prev) => prev + 1);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isTyping, typedCount, totalGraphemes, paragraphGraphemes, onComplete]);

  // Frame-aligned gentle auto-scroll following the live typing cursor (avoids synchronous layout thrashing)
  useEffect(() => {
    if (!isTyping || userScrolledUpRef.current) return;
    const now = performance.now();
    if (now - lastAutoScrollTimeRef.current < 260) return;

    window.cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = window.requestAnimationFrame(() => {
      if (userScrolledUpRef.current) return;
      const caretEl = caretRef.current;
      if (!caretEl) return;

      const rect = caretEl.getBoundingClientRect();
      const comfortLine = window.innerHeight * 0.72;
      if (rect.bottom > comfortLine) {
        lastAutoScrollTimeRef.current = performance.now();
        const deltaY = rect.bottom - window.innerHeight * 0.62;
        window.scrollBy({ top: deltaY, behavior: 'smooth' });
      }
    });

    return () => window.cancelAnimationFrame(scrollRafRef.current);
  }, [isTyping, typedCount, userScrolledUpRef]);

  const visibleParagraphs = useMemo(() => {
    let remaining = isTyping ? typedCount : totalGraphemes;
    return paragraphGraphemes.map((graphemes, index) => {
      const countForPara = Math.max(0, Math.min(remaining, graphemes.length));
      remaining = Math.max(0, remaining - graphemes.length);
      const isCurrentlyTypingHere =
        isTyping && countForPara > 0 && countForPara < graphemes.length;
      const isWaitingStart = isTyping && index === 0 && typedCount === 0;
      return {
        text: graphemes.slice(0, countForPara).join(''),
        isStarted: countForPara > 0,
        showCaret: isCurrentlyTypingHere || isWaitingStart,
      };
    });
  }, [paragraphGraphemes, typedCount, isTyping, totalGraphemes]);

  return (
    <div
      className="relative font-handwritten text-[1.45rem] sm:text-[1.72rem] leading-[1.68] sm:leading-[1.74] text-[#351624] space-y-6 sm:space-y-7 tracking-[0.01em]"
      aria-live="polite"
    >
      {visibleParagraphs.map((para, index) => (
        <p
          key={index}
          className={`whitespace-pre-wrap break-words transition-opacity duration-300 ${
            para.isStarted || index === 0
              ? 'opacity-100'
              : 'opacity-0 h-0 overflow-hidden m-0'
          }`}
        >
          <span>{para.text}</span>
          {para.showCaret && (
            <span
              ref={caretRef}
              className="inline-block w-[2px] h-[1.15em] align-middle ml-1 bg-rose-500 animate-pulse"
              aria-hidden="true"
            />
          )}
        </p>
      ))}
    </div>
  );
};

export const TypewriterLetterContent = React.memo(TypewriterLetterContentInner);
