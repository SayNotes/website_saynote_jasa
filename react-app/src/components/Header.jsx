export default function Header() {
    return (
        <nav
            id="nav"
            className="fixed w-full p-4 flex justify-center items-center bg-teal-700 flex-col"
        >
            <ul className="w-11/12 flex justify-between items-center gap-8">
                <a className="nav-logo" href="#">

                    <img
                        className="h-5 img-logo after:block"
                        src="../src/assets/icons/logo.png"
                        alt="Shopping Cart"
                    />
                </a>

                {/* List item menu */}
                <li className="hidden text-slate-100 gap-2 text-sm sm:flex capitalize">
                    <a href="#" className="hover-navbar">
                    promo
                    </a>
                    <a href="#" className="hover-navbar">
                    testimoni
                    </a>
                    <a href="#" className="hover-navbar">
                    kontak
                    </a>
                </li>

                {/* Link ke keranjang belanja */}
                <a className="nav-bag relative" href="#">
                    <h1 className="text-xs bg-red-600 text-slate-50 px-1 rounded-full absolute -right-3 -top-1 opacity-80">99</h1>
                    <img
                        className="h-6 img-logo"
                        src="../src/assets/icons/cart_shop_white.png"
                        alt="Shopping Cart"
                    />
                </a>
            </ul>
        </nav>
    );
}
