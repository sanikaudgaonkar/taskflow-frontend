import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Boards from './pages/Boards';
import BoardDetail from './pages/BoardDetail';
import Dashboard from './pages/Dashboard';
import OAuth2Callback from './pages/OAuth2Callback';

// Protect authenticated routes
const ProtectedRoute = ({ children }) => {
    const isLoggedIn = !!localStorage.getItem('token');
    return isLoggedIn ? children : <Navigate to="/login" replace />;
};

// Prevent authenticated users from accessing login/register
const PublicRoute = ({ children }) => {
    const isLoggedIn = !!localStorage.getItem('token');
    return !isLoggedIn ? children : <Navigate to="/dashboard" replace />;
};

function App() {
    const isLoggedIn = !!localStorage.getItem('token');

    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />
                <Route path="/oauth2/callback" element={<OAuth2Callback />} />
                <Route
                    path="/register"
                    element={
                        <PublicRoute>
                            <Register />
                        </PublicRoute>
                    }
                />

                {/* Protected Routes */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/boards"
                    element={
                        <ProtectedRoute>
                            <Boards />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/boards/:boardId"
                    element={
                        <ProtectedRoute>
                            <BoardDetail />
                        </ProtectedRoute>
                    }
                />

                {/* Default Route */}
                <Route
                    path="/"
                    element={
                        isLoggedIn
                            ? <Navigate to="/dashboard" replace />
                            : <Navigate to="/login" replace />
                    }
                />

                {/* Catch-all Route */}
                <Route
                    path="*"
                    element={
                        isLoggedIn
                            ? <Navigate to="/dashboard" replace />
                            : <Navigate to="/login" replace />
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;