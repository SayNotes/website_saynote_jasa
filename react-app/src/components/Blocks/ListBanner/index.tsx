"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Play, Pause, ChevronLeft, ChevronRight } from "lucide-react";

interface BannerSlide {
  id: number | string;
  url: string;
  alt: string;
  tag: string;
}

const ListBanner: React.FC = () => {
  const DelaySlide = 5000;

  const images: BannerSlide[] = useMemo(
    () => [
      {
        id: 1,
        url: "https://picsum.photos/1280/720?random=1",
        alt: "Honkai: Star Rail Special Event",
        tag: "Featured Event",
      },
      {
        id: 2,
        url: "https://picsum.photos/1280/720?random=3",
        alt: "Arknights: Endfield Talos-II Launch",
        tag: "New Game",
      },
      {
        id: 3,
        url: "https://picsum.photos/1280/720?random=7",
        alt: "Genshin Impact Limited Banner",
        tag: "Limited Offer",
      },
      {
        id: 4,
        url: "https://picsum.photos/1280/720?random=8",
        alt: "Bonus Top-Up Double Crystal & Shard",
        tag: "Top Up Promo",
      },
    ],
    []
  );

  const extendedImages = useMemo(
    () => [
      { ...images[images.length - 1], id: "last" },
      ...images,
      { ...images[0], id: "first" },
    ],
    [images]
  );

  const [currentIndex, setCurrentIndex] = useState(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeDotIndex, setActiveDotIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const updateDotPosition = useCallback(
    (index: number) => {
      let dotIndex: number;
      if (index === 0) {
        dotIndex = images.length - 1;
      } else if (index === images.length + 1) {
        dotIndex = 0;
      } else {
        dotIndex = index - 1;
      }
      setActiveDotIndex(dotIndex);
    },
    [images.length]
  );

  const handleSlideChange = useCallback(
    (newIndex: number) => {
      setIsTransitioning(true);
      setCurrentIndex(newIndex);
      updateDotPosition(newIndex);
    },
    [updateDotPosition]
  );

  const handleTransitionEnd = useCallback(() => {
    if (!isTransitioning) return;

    setIsTransitioning(false);
    if (currentIndex === 0) {
      setCurrentIndex(images.length);
    } else if (currentIndex === images.length + 1) {
      setCurrentIndex(1);
    }
  }, [currentIndex, isTransitioning, images.length]);

  const nextSlide = useCallback(() => {
    if (!isTransitioning) {
      handleSlideChange(currentIndex + 1);
    }
  }, [currentIndex, isTransitioning, handleSlideChange]);

  const prevSlide = useCallback(() => {
    if (!isTransitioning) {
      handleSlideChange(currentIndex - 1);
    }
  }, [currentIndex, isTransitioning, handleSlideChange]);

  const goToSlide = useCallback(
    (index: number) => {
      if (!isTransitioning) {
        handleSlideChange(index + 1);
      }
    },
    [isTransitioning, handleSlideChange]
  );

  useEffect(() => {
    let progressInterval: ReturnType<typeof setInterval>;
    if (isAutoPlaying && !isTransitioning) {
      const startTime = Date.now();
      progressInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const newProgress = (elapsed / DelaySlide) * 100;
        if (newProgress >= 100) {
          setProgress(0);
          clearInterval(progressInterval);
        } else {
          setProgress(newProgress);
        }
      }, 16);
    }
    return () => clearInterval(progressInterval);
  }, [isAutoPlaying, currentIndex, isTransitioning]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isAutoPlaying) {
      interval = setInterval(nextSlide, DelaySlide);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying, nextSlide]);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 gap-section">
      <div className="relative w-full h-48 sm:h-72 md:h-96 lg:h-[400px] overflow-hidden rounded-md border border-zinc-800 bg-zinc-900 group">
        <div
          className="flex h-full will-change-transform"
          style={{
            transform: `translateX(-${currentIndex * 100}%)`,
            transition: isTransitioning
              ? "transform 500ms cubic-bezier(0.4, 0, 0.2, 1)"
              : "none",
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {extendedImages.map((image) => (
            <div
              key={image.id}
              className="flex-shrink-0 w-full h-full relative"
            >
              <img
                src={image.url}
                alt={image.alt}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/20 to-transparent" />
              <div className="absolute bottom-6 left-4 sm:left-6 flex flex-col items-start gap-1">
                <span className="px-2.5 py-0.5 rounded-sm text-[10px] sm:text-xs font-poppins-medium bg-blue-600 text-white">
                  {image.tag}
                </span>
                <h2 className="text-sm sm:text-xl md:text-2xl font-poppins-semi text-white">
                  {image.alt}
                </h2>
              </div>
            </div>
          ))}
        </div>

        {/* Prev & Next Buttons */}
        <button
          type="button"
          onClick={prevSlide}
          className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 bg-zinc-950/80 hover:bg-blue-600 text-zinc-200 hover:text-white border border-zinc-700 hover:border-blue-500 rounded-md p-2 transition-colors"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 bg-zinc-950/80 hover:bg-blue-600 text-zinc-200 hover:text-white border border-zinc-700 hover:border-blue-500 rounded-md p-2 transition-colors"
          aria-label="Next slide"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        {/* Navigation Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 items-center">
          {images.map((_, index) => (
            <button
              type="button"
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-1.5 rounded-sm transition-all duration-300 ${
                activeDotIndex === index
                  ? "bg-blue-500 w-6"
                  : "bg-zinc-500/60 hover:bg-zinc-300 w-2"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 w-full">
          <div className="w-full h-1 bg-zinc-900 overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all"
              style={{
                width: `${progress}%`,
                transition: isAutoPlaying ? "width 16ms linear" : "none",
              }}
            />
          </div>
        </div>

        {/* Autoplay Toggle */}
        <button
          type="button"
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          className="absolute bottom-3.5 right-3.5 bg-zinc-950/80 hover:bg-blue-600 text-zinc-200 hover:text-white border border-zinc-700 rounded-md p-2 transition-colors"
          aria-label="Toggle autoplay"
        >
          {isAutoPlaying ? (
            <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          ) : (
            <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          )}
        </button>
      </div>
    </section>
  );
};

export default ListBanner;
