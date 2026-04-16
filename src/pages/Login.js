import React, { useState } from 'react';
import API from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await API.post('/api/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('name', res.data.name);
            localStorage.setItem('email', res.data.email);
            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError('Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.left}>
                <div style={styles.leftInner}>
                    <div style={styles.brand}>
                        <div style={styles.brandIcon}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                <rect x="3" y="3" width="7" height="18" rx="2" fill="white"/>
                                <rect x="14" y="3" width="7" height="11" rx="2" fill="white" opacity="0.7"/>
                            </svg>
                        </div>
                        <span style={styles.brandName}>TaskFlow</span>
                    </div>

                    <div style={styles.heroText}>
                        <h1 style={styles.headline}>
                            Manage projects<br />
                            <span style={styles.accent}>effortlessly.</span>
                        </h1>
                        <p style={styles.subtext}>
                            The modern way to organize work, track progress,
                            and ship projects on time.
                        </p>
                    </div>

                    <div style={styles.features}>
                        {[
                            { label: 'Lightning fast drag & drop' },
                            { label: 'Priority labels & due dates' },
                            { label: 'Analytics & activity tracking' },
                        ].map(f => (
                            <div key={f.label} style={styles.featureRow}>
                                <div style={styles.featureTick}>
                                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                                        <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                                <span style={styles.featureLabel}>{f.label}</span>
                            </div>
                        ))}
                    </div>

                    <div style={styles.previewCards}>
                        <div style={styles.previewCard}>
                            <div style={styles.previewDot('#f87171')}/>
                            <span style={styles.previewCardText}>Design System</span>
                            <span style={styles.previewBadge('high')}>High</span>
                        </div>
                        <div style={styles.previewCard}>
                            <div style={styles.previewDot('#34d399')}/>
                            <span style={styles.previewCardText}>Sprint Planning</span>
                            <span style={styles.previewBadge('low')}>Low</span>
                        </div>
                    </div>
                </div>
            </div>

            <div style={styles.right}>
                <div style={styles.formCard}>
                    <div style={styles.formHeader}>
                        <h2 style={styles.formTitle}>Sign in</h2>
                        <p style={styles.formSubtitle}>Welcome back to TaskFlow</p>
                    </div>

                    {error && (
                        <div style={styles.errorBox}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"/>
                                <path d="M12 8v4M12 16h.01"/>
                            </svg>
                            {error}
                        </div>
                    )}

                    {/* Social login buttons */}
<div style={styles.socialButtons}>
    {/* Google Login */}
    <a
        href="http://localhost:8080/oauth2/authorization/google"
        style={styles.googleBtn}
    >
        <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Continue with Google
    </a>

    {/* GitHub Login */}
    <a
        href="http://localhost:8080/oauth2/authorization/github"
        style={styles.githubBtn}
    >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        Continue with GitHub
    </a>
</div>

                    {/* Divider */}
                    <div style={styles.divider}>
                        <div style={styles.dividerLine}/>
                        <span style={styles.dividerText}>or sign in with email</span>
                        <div style={styles.dividerLine}/>
                    </div>

                    <form onSubmit={handleLogin} style={styles.form}>
                        <div style={styles.fieldGroup}>
                            <label style={styles.fieldLabel}>Email address</label>
                            <input
                                style={styles.fieldInput}
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div style={styles.fieldGroup}>
                            <div style={styles.labelRow}>
                                <label style={styles.fieldLabel}>Password</label>
                            </div>
                            <input
                                style={styles.fieldInput}
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            style={{...styles.submitBtn, opacity: loading ? 0.75 : 1}}
                            type="submit"
                            disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    <p style={styles.switchText}>
                        Don't have an account?{' '}
                        <Link to="/register" style={styles.switchLink}>Create one free</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: {
        display: 'flex',
        minHeight: '100vh',
        fontFamily: "'Inter', sans-serif",
    },
    left: {
        flex: '0 0 52%',
        background: 'linear-gradient(145deg, #1e1b4b 0%, #2d2a6e 40%, #3730a3 100%)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 72px',
    },
    leftInner: {
        width: '100%',
        maxWidth: '480px',
    },
    brand: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '72px',
    },
    brandIcon: {
        width: '38px',
        height: '38px',
        background: 'rgba(255,255,255,0.12)',
        borderRadius: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid rgba(255,255,255,0.15)',
    },
    brandName: {
        fontSize: '18px',
        fontWeight: '700',
        color: 'white',
        letterSpacing: '-0.3px',
    },
    heroText: {
        marginBottom: '40px',
    },
    headline: {
        fontSize: '44px',
        fontWeight: '800',
        color: 'white',
        lineHeight: '1.18',
        letterSpacing: '-1.5px',
        marginBottom: '18px',
    },
    accent: {
        background: 'linear-gradient(90deg, #a78bfa 0%, #818cf8 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
    },
    subtext: {
        fontSize: '15px',
        color: 'rgba(255,255,255,0.55)',
        lineHeight: '1.75',
        fontWeight: '400',
    },
    features: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        marginBottom: '48px',
    },
    featureRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
    },
    featureTick: {
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        background: 'rgba(167,139,250,0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    featureLabel: {
        fontSize: '14px',
        color: 'rgba(255,255,255,0.7)',
        fontWeight: '400',
    },
    previewCards: {
        display: 'flex',
        gap: '10px',
    },
    previewCard: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 14px',
        background: 'rgba(255,255,255,0.07)',
        borderRadius: '10px',
        border: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(8px)',
    },
    previewDot: (color) => ({
        width: '7px',
        height: '7px',
        borderRadius: '50%',
        backgroundColor: color,
        flexShrink: 0,
    }),
    previewCardText: {
        fontSize: '12px',
        color: 'rgba(255,255,255,0.75)',
        fontWeight: '500',
    },
    previewBadge: (priority) => ({
        fontSize: '10px',
        fontWeight: '600',
        padding: '2px 7px',
        borderRadius: '20px',
        backgroundColor: priority === 'high' ? 'rgba(248,113,113,0.2)' : 'rgba(52,211,153,0.2)',
        color: priority === 'high' ? '#fca5a5' : '#6ee7b7',
    }),
    right: {
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 40px',
        backgroundColor: '#f8f9fc',
    },
    formCard: {
        width: '100%',
        maxWidth: '380px',
        backgroundColor: 'white',
        borderRadius: '20px',
        padding: '44px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
        border: '1px solid #f0f0f0',
        animation: 'fadeIn 0.35s ease',
    },
    formHeader: {
        marginBottom: '24px',
    },
    formTitle: {
        fontSize: '24px',
        fontWeight: '800',
        color: '#0f172a',
        letterSpacing: '-0.5px',
        marginBottom: '4px',
    },
    formSubtitle: {
        fontSize: '13px',
        color: '#94a3b8',
        fontWeight: '400',
    },
    errorBox: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: '#fff1f2',
        color: '#e11d48',
        padding: '11px 14px',
        borderRadius: '10px',
        marginBottom: '20px',
        fontSize: '13px',
        border: '1px solid #fecdd3',
        fontWeight: '500',
    },
    socialButtons: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        marginBottom: '4px',
    },
    googleBtn: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        padding: '11px 16px',
        backgroundColor: 'white',
        border: '1.5px solid #e2e8f0',
        borderRadius: '10px',
        fontSize: '13px',
        fontWeight: '600',
        color: '#334155',
        textDecoration: 'none',
        fontFamily: "'Inter', sans-serif",
        cursor: 'pointer',
        transition: 'all 0.2s',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    },
    githubBtn: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        padding: '11px 16px',
        backgroundColor: '#24292e',
        border: '1.5px solid #24292e',
        borderRadius: '10px',
        fontSize: '13px',
        fontWeight: '600',
        color: 'white',
        textDecoration: 'none',
        fontFamily: "'Inter', sans-serif",
        cursor: 'pointer',
        transition: 'all 0.2s',
    },
    divider: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        margin: '20px 0',
    },
    dividerLine: {
        flex: 1,
        height: '1px',
        backgroundColor: '#f1f5f9',
    },
    dividerText: {
        fontSize: '11px',
        color: '#94a3b8',
        fontWeight: '500',
        whiteSpace: 'nowrap',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
    },
    fieldGroup: {},
    labelRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '6px',
    },
    fieldLabel: {
        display: 'block',
        fontSize: '13px',
        fontWeight: '600',
        color: '#334155',
        marginBottom: '6px',
        letterSpacing: '-0.1px',
    },
    fieldInput: {
        width: '100%',
        padding: '11px 14px',
        borderRadius: '10px',
        border: '1.5px solid #e2e8f0',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box',
        color: '#0f172a',
        fontFamily: "'Inter', sans-serif",
        transition: 'border-color 0.15s',
        backgroundColor: '#fafafa',
    },
    submitBtn: {
        width: '100%',
        padding: '12px',
        background: 'linear-gradient(135deg, #4f46e5 0%, #6d28d9 100%)',
        color: 'white',
        border: 'none',
        borderRadius: '10px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        letterSpacing: '-0.1px',
        marginTop: '4px',
        boxShadow: '0 4px 14px rgba(79,70,229,0.3)',
        fontFamily: "'Inter', sans-serif",
    },
    switchText: {
        textAlign: 'center',
        marginTop: '20px',
        fontSize: '13px',
        color: '#64748b',
    },
    switchLink: {
        color: '#4f46e5',
        fontWeight: '600',
        textDecoration: 'none',
    },
};

export default Login;