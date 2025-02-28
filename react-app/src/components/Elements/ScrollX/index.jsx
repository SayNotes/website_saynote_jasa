import { useRef, useState, useEffect } from "react";
import { PlayIcon } from "@heroicons/react/24/solid";

const ScrollX = ({ children, classname }) => {
    const listRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [showButtons, setShowButtons] = useState(false);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    
    // Function to check if scrolling is possible and in which directions
    const checkScrollability = () => {
        if (listRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = listRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
        }
    };

    // Handle scroll buttons
    const handleScrollLeft = () => {
        if (listRef.current) {
            const scrollAmount = listRef.current.clientWidth * 0.5;
            listRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        }
    };

    const handleScrollRight = () => {
        if (listRef.current) {
            const scrollAmount = listRef.current.clientWidth * 0.5;
            listRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    // Touch/mouse drag functionality
    const startDrag = (e) => {
        setIsDragging(true);
        listRef.current.classList.add("scroll-auto");
        const clientX = e.clientX || e.touches[0].clientX;
        setStartX(clientX);
    };

    const drag = (e) => {
        if (!isDragging) return;
        const clientX = e.clientX || e.touches[0].clientX;
        const diffX = startX - clientX;
        listRef.current.scrollLeft += diffX;
        setStartX(clientX);
    };

    const stopDrag = () => {
        setIsDragging(false);
        listRef.current.classList.remove("scroll-auto");
    };

    // Check if we're on mobile or desktop
    useEffect(() => {
        const checkDevice = () => {
            // Common breakpoint for mobile vs desktop (768px)
            setShowButtons(window.innerWidth >= 768);
        };
        
        // Initial check
        checkDevice();
        checkScrollability();
        
        // Re-check on resize
        window.addEventListener('resize', checkDevice);
        
        return () => {
            window.removeEventListener('resize', checkDevice);
        };
    }, []);

    // Touch and mouse events
    useEffect(() => {
        const current = listRef.current;
        if (current) {
            current.addEventListener("mousedown", startDrag);
            current.addEventListener("mousemove", drag);
            document.addEventListener("mouseup", stopDrag);
            current.addEventListener("touchstart", startDrag);
            current.addEventListener("touchmove", drag);
            document.addEventListener("touchend", stopDrag);
            
            // Listen for scroll events to update button visibility
            current.addEventListener("scroll", checkScrollability);
            
            // Check initial scroll state
            checkScrollability();
        }
        
        // Cleanup event listeners
        return () => {
            if (current) {
                current.removeEventListener("mousedown", startDrag);
                current.removeEventListener("mousemove", drag);
                document.removeEventListener("mouseup", stopDrag);
                current.removeEventListener("touchstart", startDrag);
                current.removeEventListener("touchmove", drag);
                document.removeEventListener("touchend", stopDrag);
                current.removeEventListener("scroll", checkScrollability);
            }
        };
    }, [isDragging, startX]);

    return (
        <div className="relative group">
            {showButtons && (
                <>
                    {canScrollLeft && (
                        <button 
                            onClick={handleScrollLeft}
                            className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/70 hover:bg-white hover:scale-125 duration-100 shadow-lg shadow-teal-700/40 rounded-full p-2"
                            aria-label="Scroll left"
                        >
                            <PlayIcon className="h-4 text-teal-700 rotate-180" />
                        </button>
                    )}
                    
                    {canScrollRight && (
                        <button 
                            onClick={handleScrollRight}
                            className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/70 hover:bg-white hover:scale-125 duration-100 shadow-lg shadow-teal-700/40 rounded-full p-2"
                            aria-label="Scroll right"
                        >
                            <PlayIcon className="h-4 text-teal-700" />
                        </button>
                    )}
                </>
            )}
            
            <div 
                ref={listRef} 
                className={`${classname}`} 
                onScroll={checkScrollability}
            >
                {children}
            </div>
        </div>
    );
};

export default ScrollX;