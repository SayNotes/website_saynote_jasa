import { useState, useEffect } from 'react';

const images = Array.from({ length: 12 }, (_, i) => `https://picsum.photos/800/450?random=${i + 1}`);

const FADE_DURATION = 500;
const SCALE_DURATION = 300;
const FADE_DELAY = 100;

export default function CarouselFade() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [itemsPerRow, setItemsPerRow] = useState(5);

  useEffect(() => {
    const updateItemsPerRow = () => {
      const width = window.innerWidth;
      setItemsPerRow(width < 480 ? 2 : width < 720 ? 3 : 5);
    };

    updateItemsPerRow();
    window.addEventListener('resize', updateItemsPerRow);
    return () => window.removeEventListener('resize', updateItemsPerRow);
  }, []);

  const getImagesForIndex = (index) => {
    return Array.from({ length: itemsPerRow }, (_, i) => images[(index * itemsPerRow + i) % images.length]);
  };

  const changeSlide = (direction) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setPrevIndex(currentIndex);

    setTimeout(() => {
      setCurrentIndex((prevIndex) =>
        direction === "next"
          ? (prevIndex + 1) % Math.ceil(images.length / itemsPerRow)
          : prevIndex === 0
          ? Math.ceil(images.length / itemsPerRow) - 1
          : prevIndex - 1
      );

      setTimeout(() => {
        setPrevIndex(null);
        setIsAnimating(false);
      }, FADE_DURATION);
    }, FADE_DURATION);
  };

  return (
    <div className="w-full flex justify-center relative gap-4">
      <div className="relative w-11/12 h-64 md:h-80 lg:h-96 overflow-hidden">
        {/* Layer untuk gambar sebelumnya (agar tidak blink) */}
        {prevIndex !== null && (
          <div
            className="absolute inset-0 grid gap-4"
            style={{
              gridTemplateColumns: `repeat(${itemsPerRow}, minmax(0, 1fr))`,
              transition: `opacity ${FADE_DURATION}ms ease-in-out`,
              opacity: 0.5,
            }}
          >
            {getImagesForIndex(prevIndex).map((image, i) => (
              <div key={i} className="w-full aspect-square bg-gray-200 overflow-hidden rounded-lg">
                <img src={image} alt="Previous Slide" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}

        {/* Layer untuk gambar yang sedang aktif */}
        <div
          className="absolute inset-0 grid gap-4"
          style={{
            gridTemplateColumns: `repeat(${itemsPerRow}, minmax(0, 1fr))`,
            transition: `opacity ${FADE_DURATION}ms ease-in-out`,
            opacity: 1,
          }}
        >
          {getImagesForIndex(currentIndex).map((image, i) => (
            <div
              key={i}
              className="w-full aspect-square bg-gray-200 overflow-hidden rounded-lg"
              style={{
                transition: `transform ${SCALE_DURATION}ms ease-in-out`,
                transform: prevIndex !== null ? 'scale(0.95)' : 'scale(1)',
              }}
            >
              <img src={image} alt={`Slide ${i + 1}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>

      {/* Tombol Navigasi */}
      <button
        onClick={() => changeSlide("prev")}
        disabled={isAnimating}
        className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-gray-700 text-white px-3 py-2 md:px-4 md:py-2 rounded-full hover:bg-gray-600 transition-colors"
      >
        ❮
      </button>
      <button
        onClick={() => changeSlide("next")}
        disabled={isAnimating}
        className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-gray-700 text-white px-3 py-2 md:px-4 md:py-2 rounded-full hover:bg-gray-600 transition-colors"
      >
        ❯
      </button>
    </div>
  );
}
