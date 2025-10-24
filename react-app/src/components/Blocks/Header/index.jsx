import { Link, useLocation } from "react-router-dom";
import { MagnifyingGlassIcon, XMarkIcon, ShoppingCartIcon, HomeIcon, UserCircleIcon } from "@heroicons/react/24/solid";
import { useState } from "react";
import PropTypes from "prop-types";

const icons = {
    search: MagnifyingGlassIcon,
    close: XMarkIcon,
    cart: ShoppingCartIcon,
    home: HomeIcon,
    profile: UserCircleIcon,
};

export default function Header({ linked = "/", iconName = "cart" }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const handleSearchChange = (event) => setSearchQuery(event.target.value);
    const toggleSearch = () => setIsSearchOpen(!isSearchOpen);

    const IconComponent = icons[iconName] || ShoppingCartIcon;

    return (
        <nav className="fixed top-0 z-50 left-0 w-full bg-slate-800 p-4 shadow-md">
            <div className="flex justify-between items-center w-11/12 mx-auto">

                <div className="flex items-center gap-2">
                    <Link to="/login" className="text-white">
                        <UserCircleIcon className="h-7 w-7" />
                    </Link>
                    <Link to="/home" className="nav-logo">
                        <img className="ml-1 h-4" src="/images/logo.png" alt="Logo" />
                    </Link>
                </div>

                <div className="relative hidden w-1/3 sm:flex">
                    <input
                        type="text"
                        placeholder="Cari produk..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="w-full px-4 py-2 text-sm bg-white rounded-full shadow-md focus:outline-none focus:ring-2 focus:ring-teal-300 transition-all"
                    />
                    <MagnifyingGlassIcon className="h-5 absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />
                </div>
                

                <div className="flex items-center gap-4">
                    <button onClick={toggleSearch} className="sm:hidden text-white">
                        <MagnifyingGlassIcon className="h-6 w-6" />
                    </button>
                    <Link to={linked} className="relative text-white">
                        <IconComponent className="h-6 w-6 text-white" />
                    </Link>
                </div>
            </div>

            <div
                className={`fixed top-0 left-0 w-full bg-white shadow-md transition-transform ${
                    isSearchOpen ? "translate-y-0" : "-translate-y-full"
                } sm:hidden flex items-center px-4 py-3`}
            >
                <MagnifyingGlassIcon className="h-6 w-6 text-gray-500 mr-3 flex-shrink-0" />
                <input
                    type="text"
                    placeholder="Mau cari apa kak..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="flex-1 px-3 py-2 border-b border-gray-300 focus:outline-none focus:border-teal-500 transition-all font-poppins-regular text-xs"
                />
                <button onClick={toggleSearch} className="ml-3">
                    <XMarkIcon className="h-6 w-6 text-gray-500" />
                </button>
            </div>
        </nav>
    );
}

Header.propTypes = {
    linked: PropTypes.string,
    iconName: PropTypes.string,
};
