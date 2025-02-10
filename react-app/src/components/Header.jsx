export default function Header() {
    return (
        <nav className="fixed z-50 w-full py-4 flex justify-center items-center bg-teal-700 flex-col">
            <ul className="w-11/12 flex justify-between items-center gap-8">
                <a className="nav-logo " href="#">
                    <img
                        className="h-4"
                        src="../src/assets/icons/logo.png"
                        alt="Shopping Cart"
                    />
                </a>

                <li className="hidden sm:flex gap-2 text-sm text-slate-100">
                    <a href="#" className="hover-navbar">Promo</a>
                    <a href="#" className="hover-navbar">Testimoni</a>
                    <a href="#" className="hover-navbar">Kontak</a>
                </li>

                <a className="nav-bag relative mr-4" href="/cart">
                    <h1 className="text-xs bg-red-600 text-slate-50 px-1 rounded-full absolute -right-3 -top-1 opacity-80">99</h1>
                    <img
                        className="h-6"
                        src="../src/assets/icons/cart_shop_white.png"
                        alt="Shopping Cart"
                    />
                </a>
            </ul>
        </nav>
    );
}

