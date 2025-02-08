import { useRef, useState, useEffect } from "react";

const ScrollX = ({ children, scrollXOn, classname }) => {
    const listRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);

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

    useEffect(() => {
        const current = listRef.current;

        if (current) {
            current.addEventListener("mousedown", startDrag);
            current.addEventListener("mousemove", drag);
            document.addEventListener("mouseup", stopDrag);

            current.addEventListener("touchstart", startDrag);
            current.addEventListener("touchmove", drag);
            document.addEventListener("touchend", stopDrag);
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
            }
        };
    }, [isDragging, startX]);

    return (
        <div ref={listRef} className={`${classname} ${scrollXOn}`}>
            {children}
        </div>
    );
};

export default ScrollX;
