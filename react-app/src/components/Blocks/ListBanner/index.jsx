import { useState, useEffect, useCallback, useMemo } from "react";
import { PlayIcon, PauseIcon } from "@heroicons/react/24/solid";

const ListBanner = () => {

    const DelaySlide = 5000

    const images = useMemo(
        () => [
            {
                id: 1,
                url: "https://picsum.photos/1280/720?random=1",
                alt: "Dragonslayer Ornstein",
            },
            {
                id: 2,
                url: "https://picsum.photos/1280/720?random=3",
                alt: "Solaire of Astora",
            },
            {
                id: 3,
                url: "https://picsum.photos/1280/720?random=7",
                alt: "Gwyndolin",
            },
            {
                id: 4,
                url: "https://picsum.photos/1280/720?random=8",
                alt: "Laurentius of the Great Swamp Lorem ipsum dolor sit amet.",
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
        (index) => {
            let dotIndex;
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
        (newIndex) => {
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
        (index) => {
            if (!isTransitioning) {
                handleSlideChange(index + 1);
            }
        },
        [isTransitioning, handleSlideChange]
    );

    useEffect(() => {
        let progressInterval;
        if (isAutoPlaying && !isTransitioning) {
            const startTime = Date.now();
            progressInterval = setInterval(() => {
                const elapsed = Date.now() - startTime;
                const newProgress = (elapsed / DelaySlide) * 100;
                // console.log(newProgress);
                if (newProgress >= 100) {
                    setProgress(0);
                    clearInterval(progressInterval);
                } else {
                    setProgress(newProgress);
                }
            }, 8);
        }
        return () => clearInterval(progressInterval);
    }, [isAutoPlaying, currentIndex, isTransitioning]);

    useEffect(() => {
        let interval;
        if (isAutoPlaying) {
            interval = setInterval(nextSlide, DelaySlide);
        }
        return () => clearInterval(interval);
    }, [isAutoPlaying, nextSlide]);

    const NavigationDots = useMemo(
        () => (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 flex-wrap w-full justify-center">
                {images.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`w-2 h-2 rounded-full ${
                            activeDotIndex === index
                                ? "bg-teal-100 px-2"
                                : "bg-white/60"
                        }`}
                    />
                ))}
            </div>
        ),
        [images, activeDotIndex, goToSlide]
    );

    const NavigationButtons = useMemo(
        () => (
            <>
                <button
                    onClick={prevSlide}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 hover:scale-125 rounded-full shadow-lg transition-all duration-100"
                >
                    <PlayIcon className="h-4 rotate-180 text-teal-700" />
                </button>
                <button
                    onClick={nextSlide}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 hover:scale-125 rounded-full shadow-lg transition-all duration-100"
                >
                    <PlayIcon className="h-4 text-teal-700" />
                </button>
            </>
        ),
        [prevSlide, nextSlide]
    );

    const ProgressBar = (
        <div className="absolute bottom-1 left-0 w-full px-4">
            <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden">
                <div
                    className="h-full bg-teal-100 rounded-full transition-all duration-100"
                    style={{
                        width: `${progress}%`,
                        transition: isAutoPlaying
                            ? "width 10ms linear"
                            : "none",
                    }}
                />
            </div>
        </div>
    );

    return (
        <div className="flex justify-center pt-20 gap-section">
            <div className="relative w-11/12">
                <div className="relative w-full aspect-video overflow-hidden rounded-lg">
                    <div
                        className="flex h-full will-change-transform"
                        style={{
                            transform: `translateX(-${currentIndex * 100}%)`,
                            transition: isTransitioning
                                ? "transform 500ms ease-in-out"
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
                            </div>
                        ))}
                    </div>

                    {NavigationButtons}
                    {NavigationDots}
                    {ProgressBar}
                        
                    <button
                        onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                        className="absolute bottom-4 right-4 bg-white/80 hover:bg-white rounded-full p-1 shadow-lg transition-colors"
                        aria-label="Toggle autoplay"
                    >
                        {isAutoPlaying ? (
                            <PauseIcon className="h-4 text-teal-700" />
                        ) : (
                            <PlayIcon className="h-4 text-teal-700" />
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ListBanner;
