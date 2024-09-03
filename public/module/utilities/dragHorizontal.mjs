
// Module ini berfungsi sebagai pengubah list item menjadi scrolling
// Scrolling (Dimana element yang melebihi muatan akan tetap dapat ditampilkan melaui interaksi scroll)

export class ScrollX {
    constructor(elementClass) {
        this.listCategory = document.getElementsByClassName(elementClass);
        this.isDragging = false;
        this.startX = 0;

        for (let i = 0; i < this.listCategory.length; i++) {
            this.listCategory[i].addEventListener("mousedown", this.startDrag.bind(this));
            this.listCategory[i].addEventListener("mousemove", this.drag.bind(this));
            document.addEventListener("mouseup", this.stopDrag.bind(this));

            this.listCategory[i].addEventListener("touchstart", this.startDrag.bind(this));
            this.listCategory[i].addEventListener("touchmove", this.drag.bind(this));
            document.addEventListener("touchend", this.stopDrag.bind(this));
        }
    }

    startDrag(e) {
        this.isDragging = true;
        e.currentTarget.classList.add("scroll-auto");
        this.startX = e.clientX || e.touches[0].clientX;
    }

    drag(e) {
        if (!this.isDragging) return;
        const currentX = e.clientX || e.touches[0].clientX;
        const diffX = this.startX - currentX;
        e.currentTarget.scrollLeft += diffX;
        this.startX = currentX;
    }

    stopDrag() {
        this.isDragging = false;
        for (let i = 0; i < this.listCategory.length; i++) {
            this.listCategory[i].classList.remove("scroll-auto");
        }
    }
}


const ScrollXCategory = new ScrollX("list-category");
const ScrollXCart = new ScrollX("list-card");