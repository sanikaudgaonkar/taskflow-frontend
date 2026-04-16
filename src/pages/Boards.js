import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { useNavigate } from 'react-router-dom';

function Boards() {
    const [boards, setBoards] = useState([]);
    const [title, setTitle] = useState('');
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();
    const name = localStorage.getItem('name');
    const email = localStorage.getItem('email');

    useEffect(() => { fetchBoards(); }, []);

    const fetchBoards = async () => {
        try {
            const res = await API.get('/api/boards');
            setBoards(res.data);
        } catch (err) {
            console.error('Failed to fetch boards');
        } finally {
            setLoading(false);
        }
    };

    const createBoard = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        try {
            await API.post('/api/boards', { title });
            setTitle('');
            setShowModal(false);
            fetchBoards();
        } catch (err) {
            console.error('Failed to create board');
        }
    };

    const deleteBoard = async (boardId) => {
        if (!window.confirm('Delete this board?')) return;
        try {
            await API.delete(`/api/boards/${boardId}`);
            fetchBoards();
        } catch (err) {
            console.error('Failed to delete board');
        }
    };

    const logout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const getInitials = (n) => {
        if (!n) return 'U';
        return n.split(' ').map(x => x[0]).join('').toUpperCase();
    };

    const filteredBoards = boards.filter(b =>
        b.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const gradients = [
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
        'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
        'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
    ];

    return (
        <div style={s.layout}>
            {/* ── Sidebar ── */}
            <aside style={s.sidebar}>
                <div style={s.sidebarTop}>
                    <div style={s.brand}>
                        <div style={s.brandIcon}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                <rect x="3" y="3" width="7" height="18" rx="2" fill="white"/>
                                <rect x="14" y="3" width="7" height="11" rx="2" fill="white" opacity="0.7"/>
                            </svg>
                        </div>
                        <span style={s.brandName}>TaskFlow</span>
                    </div>

                    <div style={s.navSection}>
                        <p style={s.navLabel}>MAIN MENU</p>
                        
                    </div>

                    {[
    {
        label: 'Dashboard',
        icon: (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="3" width="7" height="7" rx="1"/>
                <rect x="14" y="3" width="7" height="7" rx="1"/>
                <rect x="3" y="14" width="7" height="7" rx="1"/>
                <rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
        ),
        active: false,
        path: '/dashboard'
    },
    {
        label: 'My Boards',
        icon: (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="3" width="7" height="18" rx="2"/>
                <rect x="14" y="3" width="7" height="11" rx="2"/>
            </svg>
        ),
        active: true,
        badge: boards.length,
        path: '/boards'
    },
   
    {
        label: 'Settings',
        icon: (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33"/>
            </svg>
        ),
        active: false,
        path: '/settings'
    },
].map(item => (
    <div
        key={item.label}
        style={{
            ...s.navItem,
            ...(item.active ? s.navItemActive : {})
        }}
        onClick={() => item.path && navigate(item.path)}
    >
        <span
            style={{
                ...s.navIcon,
                color: item.active ? '#a5b4fc' : '#4b5563'
            }}
        >
            {item.icon}
        </span>

        <span
            style={{
                color: item.active ? '#e0e7ff' : '#6b7280',
                fontSize: '13px',
                fontWeight: item.active ? '600' : '500',
            }}
        >
            {item.label}
        </span>

        {item.badge !== undefined && (
            <span style={s.badge}>{item.badge}</span>
        )}
    </div>
))}

                    {boards.length > 0 && (
                        <div style={s.navSection}>
                            <p style={s.navLabel}>PROJECTS</p>
                            {boards.slice(0, 6).map((board, i) => (
                                <div
                                    key={board.id}
                                    style={s.projectRow}
                                    onClick={() => navigate(`/boards/${board.id}`)}>
                                    <div style={{
                                        ...s.projectDot,
                                        background: gradients[i % gradients.length]
                                    }}/>
                                    <span style={s.projectName}>{board.title}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={s.sidebarBottom}>
                    <div style={s.userRow}>
                        <div style={s.sidebarAvatar}>{getInitials(name)}</div>
                        <div style={s.userMeta}>
                            <p style={s.userName}>{name}</p>
                            <p style={s.userSub}>Member</p>
                        </div>
                    </div>
                    <button style={s.signOutBtn} onClick={logout}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
                            <polyline points="16 17 21 12 16 7"/>
                            <line x1="21" y1="12" x2="9" y2="12"/>
                        </svg>
                        Sign out
                    </button>
                </div>
            </aside>

            {/* ── Main ── */}
            <main style={s.main}>
                {/* Topbar */}
                <div style={s.topbar}>
                    <div style={s.searchWrap}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                            <circle cx="11" cy="11" r="8"/>
                            <path d="M21 21l-4.35-4.35"/>
                        </svg>
                        <input
                            style={s.searchInput}
                            placeholder="Search boards..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div style={s.topbarRight}>
                        <div style={s.iconBtn}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
                                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                                <path d="M13.73 21a2 2 0 01-3.46 0"/>
                            </svg>
                        </div>
                        <div style={s.topbarUserChip}>
                            <div style={s.topbarAvatar}>{getInitials(name)}</div>
                            <div>
                                <p style={s.topbarName}>{name}</p>
                                <p style={s.topbarRole}>Member</p>
                            </div>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                                <path d="M6 9l6 6 6-6"/>
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Page header */}
                <div style={s.pageHead}>
                    <div>
                        <h1 style={s.pageTitle}>My Boards</h1>
                        <p style={s.pageSub}>
                            {boards.length} project{boards.length !== 1 ? 's' : ''} · Welcome back, {name?.split(' ')[0]}!
                        </p>
                    </div>
                    <button style={s.newBtn} onClick={() => setShowModal(true)}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                            <path d="M12 5v14M5 12h14"/>
                        </svg>
                        New Board
                    </button>
                </div>

                {/* Stats */}
                <div style={s.statsRow}>
                    {[
                        { label: 'Total Boards', value: boards.length, color: '#4f46e5', bg: '#eef2ff', border: '#e0e7ff' },
                        { label: 'Active Projects', value: boards.length, color: '#059669', bg: '#ecfdf5', border: '#d1fae5' },
                        { label: 'Completed', value: 0, color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                        { label: 'Team Members', value: 1, color: '#7c3aed', bg: '#f5f3ff', border: '#ede9fe' },
                    ].map(stat => (
                        <div key={stat.label} style={{...s.statCard, borderColor: stat.border}}>
                            <p style={{...s.statVal, color: stat.color}}>{stat.value}</p>
                            <p style={s.statLbl}>{stat.label}</p>
                            <div style={{...s.statBar, backgroundColor: stat.bg}}>
                                <div style={{
                                    height: '3px',
                                    width: '60%',
                                    borderRadius: '2px',
                                    backgroundColor: stat.color,
                                    opacity: 0.5
                                }}/>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Content */}
                {loading ? (
                    <div style={s.center}>
                        <div style={s.spinner}/>
                        <p style={s.loadingTxt}>Loading boards...</p>
                    </div>
                ) : filteredBoards.length === 0 ? (
                    <div style={s.center}>
                        <div style={s.emptyCircle}>
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5">
                                <rect x="3" y="3" width="7" height="18" rx="2"/>
                                <rect x="14" y="3" width="7" height="11" rx="2"/>
                            </svg>
                        </div>
                        <h3 style={s.emptyTitle}>{searchQuery ? 'No boards found' : 'No boards yet'}</h3>
                        <p style={s.emptySub}>{searchQuery ? 'Try a different search' : 'Create your first board to get started'}</p>
                        {!searchQuery && (
                            <button style={s.newBtn} onClick={() => setShowModal(true)}>+ Create Board</button>
                        )}
                    </div>
                ) : (
                    <>
                        <div style={s.secHead}>
                            <span style={s.secLabel}>ALL BOARDS</span>
                            <span style={s.secCount}>{filteredBoards.length} boards</span>
                        </div>
                        <div style={s.grid}>
                            {filteredBoards.map((board, i) => (
                                <div
    key={board.id}
    style={{...s.card, cursor: 'pointer'}}
    onClick={() => navigate(`/boards/${board.id}`)}
    onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.1)';
    }}
    onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
    }}>
                                    {/* Color bar */}
                                    <div style={{
                                        height: '5px',
                                        background: gradients[i % gradients.length],
                                        borderRadius: '14px 14px 0 0',
                                    }}/>
                                    <div style={s.cardBody}>
                                        <div style={s.cardRow}>
                                            <div style={{
                                                width: '42px',
                                                height: '42px',
                                                borderRadius: '12px',
                                                background: gradients[i % gradients.length],
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '18px',
                                                fontWeight: '800',
                                                color: 'white',
                                                letterSpacing: '-0.5px',
                                            }}>
                                                {board.title.charAt(0).toUpperCase()}
                                            </div>
                                            <button
    style={s.delBtn}
    onClick={e => { e.stopPropagation(); deleteBoard(board.id); }}>
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5">
        <path d="M18 6L6 18M6 6l12 12"/>
    </svg>
</button>
                                        </div>
                                        <h3 style={s.cardTitle}>{board.title}</h3>
                                        <div style={s.cardTags}>
                                            <span style={s.cardTag}>3 columns</span>
                                            <span style={{...s.cardTag, color: '#059669', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5'}}>Active</span>
                                        </div>
                                        <button
                                            style={s.openBtn}
                                            onClick={() => navigate(`/boards/${board.id}`)}>
                                            Open Board
                                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <path d="M5 12h14M12 5l7 7-7 7"/>
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            ))}

                            

                            {/* Add card */}
                            <div
                                style={s.addCard}
                                onClick={() => setShowModal(true)}
                                onMouseEnter={e => {
                                    e.currentTarget.style.borderColor = '#818cf8';
                                    e.currentTarget.style.backgroundColor = '#fafafe';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                    e.currentTarget.style.backgroundColor = 'white';
                                }}>
                                <div style={s.addCircle}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                                        <path d="M12 5v14M5 12h14"/>
                                    </svg>
                                </div>
                                <p style={s.addLabel}>New Board</p>
                                <p style={s.addSub}>Click to create</p>
                            </div>
                        </div>
                    </>
                )}
            </main>

            {/* ── Modal ── */}
            {showModal && (
                <div style={s.overlay} onClick={() => setShowModal(false)}>
                    <div style={s.modal} onClick={e => e.stopPropagation()}>
                        <div style={s.modalHead}>
                            <div>
                                <h3 style={s.modalTitle}>Create New Board</h3>
                                <p style={s.modalSub}>Organize your work into a new project</p>
                            </div>
                            <button style={s.closeBtn} onClick={() => setShowModal(false)}>
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
                                    <path d="M18 6L6 18M6 6l12 12"/>
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={createBoard}>
                            <label style={s.inputLbl}>Board name</label>
                            <input
                                style={s.modalInput}
                                type="text"
                                placeholder="e.g. Marketing Campaign, Sprint 12..."
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                autoFocus
                            />
                            <div style={s.modalFoot}>
                                <button type="button" style={s.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" style={s.confirmBtn}>Create Board</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

const s = {
    layout: { display: 'flex', minHeight: '100vh', fontFamily: "'Inter', sans-serif", backgroundColor: '#f8fafc' },

    // Sidebar
    sidebar: { width: '240px', backgroundColor: '#0f172a', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'fixed', height: '100vh', top: 0, left: 0, zIndex: 50 },
    sidebarTop: { padding: '24px 14px', flex: 1, overflowY: 'auto' },
    brand: { display: 'flex', alignItems: 'center', gap: '9px', padding: '4px 8px', marginBottom: '32px' },
    brandIcon: { width: '34px', height: '34px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    brandName: { fontSize: '16px', fontWeight: '700', color: 'white', letterSpacing: '-0.3px' },
    navSection: { marginBottom: '24px' },
    navLabel: { fontSize: '10px', fontWeight: '700', color: '#374151', letterSpacing: '1.2px', padding: '0 10px', marginBottom: '4px' },
    navItem: { display: 'flex', alignItems: 'center', gap: '9px', padding: '8px 10px', borderRadius: '8px', cursor: 'pointer', marginBottom: '1px', transition: 'all 0.15s' },
    navItemActive: { backgroundColor: 'rgba(99,102,241,0.15)' },
    navIcon: { width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    badge: { marginLeft: 'auto', backgroundColor: '#4f46e5', color: 'white', fontSize: '10px', fontWeight: '700', padding: '2px 7px', borderRadius: '20px' },
    projectRow: { display: 'flex', alignItems: 'center', gap: '9px', padding: '7px 10px', borderRadius: '8px', cursor: 'pointer', marginBottom: '1px' },
    projectDot: { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },
    projectName: { fontSize: '12px', color: '#6b7280', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
    sidebarBottom: { padding: '14px', borderTop: '1px solid rgba(255,255,255,0.05)' },
    userRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.04)', marginBottom: '10px' },
    sidebarAvatar: { width: '32px', height: '32px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '12px', flexShrink: 0 },
    userMeta: { flex: 1, overflow: 'hidden' },
    userName: { fontSize: '12px', fontWeight: '600', color: '#e2e8f0', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
    userSub: { fontSize: '11px', color: '#475569', margin: 0 },
    signOutBtn: { width: '100%', padding: '9px', backgroundColor: 'transparent', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', fontFamily: "'Inter', sans-serif" },

    // Main
    main: { marginLeft: '240px', flex: 1, backgroundColor: '#f8fafc', minHeight: '100vh' },
    topbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 32px', backgroundColor: 'white', borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0, zIndex: 40 },
    searchWrap: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '10px', padding: '8px 14px', width: '260px' },
    searchInput: { border: 'none', outline: 'none', backgroundColor: 'transparent', fontSize: '13px', color: '#334155', fontFamily: "'Inter', sans-serif", width: '100%' },
    topbarRight: { display: 'flex', alignItems: 'center', gap: '10px' },
    iconBtn: { width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    topbarUserChip: { display: 'flex', alignItems: 'center', gap: '9px', padding: '6px 12px 6px 6px', borderRadius: '10px', border: '1.5px solid #e2e8f0', backgroundColor: '#f8fafc', cursor: 'pointer' },
    topbarAvatar: { width: '28px', height: '28px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '11px' },
    topbarName: { fontSize: '12px', fontWeight: '600', color: '#334155', margin: 0 },
    topbarRole: { fontSize: '11px', color: '#94a3b8', margin: 0 },

    pageHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '28px 32px 20px' },
    pageTitle: { fontSize: '24px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px', margin: 0 },
    pageSub: { fontSize: '13px', color: '#94a3b8', margin: '3px 0 0', fontWeight: '400' },
    newBtn: { display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: "'Inter', sans-serif", boxShadow: '0 4px 12px rgba(79,70,229,0.3)', letterSpacing: '-0.1px' },

    statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', padding: '0 32px 24px' },
    statCard: { backgroundColor: 'white', borderRadius: '12px', padding: '18px 20px', border: '1.5px solid #e0e7ff', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
    statVal: { fontSize: '26px', fontWeight: '800', margin: '0 0 2px', letterSpacing: '-0.5px' },
    statLbl: { fontSize: '12px', color: '#94a3b8', margin: '0 0 10px', fontWeight: '500' },
    statBar: { height: '6px', borderRadius: '3px', overflow: 'hidden' },

    secHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 32px 12px' },
    secLabel: { fontSize: '11px', fontWeight: '700', color: '#94a3b8', letterSpacing: '1px' },
    secCount: { fontSize: '12px', color: '#94a3b8' },

    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', padding: '0 32px 32px' },

    card: { backgroundColor: 'white', borderRadius: '14px', overflow: 'hidden', border: '1px solid #f1f5f9', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', transition: 'transform 0.2s, box-shadow 0.2s' },
    cardBody: { padding: '16px 18px 18px' },
    cardRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' },
    cardTitle: { fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: '0 0 10px', letterSpacing: '-0.2px' },
    cardTags: { display: 'flex', gap: '6px', marginBottom: '14px' },
    cardTag: { fontSize: '11px', backgroundColor: '#f1f5f9', color: '#64748b', padding: '3px 8px', borderRadius: '20px', fontWeight: '500', border: '1px solid #e2e8f0' },
    openBtn: { width: '100%', padding: '9px', backgroundColor: '#f8fafc', color: '#4f46e5', border: '1.5px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontFamily: "'Inter', sans-serif" },
    delBtn: { width: '26px', height: '26px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },

    addCard: { backgroundColor: 'white', borderRadius: '14px', border: '2px dashed #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', minHeight: '180px', gap: '8px', transition: 'all 0.2s' },
    addCircle: { width: '44px', height: '44px', backgroundColor: '#f8fafc', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid #e2e8f0' },
    addLabel: { fontSize: '13px', fontWeight: '600', color: '#64748b', margin: 0 },
    addSub: { fontSize: '11px', color: '#94a3b8', margin: 0 },

    center: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '80px 40px', textAlign: 'center' },
    spinner: { width: '28px', height: '28px', border: '2.5px solid #e2e8f0', borderTop: '2.5px solid #4f46e5', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
    loadingTxt: { fontSize: '13px', color: '#94a3b8' },
    emptyCircle: { width: '68px', height: '68px', backgroundColor: '#f8fafc', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid #e2e8f0', marginBottom: '4px' },
    emptyTitle: { fontSize: '17px', fontWeight: '700', color: '#0f172a', margin: 0 },
    emptySub: { fontSize: '13px', color: '#94a3b8', margin: 0 },

    overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
    modal: { backgroundColor: 'white', borderRadius: '20px', padding: '32px', width: '440px', boxShadow: '0 24px 64px rgba(0,0,0,0.15)', animation: 'slideIn 0.25s ease' },
    modalHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' },
    modalTitle: { fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.3px' },
    modalSub: { fontSize: '13px', color: '#94a3b8', margin: '3px 0 0' },
    closeBtn: { width: '28px', height: '28px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    inputLbl: { display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '8px', letterSpacing: '0.2px' },
    modalInput: { width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '14px', outline: 'none', boxSizing: 'border-box', marginBottom: '24px', fontFamily: "'Inter', sans-serif", color: '#0f172a', backgroundColor: '#fafafa' },
    modalFoot: { display: 'flex', gap: '10px', justifyContent: 'flex-end' },
    cancelBtn: { padding: '10px 18px', backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#475569', fontFamily: "'Inter', sans-serif" },
    confirmBtn: { padding: '10px 20px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: "'Inter', sans-serif", boxShadow: '0 4px 12px rgba(79,70,229,0.3)' },
};

export default Boards;