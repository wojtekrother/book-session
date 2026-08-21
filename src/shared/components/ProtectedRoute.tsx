import { Navigate, Outlet } from "react-router-dom";
import { useGetLoggedInUser } from "../../services/api/UserApiQuery";


export function ProtectedRoute() {
    const { data: user, isLoading } = useGetLoggedInUser();

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/user/login" replace />;
    }

    return <Outlet />;
}