"use client";

import React, { useRef, useState, useEffect } from "react";
import {
  CaretLeft as ChevronLeft,
  CaretRight as ChevronRight,
} from "@phosphor-icons/react/dist/ssr";

interface ScrollXProps {
  children: React.ReactNode;
  classname?: string;
}

const ScrollX: React.FC<ScrollXProps> = ({ children, classname = "" }) => {
  const listRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [showButtons, setShowButtons] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScrollability = () => {
    if (listRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = listRef.current;
      setCanScrollLeft(scrollLeft > 2);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 2);
    }
  };

  const handleScrollLeft = () => {
    if (listRef.current) {
      const scrollAmount = listRef.current.clientWidth * 0.6;
      listRef.current.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    }
  };

  const handleScrollRight = () => {
    if (listRef.current) {
      const scrollAmount = listRef.current.clientWidth * 0.6;
      listRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const checkDevice = () => {
      setShowButtons(window.innerWidth >= 768);
      checkScrollability();
    };

    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, [children]);

  useEffect(() => {
    const current = listRef.current;
    if (!current) return;

    const startDrag = (e: MouseEvent | TouchEvent) => {
      setIsDragging(true);
      current.classList.add("scroll-auto");
      const clientX =
        "clientX" in e ? e.clientX : e.touches?.[0]?.clientX || 0;
      setStartX(clientX);
    };

    const drag = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const clientX =
        "clientX" in e ? e.clientX : e.touches?.[0]?.clientX || 0;
      const diffX = startX - clientX;
      current.scrollLeft += diffX;
      setStartX(clientX);
    };

    const stopDrag = () => {
      setIsDragging(false);
      current.classList.remove("scroll-auto");
    };

    current.addEventListener("mousedown", startDrag);
    current.addEventListener("mousemove", drag);
    document.addEventListener("mouseup", stopDrag);
    current.addEventListener("touchstart", startDrag, { passive: true });
    current.addEventListener("touchmove", drag, { passive: true });
    document.addEventListener("touchend", stopDrag);
    current.addEventListener("scroll", checkScrollability);
    checkScrollability();

    return () => {
      current.removeEventListener("mousedown", startDrag);
      current.removeEventListener("mousemove", drag);
      document.removeEventListener("mouseup", stopDrag);
      current.removeEventListener("touchstart", startDrag);
      current.removeEventListener("touchmove", drag);
      document.removeEventListener("touchend", stopDrag);
      current.removeEventListener("scroll", checkScrollability);
    };
  }, [isDragging, startX]);

  return (
    <div className="relative group w-full">
      {showButtons && (
        <>
          {canScrollLeft && (
            <button
              type="button"
              onClick={handleScrollLeft}
              className="absolute -left-3 top-1/2 transform -translate-y-1/2 z-10 bg-zinc-900 border border-zinc-700 text-zinc-200 hover:bg-zinc-100 hover:border-zinc-100 hover:text-zinc-950 rounded-md p-2 shadow-md transition-colors"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}

          {canScrollRight && (
            <button
              type="button"
              onClick={handleScrollRight}
              className="absolute -right-3 top-1/2 transform -translate-y-1/2 z-10 bg-zinc-900 border border-zinc-700 text-zinc-200 hover:bg-zinc-100 hover:border-zinc-100 hover:text-zinc-950 rounded-md p-2 shadow-md transition-colors"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </>
      )}

      <div
        ref={listRef}
        className={`overflow-x-auto no-scrollbar select-none cursor-grab active:cursor-grabbing ${classname}`}
        onScroll={checkScrollability}
      >
        {children}
      </div>
    </div>
  );
};

export default ScrollX;
