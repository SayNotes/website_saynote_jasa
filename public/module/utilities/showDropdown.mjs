
// Module ini berfungsi sebagai unhide pada element yang ditarget

export function toggleDropdown(buttonId, targetId) {
    const button = document.getElementById(buttonId);
    const target = document.getElementById(targetId);

    button.addEventListener("click", function () {
        target.classList.toggle("hidden");
    });
}

const hambugerMenu = new toggleDropdown("hambuger-menu", "dropdown")