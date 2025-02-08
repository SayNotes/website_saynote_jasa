import { Link } from "react-router-dom";
import { ShoppingCartIcon, HomeIcon } from "@heroicons/react/24/solid";

export default function Header(props) {
    const { icon, linked } = props;
    return (
        <nav className="fixed z-50 w-full p-4 flex justify-center items-center bg-teal-700 flex-col">
            <ul className="w-11/12 flex justify-between items-center gap-8">
                {/* Logo */}
                <Link className="nav-logo" to="/">
                    <img
                        className="h-5"
                        src="/assets/icons/logo.png"
                        alt="Shopping Cart"
                    />
                </Link>

                {/* Menu Navigasi */}
                <li className=" sm:flex gap-2">
                    <Link to="#">
                        
                    </Link>
                    <Link to="#">
                        
                    </Link>
                </li>

                {/* Tombol Navigasi Dinamis */}
                <Link className="nav-bag relative" to={linked}>
                    {icon}
                </Link>
            </ul>
        </nav>
    );
}
