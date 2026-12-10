import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './page/Login.jsx';
import SignUp from './page/SignUp.jsx';
import './index.css';

const path = window.location.pathname.replace(/\/+$/, '') || '/';
const hasAuthToken = Boolean(localStorage.getItem('pulseworks_token'));
const page = path === '/login'
    ? <Login />
    : path === '/signup'
        ? <SignUp />
        : hasAuthToken
            ? <ProtectedRoute><App /></ProtectedRoute>
            : <Login />;

createRoot(document.getElementById('root')).render(
    <React.StrictMode>{page}</React.StrictMode>
);
