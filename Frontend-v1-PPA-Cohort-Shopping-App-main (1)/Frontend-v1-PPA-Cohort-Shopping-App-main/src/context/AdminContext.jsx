import { createContext, useContext, useEffect, useState } from "react";
import { showErrorToast } from "../../utils/toastMessageHelper";

const AdminContext = createContext();

const AdminContextProvider = ({ children }) => {
    const [adminInfoLoading, setAdminInfoLoading] = useState(true);
    const [adminUser, setAdminUser] = useState({ isLoggedIn: false });
    const sharedValues = {
        adminInfoLoading,
        adminUser,
    };

    // DEMO TOGGLE: set in browser console to switch at any time
    // Enable bypass (UI-only): localStorage.setItem('bypassAdmin', 'true'); location.reload();
    // Disable bypass:          localStorage.removeItem('bypassAdmin'); location.reload();
    const isBypassEnabled = typeof window !== "undefined" && localStorage.getItem("bypassAdmin") === "true";

    const getLoggedInAdmin = async () => {
        // BYPASS PATH (for demo): do not call backend, just unlock admin UI
        if (isBypassEnabled) {
            setAdminUser({ isLoggedIn: true });
            setAdminInfoLoading(false);
            return;
        }

        // REAL CHECK PATH (backend-controlled)
        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/admins/me`, {
                method: "GET",
                credentials: "include",
            });

            if (response.status == 200) {
                setAdminUser({
                    isLoggedIn: true,
                });
            } else {
                showErrorToast("Permission denied! You are not an Admin!");
            }
        } catch (err) {
            showErrorToast(`Error during user validation: ${err.message}`);
        } finally {
            setAdminInfoLoading(false);
        }
    };

    useEffect(() => {
        getLoggedInAdmin();
    }, []);

    return <AdminContext value={sharedValues}>{children}</AdminContext>;
};

const useAdminContext = () => {
    return useContext(AdminContext);
};

// eslint-disable-next-line react-refresh/only-export-components
export { AdminContext, AdminContextProvider, useAdminContext };

