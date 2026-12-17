/**
 * MONOLIT STUDIO — Custom Inertial Smooth Scroll Engine (Lenis-style)
 * Tracks scroll velocity for kinetic skew, sprocket speed, and 60fps scrubbers.
 *
 * - Mouse wheel only: touch devices keep their native (momentum) scrolling.
 * - Ctrl/Cmd + wheel is left alone so browser zoom keeps working.
 * - Listeners are only notified while something actually moves.
 */
(function (global) {
  "use strict";

  const reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = global.matchMedia("(pointer: coarse)").matches;
  const smoothEnabled = !reducedMotion && !coarsePointer;

  const state = {
    current: global.scrollY || 0,
    target: global.scrollY || 0,
    velocity: 0,
    maxScroll: 1,
    locked: false,
    dirty: true,
    listeners: []
  };

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function updateBounds() {
    state.maxScroll = Math.max(1, document.documentElement.scrollHeight - global.innerHeight);
    state.target = clamp(state.target, 0, state.maxScroll);
    state.dirty = true;
  }

  function isInsideScrollable(el) {
    while (el && el !== document.body && el.nodeType === 1) {
      if (el.scrollHeight > el.clientHeight + 1) {
        const oy = global.getComputedStyle(el).overflowY;
        if (oy === "auto" || oy === "scroll") return true;
      }
      el = el.parentNode;
    }
    return false;
  }

  function onWheel(e) {
    if (state.locked || !smoothEnabled) return;
    if (e.ctrlKey || e.metaKey) return; // browser zoom / pinch
    if (Math.abs(e.deltaY) < 0.01) return;
    if (isInsideScrollable(e.target)) return; // e.g. long textarea
    e.preventDefault();
    const multiplier = e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? global.innerHeight : 1;
    state.target = clamp(state.target + e.deltaY * multiplier * 0.92, 0, state.maxScroll);
  }

  function onNativeScroll() {
    const y = global.scrollY || 0;
    if (state.locked || !smoothEnabled) {
      state.velocity = y - state.current;
      state.current = y;
      state.target = y;
      state.dirty = true;
      if (!smoothEnabled) emit();
      return;
    }
    // Sync if user dragged the native scrollbar or pressed PageDown / Home / End / Space
    if (Math.abs(y - state.current) > 2.5) {
      state.target = y;
      state.current = y;
      state.dirty = true;
    }
  }

  function emit() {
    state.dirty = false;
    const data = {
      scroll: state.current,
      progress: clamp(state.current / state.maxScroll, 0, 1),
      velocity: state.velocity,
      maxScroll: state.maxScroll
    };
    for (let i = 0; i < state.listeners.length; i++) {
      state.listeners[i](data);
    }
  }

  function tick() {
    if (!state.locked) {
      const diff = state.target - state.current;
      if (Math.abs(diff) > 0.15) {
        state.current += diff * 0.105;
        state.velocity = diff * 0.105;
        global.scrollTo(0, state.current);
        state.dirty = true;
      } else if (state.current !== state.target || state.velocity !== 0) {
        state.current = state.target;
        state.velocity *= 0.8;
        if (Math.abs(state.velocity) < 0.05) state.velocity = 0;
        state.dirty = true;
      }
    }
    if (state.dirty) emit();
    global.requestAnimationFrame(tick);
  }

  function scrollToTarget(yOrSelector) {
    let dest = 0;
    if (typeof yOrSelector === "number") {
      dest = yOrSelector;
    } else if (typeof yOrSelector === "string") {
      const el = document.querySelector(yOrSelector);
      if (el) {
        dest = (global.scrollY || state.current) + el.getBoundingClientRect().top;
      }
    }
    dest = clamp(dest, 0, state.maxScroll);
    if (smoothEnabled) {
      state.target = dest;
    } else {
      global.scrollTo({ top: dest, behavior: reducedMotion ? "auto" : "smooth" });
    }
  }

  function init() {
    updateBounds();
    global.addEventListener("resize", updateBounds, { passive: true });
    global.addEventListener("load", updateBounds);
    if ("ResizeObserver" in global) {
      new global.ResizeObserver(updateBounds).observe(document.body);
    }
    global.addEventListener("wheel", onWheel, { passive: false });
    global.addEventListener("scroll", onNativeScroll, { passive: true });
    if (smoothEnabled) {
      global.requestAnimationFrame(tick);
    }
    emit();
  }

  global.MonolitScroll = {
    init: init,
    updateBounds: updateBounds,
    scrollTo: scrollToTarget,
    refresh: emit,
    setLocked: function (locked) {
      state.locked = Boolean(locked);
      document.documentElement.classList.toggle("is-scroll-locked", state.locked);
      if (!state.locked) {
        state.target = global.scrollY || state.current;
        state.current = state.target;
      }
    },
    subscribe: function (fn) {
      if (typeof fn === "function") state.listeners.push(fn);
    },
    getState: function () {
      return state;
    }
  };
})(window);
