import { useState, useEffect, useRef } from 'react';

const images = Array.from({ length: 12 }, (_, i) => `/api/placeholder/800/450?text=Image${i + 1}`);

// Carousel variables
const FADE_IN_DURATION = 500;
const FADE_OUT_DURATION = 500;
const FADE_DELAY = 300;
const SCALE_DURATION = 200;
const BUTTON_DELAY = FADE_OUT_DURATION + (FADE_DELAY * 3);

export default function CarouselFade() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fadeOutIndex, setFadeOutIndex] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [itemsPerRow, setItemsPerRow] = useState(5);
  const [direction, setDirection] = useState('next');
  const newIndexRef = useRef(null); // Use a ref to track the next index that will appear

  // Create a circular array of images for infinite scrolling
  const getImagesForIndex = (index) => {
    const result = [];
    for (let i = 0; i < itemsPerRow; i++) {
      const normalizedIndex = ((index * itemsPerRow) + i) % images.length;
      result.push(images[normalizedIndex]);
    }
    return result;
  };

  useEffect(() => {
    const updateItemsPerRow = () => {
      const width = window.innerWidth;
      if (width < 480) {
        setItemsPerRow(2);
      } else if (width < 720) {
        setItemsPerRow(3);
      } else {
        setItemsPerRow(5);
      }
    };

    updateItemsPerRow();
    window.addEventListener('resize', updateItemsPerRow);
    return () => window.removeEventListener('resize', updateItemsPerRow);
  }, []);

  const handleNextSlide = () => {
    if (isAnimating) return;
    setDirection('next');
    setIsAnimating(true);
    setFadeOutIndex(currentIndex);
    
    // Calculate next index ahead of time
    const nextIndex = (currentIndex + 1) % Math.ceil(images.length / itemsPerRow);
    newIndexRef.current = nextIndex;
    
    [...Array(itemsPerRow)].forEach((_, i) => {
      setTimeout(() => {
        if (i === itemsPerRow - 1) {
          setTimeout(() => {
            setCurrentIndex(nextIndex);
            setFadeOutIndex(null);
            setTimeout(() => setIsAnimating(false), BUTTON_DELAY);
          }, FADE_OUT_DURATION);
        }
      }, i * FADE_DELAY);
    });
  };

  const handlePrevSlide = () => {
    if (isAnimating) return;
    setDirection('prev');
    setIsAnimating(true);
    setFadeOutIndex(currentIndex);
    
    // Calculate previous index ahead of time
    const prevIndex = currentIndex === 0 
      ? Math.ceil(images.length / itemsPerRow) - 1 
      : currentIndex - 1;
    newIndexRef.current = prevIndex;
    
    [...Array(itemsPerRow)].forEach((_, i) => {
      setTimeout(() => {
        if (i === itemsPerRow - 1) {
          setTimeout(() => {
            setCurrentIndex(prevIndex);
            setFadeOutIndex(null);
            setTimeout(() => setIsAnimating(false), BUTTON_DELAY);
          }, FADE_OUT_DURATION);
        }
      }, i * FADE_DELAY);
    });
  };

  // Handle animation delay based on direction and current fade phase
  const getAnimationDelay = (i, slideIndex, isFadeIn) => {
    // Reverse animation order for "prev" direction
    const adjustedIndex = direction === 'prev' ? itemsPerRow - 1 - i : i;
    
    // Apply delay to current slide that's fading in or out, based on direction
    if (isFadeIn && fadeOutIndex !== null && slideIndex === newIndexRef.current) {
      return adjustedIndex * FADE_DELAY;
    } else if (!isFadeIn && slideIndex === fadeOutIndex) {
      return adjustedIndex * FADE_DELAY;
    }
    
    return 0; // No delay for other states
  };

  return (
    <div className="w-full flex justify-center relative gap-4">
      <div className="relative w-11/12 h-64 md:h-80 lg:h-96">
        {[-1, 0, 1].map((offset) => {
          const slideIndex = (currentIndex + offset + Math.ceil(images.length / itemsPerRow)) % Math.ceil(images.length / itemsPerRow);
          const currentImages = getImagesForIndex(slideIndex);
          const isFadingIn = fadeOutIndex !== null && slideIndex === newIndexRef.current;
          const isFadingOut = slideIndex === fadeOutIndex;
          
          return (
            <div
              key={slideIndex}
              className="absolute inset-0 grid gap-4"
              style={{
                gridTemplateColumns: `repeat(${itemsPerRow}, minmax(0, 1fr))`,
                transition: `opacity ${FADE_OUT_DURATION}ms ease-in-out`,
                opacity: currentIndex === slideIndex ? 1 : isFadingIn ? 1 : isFadingOut ? 0 : 0,
                zIndex: isFadingIn ? 2 : currentIndex === slideIndex ? 1 : 0
              }}
            >
              {currentImages.map((image, i) => (
                <div
                  key={i}
                  className="w-full aspect-square bg-gray-200 overflow-hidden rounded-lg"
                  style={{
                    transition: `opacity ${FADE_IN_DURATION}ms ease-in-out, transform ${SCALE_DURATION}ms ease-in-out`,
                    transitionDelay: `${getAnimationDelay(i, slideIndex, true)}ms`,
                    opacity: isFadingOut ? 0 : 
                            isFadingIn ? 1 : 
                            currentIndex === slideIndex ? 1 : 0,
                    transform: isFadingOut 
                      ? 'scale(0.9)' 
                      : isFadingIn || currentIndex === slideIndex 
                        ? 'scale(1)' 
                        : 'scale(0.8)',
                    visibility: isFadingIn || currentIndex === slideIndex || isFadingOut ? 'visible' : 'hidden'
                  }}
                >
                  <img
                    src={image}
                    alt={`Slide ${slideIndex + 1}`}
                    className="w-full h-full object-cover"
                    style={{
                      transition: `opacity ${FADE_IN_DURATION}ms ease-in-out, transform ${SCALE_DURATION}ms ease-in-out`,
                      transitionDelay: `${getAnimationDelay(i, slideIndex, true)}ms`,
                      opacity: isFadingOut ? 0 : 
                              isFadingIn ? 1 : 
                              currentIndex === slideIndex ? 1 : 0,
                      transform: isFadingOut 
                        ? 'scale(0.8)' 
                        : isFadingIn || currentIndex === slideIndex  
                          ? 'scale(1)' 
                          : 'scale(0.8)'
                    }}
                  />
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <button 
        onClick={handlePrevSlide} 
        disabled={isAnimating}
        className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-gray-700 text-white px-3 py-2 md:px-4 md:py-2 rounded-full hover:bg-gray-600 transition-colors"
      >
        ❮
      </button>
      <button 
        onClick={handleNextSlide} 
        disabled={isAnimating}
        className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-gray-700 text-white px-3 py-2 md:px-4 md:py-2 rounded-full hover:bg-gray-600 transition-colors"
      >
        ❯
      </button>
    </div>
  );
}