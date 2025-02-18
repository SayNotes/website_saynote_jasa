import { useState, useEffect } from 'react';

const images = Array.from({ length: 12 }, (_, i) => `https://picsum.photos/800/450?random=${i + 1}`);
const FADE_IN_DURATION = 500;
const FADE_OUT_DURATION = 500;
const FADE_DELAY = 100;
const SCALE_DURATION = 200;
const BUTTON_DELAY = FADE_OUT_DURATION + (FADE_DELAY * 3);

export default function CarouselFade() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fadeOutIndex, setFadeOutIndex] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [itemsPerRow, setItemsPerRow] = useState(12);

  useEffect(() => {
    const updateItemsPerRow = () => {
      if (window.innerWidth < 768) {
        setItemsPerRow(2);
      } else if (window.innerWidth < 1024) {
        setItemsPerRow(3);
      } else if (window.innerWidth < 1440) {
        setItemsPerRow(6);
      }
    };

    updateItemsPerRow();
    window.addEventListener('resize', updateItemsPerRow);
    return () => window.removeEventListener('resize', updateItemsPerRow);
  }, []);

  const handleNextSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setFadeOutIndex(currentIndex);
    [...Array(itemsPerRow)].forEach((_, i) => {
      setTimeout(() => {
        if (i === itemsPerRow - 1) {
          setTimeout(() => {
            setCurrentIndex((prevIndex) => (prevIndex + 1) % (images.length / itemsPerRow));
            setFadeOutIndex(null);
            setTimeout(() => setIsAnimating(false), BUTTON_DELAY);
          }, FADE_OUT_DURATION);
        }
      }, i * FADE_DELAY);
    });
  };

  const handlePrevSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setFadeOutIndex(currentIndex);
    [...Array(itemsPerRow)].forEach((_, i) => {
      setTimeout(() => {
        if (i === itemsPerRow - 1) {
          setTimeout(() => {
            setCurrentIndex((prevIndex) => (prevIndex - 1 + images.length / itemsPerRow) % (images.length / itemsPerRow));
            setFadeOutIndex(null);
            setTimeout(() => setIsAnimating(false), BUTTON_DELAY);
          }, FADE_OUT_DURATION);
        }
      }, i * FADE_DELAY);
    });
  };

  return (
    <div className="w-full flex justify-center relative gap-section">
      <div className="relative w-11/12 h-64 md:h-80 lg:h-96">
        {[...Array(Math.ceil(images.length / itemsPerRow))].map((_, index) => (
          <div
            key={index}
            className={`absolute inset-0 grid grid-cols-${itemsPerRow} grid-row-1 gap-4 transition-opacity duration-${FADE_OUT_DURATION} ${currentIndex === index ? 'opacity-100' : fadeOutIndex === index ? 'opacity-0' : 'opacity-0'}`}
          >
            {[...Array(itemsPerRow)].map((_, i) => (
              <div
                key={i}
                className="w-full aspect-square bg-gray-200 overflow-hidden rounded-lg transition-opacity transform"
                style={{ 
                  transition: `opacity ${FADE_IN_DURATION}ms ease-in-out, transform ${SCALE_DURATION}ms ease-in-out`,
                  transitionDelay: fadeOutIndex === index ? `${i * FADE_DELAY}ms` : `${i * FADE_DELAY}ms`, 
                  opacity: fadeOutIndex === index ? 0 : currentIndex === index ? 1 : 0,
                  transform: fadeOutIndex === index ? 'scale(0.8)' : currentIndex === index ? 'scale(1)' : 'scale(0.8)'
                }}
              >
                <img 
                  src={images[index * itemsPerRow + i]} 
                  alt={`Slide ${index + 1}`} 
                  className="w-full h-full object-cover transition-opacity transform"
                  style={{ transition: `opacity ${FADE_IN_DURATION}ms ease-in-out, transform ${SCALE_DURATION}ms ease-in-out`, transitionDelay: fadeOutIndex === index ? `${i * FADE_DELAY}ms` : `${i * FADE_DELAY}ms`, opacity: fadeOutIndex === index ? 0 : currentIndex === index ? 1 : 0, transform: fadeOutIndex === index ? 'scale(0.8)' : currentIndex === index ? 'scale(1)' : 'scale(0.8)' }}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
      <button onClick={handlePrevSlide} disabled={isAnimating} className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-gray-700 text-white px-3 py-2 md:px-4 md:py-2 rounded-full">❮</button>
      <button onClick={handleNextSlide} disabled={isAnimating} className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-gray-700 text-white px-3 py-2 md:px-4 md:py-2 rounded-full">❯</button>
    </div>
  );
}

