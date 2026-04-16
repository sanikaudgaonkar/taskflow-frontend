import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function OAuth2Callback() {
    const navigate = useNavigate();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token');
        const name = params.get('name');
        const email = params.get('email');

        if (token) {
            localStorage.setItem('token', token);
            localStorage.setItem('name', name);
            localStorage.setItem('email', email);
            navigate('/dashboard');
        } else {
            navigate('/login?error=true');
        }
    }, []);

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            fontFamily: "'Inter', sans-serif",
        }}>
            <div style={{ textAlign: 'center' }}>
                <div style={{
                    width: '40px', height: '40px',
                    border: '3px solid #e2e8f0',
                    borderTop: '3px solid #4f46e5',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                    margin: '0 auto 16px',
                }}/>
                <p style={{ color: '#64748b', fontSize: '14px' }}>
                    Signing you in...
                </p>
            </div>
        </div>
    );
}

export default OAuth2Callback;