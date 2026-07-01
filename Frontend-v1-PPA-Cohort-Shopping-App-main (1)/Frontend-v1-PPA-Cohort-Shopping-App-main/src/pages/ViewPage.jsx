import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { LoadingSkeleton } from "../components/ui/LoadingSkeleton";
import { Button } from "../components/ui/Button";
import { useAuthContext } from "../context/AppContext";
import { ClipLoader } from "react-spinners";

const ViewPage = () => {
    console.log("re-rendered -- ViewPage");
    const [loading, setLoading] = useState(false);
    const [productInfo, setProductInfo] = useState({});
    const { isLoggedIn, addToCart, cart, updatingCartState, removeFromCart } = useAuthContext();
    const { productId } = useParams();
    const navigate = useNavigate();

    const getProductInfo = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/products/view/${productId}`, {
                method: "GET",
                credentials: "include",
            });

            const result = await response.json();

            setProductInfo(result.data.product);
        } catch (err) {
            alert("Cannot get products", err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getProductInfo();
    }, [productId]);

    const handleAddToCart = () => {
        if (isLoggedIn) {
            // add to cart logic
            addToCart(productInfo._id);
        } else {
            // redirect him to login page
            navigate("/login");
        }
    };

    const handleRemoveFromCart = () => {
        if (isLoggedIn) {
            // add to cart logic
            removeFromCart(productInfo._id);
        } else {
            // redirect him to login page
            navigate("/login");
        }
    };

    // AI Product Summarizer
    const [aiLoading, setAiLoading] = useState(false);
    const [aiSummary, setAiSummary] = useState("");
    const [aiError, setAiError] = useState("");

    const summarizeProduct = async () => {
        try {
            setAiError("");
            setAiSummary("");
            setAiLoading(true);
            const payload = {
                title: productInfo?.title,
                description: productInfo?.description,
                specs: productInfo?.specs || Object.entries(productInfo || {}).map(([k, v]) => `${k}: ${String(v).slice(0, 100)}`),
            };
            const resp = await fetch(`/ai/summarize`, {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await resp.json();
            if (resp.ok && data?.isSuccess) {
                setAiSummary(data.data.summary);
            } else {
                setAiError(data?.message || "Unable to summarize product");
            }
        } catch (e) {
            setAiError(e.message);
        } finally {
            setAiLoading(false);
        }
    };

    const currentItem = cart.find((elem) => elem.product._id === productId);
    console.log("🟡 : currentItem:", currentItem);

    return (
        <div>
            {loading ? (
                <div className="w-100 h-75 rounded-xl m-auto">
                    <LoadingSkeleton className="h-full" />
                </div>
            ) : (
                <div>
                    <p className="text-center p-4 text-2xl">{productInfo.title}</p>
                    <p className="text-center p-4 text-2xl">Rs. {productInfo.price}</p>
                    <p className="text-center p-4 text-2xl">Quantity: {productInfo.quantity}</p>
                    <p className="text-center p-4 text-2xl">{productInfo.title}</p>
                    <div className="flex gap-6 flex-wrap items-center justify-center">
                        {productInfo.images?.map((imgUrl) => {
                            return <img src={imgUrl} className="h-50 w-50" />;
                        })}
                    </div>
                    {updatingCartState ? (
                        <ClipLoader />
                    ) : (
                        <div className="flex justify-center p-6">
                            {currentItem ? (
                                <>
                                    <div className="flex gap-3 items-center justify-center">
                                        <Button variant="outline-primary" onClick={handleRemoveFromCart}>
                                            -
                                        </Button>
                                        <p>{currentItem.cartQuantity}</p>
                                        <Button variant="outline-primary" onClick={handleAddToCart}>
                                            +
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <Button onClick={handleAddToCart}>Add To Cart</Button>
                            )}
                        </div>
                    )}
                    <div className="max-w-[800px] mx-auto p-4">
                        <div className="flex items-center justify-between">
                            <p className="text-xl font-semibold">AI Product Summary</p>
                            <Button disabled={aiLoading} onClick={summarizeProduct}>
                                {aiLoading ? "Summarizing..." : "Summarize"}
                            </Button>
                        </div>
                        {aiError && <p className="text-red-600 mt-2">{aiError}</p>}
                        {aiSummary && (
                            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-md whitespace-pre-wrap">
                                {aiSummary}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export { ViewPage };
