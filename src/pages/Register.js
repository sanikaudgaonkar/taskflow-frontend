import React, { useState } from 'react';
import API from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await API.post('/api/auth/register', { name, email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('name', res.data.name);
            localStorage.setItem('email', res.data.email);
            navigate('/boards');
        } catch (err) {
            setError('Registration failed. Email may already be in use.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.left}>
                <div style={styles.leftContent}>
                    <div style={styles.brand}>
                        <div style={styles.brandIcon}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                                <rect x="3" y="3" width="7" height="18" rx="2" fill="white"/>
                                <rect x="14" y="3" width="7" height="11" rx="2" fill="white" opacity="0.7"/>
                            </svg>
                        </div>
                        <span style={styles.brandName}>TaskFlow</span>
                    </div>
                    <h1 style={styles.headline}>
                        Your workflow,<br />
                        <span style={styles.headlineAccent}>supercharged.</span>
                    </h1>
                    <p style={styles.subtext}>
                        Join thousands of teams who use TaskFlow to
                        deliver projects faster and smarter.
                    </p>
                </div>
            </div>

            <div style={styles.right}>
                <div style={styles.card}>
                    <h2 style={styles.title}>Create account</h2>
                    <p style={styles.subtitle}>Start for free, no credit card needed</p>

                    {error && <div style={styles.errorBox}>{error}</div>}

                    <form onSubmit={handleRegister}>
                        <div style={styles.field}>
                            <label style={styles.label}>Full name</label>
                            <input style={styles.input} type="text" placeholder="John Doe"
                                value={name} onChange={e => setName(e.target.value)} required/>
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>Email</label>
                            <input style={styles.input} type="email" placeholder="you@example.com"
                                value={email} onChange={e => setEmail(e.target.value)} required/>
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>Password</label>
                            <input style={styles.input} type="password" placeholder="••••••••"
                                value={password} onChange={e => setPassword(e.target.value)} required/>
                        </div>
                        <button style={{...styles.button, opacity: loading ? 0.7 : 1}}
                            type="submit" disabled={loading}>
                            {loading ? 'Creating account...' : 'Create account →'}
                        </button>
                    </form>

                    <p style={styles.loginText}>
                        Already have an account?{' '}
                        <Link to="/login" style={styles.loginLink}>Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: { display: 'flex', minHeight: '100vh' },
    left: {
        flex: 1.2,
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
        padding: '48px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
    },
    leftContent: {},
    brand: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '64px' },
    brandIcon: {
        width: '40px', height: '40px',
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: '12px', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
    },
    brandName: { fontSize: '20px', fontWeight: '700', color: 'white' },
    headline: {
        fontSize: '48px', fontWeight: '800',
        color: 'white', lineHeight: '1.15',
        marginBottom: '20px', letterSpacing: '-1px',
    },
    headlineAccent: {
        background: 'linear-gradient(90deg, #a78bfa, #60a5fa)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
    },
    subtext: {
        fontSize: '16px', color: 'rgba(255,255,255,0.65)',
        lineHeight: '1.7', maxWidth: '380px',
    },
    right: {
        flex: 1, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        padding: '40px', backgroundColor: '#f8f9fc',
    },
    card: {
        backgroundColor: 'white', padding: '48px',
        borderRadius: '20px', width: '100%',
        maxWidth: '400px', boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
    },
    title: { fontSize: '26px', fontWeight: '800', color: '#111827', margin: '0 0 6px', letterSpacing: '-0.5px' },
    subtitle: { color: '#9ca3af', fontSize: '14px', marginBottom: '28px' },
    errorBox: {
        backgroundColor: '#fff1f2', color: '#e11d48',
        padding: '12px 16px', borderRadius: '10px',
        marginBottom: '20px', fontSize: '13px',
        border: '1px solid #fecdd3',
    },
    field: { marginBottom: '18px' },
    label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' },
    input: {
        width: '100%', padding: '11px 14px',
        borderRadius: '10px', border: '1.5px solid #e5e7eb',
        fontSize: '14px', outline: 'none',
        boxSizing: 'border-box', color: '#111827',
    },
    button: {
        width: '100%', padding: '13px',
        background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
        color: 'white', border: 'none',
        borderRadius: '10px', fontSize: '15px',
        fontWeight: '600', cursor: 'pointer', marginTop: '4px',
        boxShadow: '0 4px 12px rgba(79,70,229,0.35)',
    },
    loginText: { textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#6b7280' },
    loginLink: { color: '#4f46e5', fontWeight: '600', textDecoration: 'none' },
};

export default Register;