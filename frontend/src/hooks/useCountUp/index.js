import { useEffect, useRef, useState } from "react";

const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Conta do valor anterior até o novo. Com movimento reduzido, mostra direto. */
const useCountUp = (target, duration = 800) => {
  const end = Number(target) || 0;
  const [value, setValue] = useState(end);
  const from = useRef(end);

  useEffect(() => {
    const start = from.current;
    from.current = end;
    // Aba oculta não desenha quadros: não deixar o número parado no meio.
    if (start === end || reduced() || document.hidden) {
      setValue(end);
      return undefined;
    }
    let frame;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / duration);
      setValue(Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [end, duration]);

  return value;
};

export default useCountUp;
