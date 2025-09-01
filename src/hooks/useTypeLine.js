import { useEffect, useRef } from "react";

export default function useTypeLine(ref, opts = {}) {
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref?.current;
    if (!el) return;
    if (startedRef.current) return;

    const defaults = {
      deleteDelay: 80,
      typeDelay: 90,
      startDelay: 3000, // 3s перед первым действием
      holdAfter: 300,
      afterTypeDelay: 2000,
      loop: true,
      onceInViewport: true,
    };
    const cfg = { ...defaults, ...opts };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cancelled = false;
    let io; // IntersectionObserver

    const timeouts = new Set();
    const sleep = (ms) =>
      new Promise((resolve) => {
        const id = setTimeout(() => resolve(), ms);
        timeouts.add(id);
      });

    const clearAllTimeouts = () => {
      timeouts.forEach((id) => clearTimeout(id));
      timeouts.clear();
    };

    const run = async () => {
      const baseFrom = (el.getAttribute("data-from") || "").trim();
      const baseTo = (el.getAttribute("data-to") || "").trim();
      if (!baseFrom || !baseTo) return;

      // при reduce-motion: мгновенная замена и без цикла
      if (reduceMotion) {
        el.textContent = baseTo;
        return;
      }

      await sleep(cfg.startDelay);
      if (cancelled) return;

      let from = baseFrom;
      let to = baseTo;

      const doCycle = async () => {
        // удаляем по одной букве
        while (!cancelled && from.length > 0) {
          from = from.slice(0, -1);
          el.textContent = from;
          await sleep(cfg.deleteDelay);
        }
        if (cancelled) return;

        // пауза перед набором
        await sleep(cfg.holdAfter);
        if (cancelled) return;

        // печатаем по одной букве
        let i = 0;
        while (!cancelled && i < to.length) {
          el.textContent = to.slice(0, i + 1);
          i++;
          await sleep(cfg.typeDelay);
        }
        if (cancelled) return;

        // пауза после завершения набора
        await sleep(cfg.afterTypeDelay);
      };

      if (cfg.loop) {
        // бесконечный цикл: удаляем текущее слово, печатаем противоположное
        while (!cancelled) {
          await doCycle();
          if (cancelled) break;

          const shown = (el.textContent || "").trim();
          // готовим следующий круг
          const nextFrom = shown; // будем удалять то, что показано сейчас
          const nextTo = shown === baseFrom ? baseTo : baseFrom;

          from = nextFrom;
          to = nextTo;
        }
      } else {
        await doCycle();
      }
    };

    const start = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      run();
    };

    if (cfg.onceInViewport && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              start();
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      io.observe(el);
    } else {
      start();
    }

    return () => {
      cancelled = true;
      clearAllTimeouts();
      if (io) io.disconnect();
    };
  }, [ref, opts]);
}
