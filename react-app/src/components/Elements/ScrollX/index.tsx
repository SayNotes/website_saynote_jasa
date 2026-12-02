"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  CaretLeft as ChevronLeft,
  CaretRight as ChevronRight,
} from "@phosphor-icons/react/dist/ssr";

interface ScrollXProps {
  children: React.ReactNode;
  classname?: string;
  wheelToHorizontal?: boolean;
}

const ScrollX: React.FC<ScrollXProps> = ({
  children,
  classname = "",
  wheelToHorizontal = false,
}) => {
  const listRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    dragged: false,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScrollability = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(maxScroll > 2 && el.scrollLeft < maxScroll - 2);
  }, []);

  const handleScrollLeft = () => {
    const el = listRef.current;
    if (!el) return;
    const scrollAmount = Math.max(220, el.clientWidth * 0.65);
    el.scrollBy({ left: -scrollAmount, behavior: "smooth" });
  };

  const handleScrollRight = () => {
    const el = listRef.current;
    if (!el) return;
    const scrollAmount = Math.max(220, el.clientWidth * 0.65);
    el.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  useEffect(() => {
    const rafId = requestAnimationFrame(checkScrollability);
    return () => cancelAnimationFrame(rafId);
  }, [children, checkScrollability]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    checkScrollability();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            checkScrollability();
          })
        : null;

    if (resizeObserver) {
      resizeObserver.observe(el);
      Array.from(el.children).forEach((child) => resizeObserver.observe(child));
    }

    window.addEventListener("resize", checkScrollability);
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", checkScrollability);
    };
  }, [children, checkScrollability]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const state = dragRef.current;
      const el = listRef.current;
      if (!state.isDown || !el) return;

      if ((e.buttons & 1) === 0) {
        state.isDown = false;
        setIsDragging(false);
        requestAnimationFrame(() => {
          dragRef.current.dragged = false;
        });
        return;
      }

      const dx = e.clientX - state.startX;
      if (!state.dragged && Math.abs(dx) > 5) {
        state.dragged = true;
        setIsDragging(true);
      }

      if (state.dragged) {
        e.preventDefault();
        el.scrollLeft = state.startScrollLeft - dx;
      }
    };

    const stopMouseDrag = () => {
      const state = dragRef.current;
      if (!state.isDown) return;
      state.isDown = false;
      setIsDragging(false);
      requestAnimationFrame(() => {
        dragRef.current.dragged = false;
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", stopMouseDrag);
    window.addEventListener("blur", stopMouseDrag);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", stopMouseDrag);
      window.removeEventListener("blur", stopMouseDrag);
    };
  }, []);

  useEffect(() => {
    if (!wheelToHorizontal) return;
    const el = listRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 2) return;

      const canGoRight = e.deltaY > 0 && el.scrollLeft < maxScroll - 1;
      const canGoLeft = e.deltaY < 0 && el.scrollLeft > 1;
      if (canGoRight || canGoLeft) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
    };
  }, [wheelToHorizontal]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT")
    ) {
      return;
    }

    const el = listRef.current;
    if (!el) return;

    dragRef.current = {
      isDown: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      dragged: false,
    };
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragRef.current.dragged) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.dragged = false;
    }
  };

  return (
    <div className="relative group w-full min-w-0 max-w-full">
      {canScrollLeft && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-8 bg-gradient-to-r from-[#080b0e]/90 to-transparent z-10"
        />
      )}

      {canScrollRight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-8 bg-gradient-to-l from-[#080b0e]/90 to-transparent z-10"
        />
      )}

      {canScrollLeft && (
        <button
          type="button"
          onClick={handleScrollLeft}
          className="hidden sm:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 h-8 w-8 items-center justify-center rounded-lg bg-zinc-900/95 border border-zinc-700 text-zinc-200 hover:bg-brand/15 hover:border-brand/50 hover:text-brand-light shadow-md transition-colors"
          aria-label="Scroll left"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}

      {canScrollRight && (
        <button
          type="button"
          onClick={handleScrollRight}
          className="hidden sm:flex absolute right-1 top-1/2 -translate-y-1/2 z-20 h-8 w-8 items-center justify-center rounded-lg bg-zinc-900/95 border border-zinc-700 text-zinc-200 hover:bg-brand/15 hover:border-brand/50 hover:text-brand-light shadow-md transition-colors"
          aria-label="Scroll right"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}

      <div
        ref={listRef}
        onMouseDown={handleMouseDown}
        onClickCapture={handleClickCapture}
        onDragStart={(e) => e.preventDefault()}
        onScroll={checkScrollability}
        className={`overflow-x-auto no-scrollbar touch-pan-x select-none ${
          isDragging ? "cursor-grabbing scroll-auto" : "cursor-grab"
        } ${classname}`}
      >
        {children}
      </div>
    </div>
  );
};

export default ScrollX;
