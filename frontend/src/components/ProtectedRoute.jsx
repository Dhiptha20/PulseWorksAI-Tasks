import { useEffect } from 'react';

function ProtectedRoute({ children }) {
    const isAuthenticated = Boolean(localStorage.getItem('pulseworks_token'));

    useEffect(() => {
        if (!isAuthenticated) {
            window.location.replace('/login');
        }
    }, [isAuthenticated]);

    if (!isAuthenticated) {
        return null;
    }

    return children;
}

export default ProtectedRoute;
