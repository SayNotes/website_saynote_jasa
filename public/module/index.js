window.addEventListener("DOMContentLoaded", function() {
    const navbarHeight = document.getElementById("nav").offsetHeight;
    document.getElementById("banner").style.paddingTop = navbarHeight + "px";
});

document.getElementById("hambuger-menu").addEventListener("click", function() {
    const dropdown = document.getElementById("dropdown");
    dropdown.classList.toggle("hidden");
});

class DragScrollX {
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

class Formatter {
    constructor(elementClass) {
        this.priceList = document.getElementsByClassName(elementClass);

        const formatCurrency = (number) => {
            const formattedNumber = number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
            return formattedNumber;
        };

        Array.from(this.priceList).forEach((item) => {
            let rawIntegerValue = item.textContent.trim();
            let integerValue = parseInt(rawIntegerValue);
            let formattedValue = formatCurrency(integerValue);
            item.textContent = formattedValue;
        });
    }
}

const DragScrollXCategory = new DragScrollX("list-category");
const DragScrollXCart = new DragScrollX("list-card");
const formatPrice = new Formatter('price-item');



const prevButton = document.querySelector('[data-carousel-prev]');
const nextButton = document.querySelector('[data-carousel-next]');

let isButtonDisabled = false;

function disableButton(button) {
    isButtonDisabled = true;
    button.setAttribute('disabled', 'true');
    setTimeout(() => {
        isButtonDisabled = false;
        button.removeAttribute('disabled');
    }, 1000);
}

function handleClick(button) {
    if (!isButtonDisabled) {
        disableButton(button);
    }
}

prevButton.addEventListener('click', () => handleClick(prevButton));
nextButton.addEventListener('click', () => handleClick(nextButton));


const imgCarousel = document.getElementsByClassName('carousel');
const dotCarousel = document.getElementById('dot-carousel');

for (let i = 0; i < imgCarousel.length; i++) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "dot-carousel";
    button.setAttribute("aria-current", "false");
    button.setAttribute("aria-label", `Slide ${i + 1}`);
    button.setAttribute("data-carousel-slide-to", i.toString());
    button.style.pointerEvent = 'none';
    dotCarousel.appendChild(button);
}

const btnArray = Array.from(document.getElementsByClassName('option-category'));

btnArray.forEach(btn => {
    btn.addEventListener("click", function() {
        this.classList.toggle("btn-on");
        this.classList.toggle("btn-off");
    });
});


    document.addEventListener('DOMContentLoaded', function() {
        const btnAddBags = document.querySelectorAll('.btn-add-bag');
        const notifBag = document.getElementById('notif-bag');
        const nameCarts = document.getElementsByClassName('name-card');
        const nameProduct = document.getElementById('name-notif');
    
        btnAddBags.forEach(function(btn, index) {
            btn.addEventListener('click', function() {
                nameProduct.textContent = nameCarts[index].textContent;
                notifBag.classList.remove('hidden');
                notifBag.classList.add('animate-fadeOut');
    
                setTimeout(function() {
                    notifBag.classList.remove('animate-fadeOut');
                    notifBag.classList.add('hidden');
                }, 2000);
            });
        });
    });
    


