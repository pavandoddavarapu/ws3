import { Link, useNavigate, useSearchParams } from "react-router";
import { IoMenu } from "react-icons/io5";
import { useState } from "react";
import { Button } from "./ui/Button";
import { useAuthContext } from "../context/AppContext";

const Navbar = ({ searchBox = true }) => {
    console.log("re-rendered -- Navbar");
    const [query] = useSearchParams();
    const searchTextDefaultValue = query.get("text");

    const [searchText, setSearchText] = useState(searchTextDefaultValue || "");
    const navigate = useNavigate();
    const { isLoggedIn, handleLogout } = useAuthContext();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleSearch = () => {
        navigate(`/search?text=${searchText}`);
    };

    return (
        <div className="relative flex px-6 py-4 bg-amber-200 justify-between items-center">
            <div className="text-xl font-bold text-purple-800">My Shopping App</div>
            {searchBox && (
                <div className="flex gap-4 items-center">
                    {/* controlled input / component */}
                    <input
                        className="px-2 py-1 border-1 border-amber-900 rounded-lg"
                        value={searchText}
                        onChange={(e) => {
                            setSearchText(e.target.value);
                        }}
                    />
                    <button
                        onClick={handleSearch}
                        className="px-2 py-1 bg-amber-700 text-white rounded-lg cursor-pointer transition hover:bg-amber-800"
                    >
                        Search
                    </button>
                </div>
            )}
            <div className="flex gap-4 items-center">
                <Link to="/" className="text-blue-700 underline">
                    Home
                </Link>
                {isLoggedIn ? (
                    <Button onClick={handleLogout}>Logout</Button>
                ) : (
                    <Link to="/login" className="text-blue-700 underline">
                        Login
                    </Link>
                )}
                <div
                    className="p-[6px] border-1 border-transparent rounded-full bg-amber-700 text-white text-xl hover:border-1 hover:bg-transparent hover:text-amber-800 hover:border-amber-800 cursor-pointer"
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-label="Menu"
                >
                    <IoMenu />
                </div>
                {menuOpen && (
                    <div className="absolute right-4 top-[56px] bg-white border border-amber-300 rounded-md shadow-lg w-48 z-50">
                        <div className="flex flex-col">
                            <Link
                                to="/"
                                className="px-4 py-2 hover:bg-amber-50"
                                onClick={() => setMenuOpen(false)}
                            >
                                Home
                            </Link>
                            <Link
                                to="/search?text="
                                className="px-4 py-2 hover:bg-amber-50"
                                onClick={() => setMenuOpen(false)}
                            >
                                Search
                            </Link>
                            {isLoggedIn && (
                                <>
                                    <Link
                                        to="/orders"
                                        className="px-4 py-2 hover:bg-amber-50"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        Orders
                                    </Link>
                                    <Link
                                        to="/admin/products"
                                        className="px-4 py-2 hover:bg-amber-50"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        Admin Products
                                    </Link>
                                </>
                            )}
                            {!isLoggedIn ? (
                                <Link
                                    to="/login"
                                    className="px-4 py-2 hover:bg-amber-50"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    Login
                                </Link>
                            ) : (
                                <button
                                    className="text-left px-4 py-2 hover:bg-amber-50"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        handleLogout();
                                    }}
                                >
                                    Logout
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export { Navbar };
