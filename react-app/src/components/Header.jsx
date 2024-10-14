export default function Header() {
    return (
        <nav
            id="nav"
            className="fixed w-full p-4 flex justify-center items-center bg-teal-700 flex-col"
        >
            <ul className="w-11/12 flex justify-between items-center gap-8 ">
                <a className="nav-logo" href="#">
                    <img
                        className="h-5 img-logo"
                        src="../src/assets/icons/logo.png"
                        alt="Shopping Cart"
                    />
                </a>

                {/* List item menu */}
                <li className="hidden text-slate-100 gap-4 text-sm">
                    <a href="#" className="hover-navbar">
                        PROMO
                    </a>
                    <a href="#" className="hover-navbar">
                        TESTIMONI
                    </a>
                    <a href="#" className="hover-navbar">
                        ABOUT
                    </a>
                    <a href="#" className="hover-navbar">
                        CONTACT
                    </a>
                </li>

                {/* Link ke keranjang belanja */}
                <a className="nav-bag" href="#">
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
