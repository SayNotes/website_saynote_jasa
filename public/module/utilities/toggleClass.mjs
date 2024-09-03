
// Module ini berfungsi sebagai Swicthing Class yang dapat diterapkan pada berbagai elemen.

export class OptionCategoryButton {
    constructor(buttonElement, arg1, arg2) {
        this.buttonElements = document.getElementsByClassName(buttonElement);

        this.buttonElements.forEach(button => {
            button.addEventListener("click", () => {
                button.classList.toggle(arg2);
                button.classList.toggle(arg1);
            });
        });
    }
}

const category = new OptionCategoryButton("option-button", "btn-off", "btn-on");