import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { BeatLoader } from "react-spinners";

const LIMIT_PER_PAGE = 10;

const HomePage = () => {
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);
    const navigate = useNavigate();

    const getFeaturedProducts = async () => {
        try {
            setLoading(true);
            const url = `${import.meta.env.VITE_BACKEND_URL}/products/?limit=${LIMIT_PER_PAGE}&page=1`;
            const response = await fetch(url, {
                method: "GET",
                credentials: "include",
            });
            const result = await response.json();
            setProducts(result?.data?.products || []);
        } catch (err) {
            console.error("Failed to load products", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getFeaturedProducts();
    }, []);

    const handleViewProduct = (productId) => {
        navigate(`/view/${productId}`);
    };

    return (
        <div>
            <div className="p-4">
                <p className="text-center p-4 text-2xl">HomePage</p>
                {loading ? (
                    <div className="flex justify-center py-10">
                        <BeatLoader size={20} />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                        {products.map((elem) => (
                            <div
                                key={elem._id}
                                role="button"
                                onClick={() => handleViewProduct(elem._id)}
                                className="border-1 border-amber-900 rounded-lg p-4 hover:bg-white/40 cursor-pointer hover:scale-102 transition"
                            >
                                <div className="w-full h-40 flex items-center justify-center bg-white">
                                    <img src={elem.images?.[0]} className="max-h-40 object-contain" />
                                </div>
                                <div className="mt-3">
                                    <h3 className="text-lg font-bold text-orange-600 line-clamp-2">{elem.title}</h3>
                                    <p>Rs. {elem.price}</p>
                                    <p>In stock: {elem.quantity}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                {!loading && products.length === 0 && (
                    <div className="py-10">
                        <p className="text-yellow-700 text-xl font-bold text-center">No products to show</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export { HomePage };
