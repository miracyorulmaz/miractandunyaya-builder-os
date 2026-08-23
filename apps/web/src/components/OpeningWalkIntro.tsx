import { useEffect } from "react";

interface OpeningWalkIntroProps {
  onComplete: () => void;
}

export function OpeningWalkIntro({ onComplete }: OpeningWalkIntroProps) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const fallbackTimer = window.setTimeout(onComplete, 7000);
    document.body.style.overflow = "hidden";

    return () => {
      window.clearTimeout(fallbackTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [onComplete]);

  return (
    <div
      className="opening-walk-intro"
      onAnimationEnd={(event) => {
        if (event.currentTarget === event.target) onComplete();
      }}
    >
      <button className="opening-walk-intro__skip" type="button" onClick={onComplete}>
        Tanıtımı geç
      </button>

      <div className="opening-walk-intro__stage" aria-hidden="true">
        <span className="opening-walk-intro__ground-shadow" />
        <div className="opening-walk-intro__walk-cycle">
          <img
            className="opening-walk-intro__portrait opening-walk-intro__portrait--step-a"
            src="/images/mirac-builder-walking.webp"
            alt=""
            width="879"
            height="1790"
            decoding="async"
            fetchPriority="high"
          />
          <img
            className="opening-walk-intro__portrait opening-walk-intro__portrait--step-pass"
            src="/images/mirac-builder-walk-passing.webp"
            alt=""
            width="874"
            height="1800"
            decoding="async"
            fetchPriority="high"
          />
          <img
            className="opening-walk-intro__portrait opening-walk-intro__portrait--step-b"
            src="/images/mirac-builder-walk-contact-b.webp"
            alt=""
            width="873"
            height="1801"
            decoding="async"
            fetchPriority="high"
          />
        </div>
        <img
          className="opening-walk-intro__portrait opening-walk-intro__portrait--gesture"
          src="/images/mirac-builder-walk-gesture.webp"
          alt=""
          width="878"
          height="1792"
          decoding="async"
          fetchPriority="high"
        />
        <img
          className="opening-walk-intro__portrait opening-walk-intro__portrait--presenting"
          src="/images/mirac-builder-portrait.webp"
          alt=""
          width="875"
          height="1798"
          decoding="async"
          fetchPriority="high"
        />
      </div>
    </div>
  );
}
