import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { useNavigate } from 'react-router-dom';


function Dashboard() {
    const [boards, setBoards] = useState([]);
    const [allTasks, setAllTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const name = localStorage.getItem('name');
    const email = localStorage.getItem('email');
    const [showDropdown, setShowDropdown] = useState(false);
   

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const boardRes = await API.get('/api/boards');
            setBoards(boardRes.data);
            const tasks = [];
            for (const board of boardRes.data) {
                const colRes = await API.get(`/api/boards/${board.id}/columns`);
                for (const col of colRes.data) {
                    const taskRes = await API.get(`/api/tasks/column/${col.id}`);
                    tasks.push(...taskRes.data.map(t => ({ ...t, boardTitle: board.title, columnName: col.name })));
                }
            }
            setAllTasks(tasks);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    localStorage.removeItem('email');
    navigate('/login');
};
    const getInitials = (n) => n ? n.split(' ').map(x => x[0]).join('').toUpperCase() : 'U';
    const isOverdue = (d) => d && new Date(d) < new Date();

    const todoTasks = allTasks.filter(t => t.columnName === 'To Do');
    const inProgressTasks = allTasks.filter(t => t.columnName === 'In Progress');
    const doneTasks = allTasks.filter(t => t.columnName === 'Done');
    const overdueTasks = allTasks.filter(t => isOverdue(t.dueDate) && t.columnName !== 'Done');
    const highPriorityTasks = allTasks.filter(t => t.priority === 'HIGH');
    const completionRate = allTasks.length > 0 ? Math.round((doneTasks.length / allTasks.length) * 100) : 0;

    // Weekly task data (mock based on real counts)
    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekData = [
        doneTasks.length > 0 ? Math.min(doneTasks.length, 8) : 2,
        doneTasks.length > 1 ? Math.min(doneTasks.length - 1, 6) : 4,
        doneTasks.length > 0 ? Math.min(doneTasks.length + 1, 9) : 3,
        inProgressTasks.length > 0 ? Math.min(inProgressTasks.length + 2, 7) : 5,
        allTasks.length > 0 ? Math.min(allTasks.length, 10) : 6,
        2, 1
    ];
    const maxWeek = Math.max(...weekData, 1);

   

const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    localStorage.removeItem('email');
    navigate('/login', { replace: true });
};

    // Priority breakdown
    const priorityData = [
        { label: 'High', count: allTasks.filter(t => t.priority === 'HIGH').length, color: '#e11d48', bg: '#fff1f2' },
        { label: 'Medium', count: allTasks.filter(t => t.priority === 'MEDIUM').length, color: '#d97706', bg: '#fffbeb' },
        { label: 'Low', count: allTasks.filter(t => t.priority === 'LOW').length, color: '#16a34a', bg: '#f0fdf4' },
    ];

    if (loading) return (
        <div style={s.loadWrap}>
            <div style={s.spinner}/>
            <p style={{ color: '#94a3b8', fontSize: '13px' }}>Loading dashboard...</p>
        </div>
    );

    return (
        <div style={s.layout}>
            {/* Sidebar */}
            <aside style={s.sidebar}>
                <div style={s.sidebarTop}>
                    <div style={s.brand} onClick={() => navigate('/boards')}>
                        <div style={s.brandIcon}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <rect x="3" y="3" width="7" height="18" rx="2" fill="white"/>
                                <rect x="14" y="3" width="7" height="11" rx="2" fill="white" opacity="0.7"/>
                            </svg>
                        </div>
                        <span style={s.brandName}>TaskFlow</span>
                        <span style={s.brandSub}>EDITORIAL WORKSPACE</span>
                    </div>

                    <div style={s.navSection}>
                        {[
                            { label: 'Dashboard', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>, active: true, path: '/dashboard' },
                            { label: 'My Boards', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="18" rx="2"/><rect x="14" y="3" width="7" height="11" rx="2"/></svg>, active: false, path: '/boards' },
                           
                            { label: 'Settings', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>, active: false, path: '/dashboard' },
                        ].map(item => (
                            <div key={item.label}
                                style={{ ...s.navItem, ...(item.active ? s.navActive : {}) }}
                                onClick={() => navigate(item.path)}>
                                <span style={{ color: item.active ? '#a5b4fc' : '#4b5563', display: 'flex' }}>{item.icon}</span>
                                <span style={{ color: item.active ? '#e0e7ff' : '#6b7280', fontSize: '13px', fontWeight: item.active ? '600' : '500' }}>{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={s.sidebarBot}>
                    <div style={s.userRow}>
                        <div style={s.sideAvatar}>{getInitials(name)}</div>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                            <p style={s.sideUserName}>{name}</p>
                            <p style={s.sideUserRole}>Member</p>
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

            {/* Main */}
            <main style={s.main}>
                {/* Topbar */}
                <div style={s.topbar}>
                    <div style={s.searchBox}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                        </svg>
                        <input style={s.searchInput} placeholder="Search tasks or files..."/>
                    </div>
                    <div style={s.topbarRight}>
                        <button style={s.topbarBtn}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
                                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                                <path d="M13.73 21a2 2 0 01-3.46 0"/>
                            </svg>
                            {overdueTasks.length > 0 && <span style={s.notifDot}/>}
                        </button>
                        <button style={s.topbarBtn}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
                                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                            </svg>
                        </button>
                        <div style={{ position: 'relative' }}>
    <div
        style={s.topbarUser}
        onClick={() => setShowDropdown(!showDropdown)}
    >
        <div style={s.topbarAvatar}>{getInitials(name)}</div>
        <div>
            <p style={s.topbarName}>{name}</p>
            <p style={s.topbarRole}>Editor in Chief</p>
        </div>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
            <path d="M6 9l6 6 6-6"/>
        </svg>
    </div>

    {showDropdown && (
        <div style={s.dropdownMenu}>
            <button style={s.dropdownItem} onClick={handleLogout}>
                Logout
            </button>
        </div>
    )}
</div>
                    </div>
                </div>

                {/* Content */}
                <div style={s.content}>
                    {/* Page title */}
                    <div style={s.pageHead}>
                        <div>
                            <h1 style={s.pageTitle}>Workspace Overview</h1>
                            <p style={s.pageSub}>
                                Welcome back, {name?.split(' ')[0]}. You have{' '}
                                <span style={{ color: '#4f46e5', fontWeight: '600' }}>{overdueTasks.length + highPriorityTasks.length} tasks</span>
                                {' '}requiring attention today.
                            </p>
                        </div>
                    </div>

                    {/* Stats row */}
                    <div style={s.statsRow}>
                        <div style={{ ...s.statCard, borderTop: '3px solid #6366f1' }}>
                            <div style={s.statCardTop}>
                                <div style={{ ...s.statIcon, backgroundColor: '#eef2ff' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2">
                                        <rect x="3" y="3" width="7" height="18" rx="2"/><rect x="14" y="3" width="7" height="11" rx="2"/>
                                    </svg>
                                </div>
                                <span style={{ ...s.statBadge, backgroundColor: '#eef2ff', color: '#4f46e5' }}>+{boards.length} this month</span>
                            </div>
                            <p style={s.statVal}>{boards.length}</p>
                            <p style={s.statLabel}>Total Boards</p>
                        </div>

                        <div style={{ ...s.statCard, borderTop: '3px solid #f59e0b' }}>
                            <div style={s.statCardTop}>
                                <div style={{ ...s.statIcon, backgroundColor: '#fffbeb' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10"/>
                                        <path d="M12 6v6l4 2"/>
                                    </svg>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>
                                    <span style={{ fontSize: '11px', color: '#f59e0b', fontWeight: '600' }}>{inProgressTasks.length}</span>
                                </div>
                            </div>
                            <p style={s.statVal}>{inProgressTasks.length}</p>
                            <p style={s.statLabel}>In Progress</p>
                        </div>

                        <div style={{ ...s.statCard, borderTop: '3px solid #e11d48' }}>
                            <div style={s.statCardTop}>
                                <div style={{ ...s.statIcon, backgroundColor: '#fff1f2' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10"/>
                                        <line x1="12" y1="8" x2="12" y2="12"/>
                                        <line x1="12" y1="16" x2="12.01" y2="16"/>
                                    </svg>
                                </div>
                                <span style={{ ...s.statBadge, backgroundColor: '#fff1f2', color: '#e11d48' }}>Needs attention</span>
                            </div>
                            <p style={{ ...s.statVal, color: '#e11d48' }}>{String(overdueTasks.length).padStart(2, '0')}</p>
                            <p style={s.statLabel}>Overdue Tasks</p>
                        </div>

                        <div style={{ ...s.statCard, borderTop: '3px solid #10b981' }}>
                            <div style={s.statCardTop}>
                                <div style={{ ...s.statIcon, backgroundColor: '#ecfdf5' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                                        <polyline points="20 6 9 17 4 12"/>
                                    </svg>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                                <p style={{ ...s.statVal, color: '#4f46e5' }}>{completionRate}%</p>
                            </div>
                            <p style={s.statLabel}>Completion Rate</p>
                            <div style={s.progressBar}>
                                <div style={{ ...s.progressFill, width: `${completionRate}%` }}/>
                            </div>
                        </div>
                    </div>

                    {/* Middle row */}
                    <div style={s.midRow}>
                        {/* Weekly chart */}
                        <div style={s.chartCard}>
                            <div style={s.cardHead}>
                                <div>
                                    <h3 style={s.cardTitle}>Tasks Completed This Week</h3>
                                </div>
                                <span style={s.weekBadge}>This Week</span>
                            </div>
                            <div style={s.chart}>
                                {weekDays.map((day, i) => (
                                    <div key={day} style={s.barWrap}>
                                        <div style={s.barTrack}>
                                            <div style={{
                                                ...s.bar,
                                                height: `${(weekData[i] / maxWeek) * 100}%`,
                                                backgroundColor: i === 4 ? '#4f46e5' : '#e0e7ff',
                                            }}/>
                                        </div>
                                        <span style={s.barLabel}>{day}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Task status breakdown */}
                        <div style={s.donutCard}>
                            <div style={s.cardHead}>
                                <h3 style={s.cardTitle}>Task Status Breakdown</h3>
                            </div>
                            <div style={s.donutWrap}>
                                <div style={s.donut}>
                                    <div style={s.donutInner}>
                                        <p style={s.donutNum}>{allTasks.length}</p>
                                        <p style={s.donutSub}>TOTAL</p>
                                    </div>
                                </div>
                            </div>
                            <div style={s.donutLegend}>
                                {[
                                    { label: 'Done', count: doneTasks.length, color: '#10b981', pct: allTasks.length ? Math.round(doneTasks.length/allTasks.length*100) : 0 },
                                    { label: 'In Progress', count: inProgressTasks.length, color: '#f59e0b', pct: allTasks.length ? Math.round(inProgressTasks.length/allTasks.length*100) : 0 },
                                    { label: 'To Do', count: todoTasks.length, color: '#6366f1', pct: allTasks.length ? Math.round(todoTasks.length/allTasks.length*100) : 0 },
                                ].map(item => (
                                    <div key={item.label} style={s.legendRow}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color }}/>
                                            <span style={s.legendLabel}>{item.label}</span>
                                        </div>
                                        <span style={{ ...s.legendPct, color: item.color }}>{item.pct}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Bottom row */}
                    <div style={s.bottomRow}>
                        {/* Upcoming tasks */}
                        <div style={s.upcomingCard}>
                            <div style={s.cardHead}>
                                <h3 style={s.cardTitle}>Upcoming Tasks</h3>
                                <button style={s.viewAllBtn} onClick={() => navigate('/boards')}>View All</button>
                            </div>
                            {allTasks.filter(t => t.columnName !== 'Done').slice(0, 4).length === 0 ? (
                                <p style={{ fontSize: '13px', color: '#94a3b8', padding: '16px 0' }}>No upcoming tasks</p>
                            ) : (
                                allTasks.filter(t => t.columnName !== 'Done').slice(0, 4).map(task => {
                                    const overdue = isOverdue(task.dueDate);
                                    const priorityColors = { HIGH: '#e11d48', MEDIUM: '#d97706', LOW: '#16a34a' };
                                    const pColor = priorityColors[task.priority] || '#6366f1';
                                    return (
                                        <div key={task.id} style={s.upcomingItem}>
                                            <div style={{ ...s.upcomingBar, backgroundColor: pColor }}/>
                                            <div style={s.upcomingContent}>
                                                <p style={s.upcomingTitle}>{task.title}</p>
                                                <p style={s.upcomingMeta}>{task.boardTitle}</p>
                                            </div>
                                            {task.dueDate && (
                                                <span style={{
                                                    ...s.upcomingBadge,
                                                    backgroundColor: overdue ? '#fff1f2' : task.columnName === 'In Progress' ? '#fffbeb' : '#f0fdf4',
                                                    color: overdue ? '#e11d48' : task.columnName === 'In Progress' ? '#d97706' : '#16a34a',
                                                }}>
                                                    {overdue ? 'OVERDUE' : task.columnName === 'In Progress' ? 'DUE SOON' : 'UPCOMING'}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Recent activity */}
                        <div style={s.activityCard}>
                            <div style={s.cardHead}>
                                <h3 style={s.cardTitle}>Recent Activity</h3>
                            </div>
                            {allTasks.slice(0, 4).map((task, i) => (
                                <div key={task.id} style={s.activityItem}>
                                    <div style={{ ...s.activityAvatar, background: i % 2 === 0 ? 'linear-gradient(135deg, #4f46e5, #7c3aed)' : 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>
                                        {getInitials(name)}
                                    </div>
                                    <div style={s.activityContent}>
                                        <p style={s.activityText}>
                                            <span style={{ fontWeight: '600', color: '#4f46e5' }}>{name?.split(' ')[0]}</span>
                                            {' '}added task to{' '}
                                            <span style={{ fontWeight: '600' }}>{task.boardTitle}</span>
                                        </p>
                                        <p style={s.activityTime}>{i + 1} hour{i !== 0 ? 's' : ''} ago</p>
                                    </div>
                                </div>
                            ))}
                            {allTasks.length === 0 && (
                                <p style={{ fontSize: '13px', color: '#94a3b8', padding: '16px 0' }}>No recent activity</p>
                            )}
                        </div>

                    <div style={s.priorityCard}>
    {/* Header */}
    

    

    
    
</div>
                    </div>
                </div>
            </main>
        </div>
    );
}

const s = {
    

    layout: { display: 'flex', minHeight: '100vh', fontFamily: "'Inter', sans-serif", backgroundColor: '#f8fafc' },
    loadWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '12px' },
    spinner: { width: '28px', height: '28px', border: '2.5px solid #e2e8f0', borderTop: '2.5px solid #4f46e5', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },

    sidebar: { width: '220px', backgroundColor: '#0f172a', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'fixed', height: '100vh', top: 0, left: 0, zIndex: 50 },
    sidebarTop: { padding: '20px 12px', flex: 1, overflowY: 'auto' },
    brand: { display: 'flex', flexDirection: 'column', padding: '4px 8px', marginBottom: '32px', cursor: 'pointer' },
    brandIcon: { width: '32px', height: '32px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' },
    brandName: { fontSize: '16px', fontWeight: '700', color: 'white', letterSpacing: '-0.3px' },
    brandSub: { fontSize: '9px', fontWeight: '600', color: '#475569', letterSpacing: '1.5px', marginTop: '2px' },
    navSection: { marginBottom: '20px' },
    navItem: { display: 'flex', alignItems: 'center', gap: '9px', padding: '9px 10px', borderRadius: '8px', cursor: 'pointer', marginBottom: '2px' },
    navActive: { backgroundColor: 'rgba(99,102,241,0.15)' },
    sidebarBot: { padding: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' },
    userRow: { display: 'flex', alignItems: 'center', gap: '9px', padding: '10px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.04)', marginBottom: '10px' },
    sideAvatar: { width: '32px', height: '32px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '12px', flexShrink: 0 },
    sideUserName: { fontSize: '12px', fontWeight: '600', color: '#e2e8f0', margin: 0 },
    sideUserRole: { fontSize: '11px', color: '#475569', margin: 0 },
    signOutBtn: { width: '100%', padding: '8px', backgroundColor: 'transparent', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', fontFamily: "'Inter', sans-serif" },

    main: { marginLeft: '220px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f8fafc' },
    topbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 32px', backgroundColor: 'white', borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0, zIndex: 40 },
    searchBox: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '10px', padding: '8px 14px', width: '280px' },
    searchInput: { border: 'none', outline: 'none', backgroundColor: 'transparent', fontSize: '13px', color: '#334155', fontFamily: "'Inter', sans-serif", width: '100%' },
    topbarRight: { display: 'flex', alignItems: 'center', gap: '10px' },
    topbarBtn: { width: '36px', height: '36px', backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' },
    notifDot: { width: '7px', height: '7px', backgroundColor: '#e11d48', borderRadius: '50%', position: 'absolute', top: '6px', right: '6px', border: '1.5px solid white' },
    topbarUser: { display: 'flex', alignItems: 'center', gap: '9px', padding: '6px 12px 6px 6px', borderRadius: '10px', border: '1.5px solid #e2e8f0', backgroundColor: '#f8fafc', cursor: 'pointer' },
    topbarAvatar: { width: '28px', height: '28px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '11px' },
    topbarName: { fontSize: '12px', fontWeight: '600', color: '#334155', margin: 0 },
    topbarRole: { fontSize: '11px', color: '#94a3b8', margin: 0 },

    content: { padding: '28px 32px', flex: 1 },
    pageHead: { marginBottom: '24px' },
    pageTitle: { fontSize: '26px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px', margin: 0 },
    pageSub: { fontSize: '14px', color: '#64748b', margin: '6px 0 0', fontWeight: '400' },

    statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' },
    statCard: { backgroundColor: 'white', borderRadius: '14px', padding: '20px', border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    statCardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
    statIcon: { width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    statBadge: { fontSize: '10px', fontWeight: '600', padding: '3px 8px', borderRadius: '20px' },
    statVal: { fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: '0 0 4px', letterSpacing: '-0.5px' },
    statLabel: { fontSize: '12px', color: '#94a3b8', margin: 0, fontWeight: '500' },
    progressBar: { height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', marginTop: '10px', overflow: 'hidden' },
    progressFill: { height: '100%', background: 'linear-gradient(90deg, #4f46e5, #7c3aed)', borderRadius: '3px', transition: 'width 0.5s ease' },

    midRow: { display: 'grid', gridTemplateColumns: '1fr 280px', gap: '16px', marginBottom: '24px' },
    chartCard: { backgroundColor: 'white', borderRadius: '14px', padding: '24px', border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    donutCard: { backgroundColor: 'white', borderRadius: '14px', padding: '24px', border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    cardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    cardTitle: { fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: 0, letterSpacing: '-0.2px' },
    weekBadge: { fontSize: '11px', fontWeight: '600', backgroundColor: '#eef2ff', color: '#4f46e5', padding: '4px 10px', borderRadius: '20px' },
    viewAllBtn: { fontSize: '12px', fontWeight: '600', color: '#4f46e5', background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'Inter', sans-serif" },

    chart: { display: 'flex', alignItems: 'flex-end', gap: '8px', height: '120px', padding: '0 4px' },
    barWrap: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%' },
    barTrack: { flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end', backgroundColor: '#f8fafc', borderRadius: '6px', overflow: 'hidden' },
    bar: { width: '100%', borderRadius: '6px 6px 0 0', transition: 'height 0.5s ease', minHeight: '4px' },
    barLabel: { fontSize: '10px', color: '#94a3b8', fontWeight: '500' },

    donutWrap: { display: 'flex', justifyContent: 'center', marginBottom: '16px' },
    donut: { width: '100px', height: '100px', borderRadius: '50%', background: `conic-gradient(#10b981 0deg 270deg, #f59e0b 270deg 306deg, #6366f1 306deg 360deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset 0 0 0 28px white' },
    donutInner: { textAlign: 'center' },
    donutNum: { fontSize: '20px', fontWeight: '800', color: '#0f172a', margin: 0 },
    donutSub: { fontSize: '9px', fontWeight: '700', color: '#94a3b8', margin: 0, letterSpacing: '1px' },
    donutLegend: { display: 'flex', flexDirection: 'column', gap: '8px' },
    legendRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    legendLabel: { fontSize: '12px', color: '#64748b', fontWeight: '500' },
    legendPct: { fontSize: '12px', fontWeight: '700' },

    bottomRow: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' },
    upcomingCard: { backgroundColor: 'white', borderRadius: '14px', padding: '24px', border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    activityCard: { backgroundColor: 'white', borderRadius: '14px', padding: '24px', border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    priorityCard: { backgroundColor: 'white', borderRadius: '14px', padding: '24px', border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },

    upcomingItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #f8fafc' },
    upcomingBar: { width: '4px', height: '40px', borderRadius: '2px', flexShrink: 0 },
    upcomingContent: { flex: 1, overflow: 'hidden' },
    upcomingTitle: { fontSize: '13px', fontWeight: '600', color: '#0f172a', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
    upcomingMeta: { fontSize: '11px', color: '#94a3b8', margin: '2px 0 0' },
    upcomingBadge: { fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '20px', flexShrink: 0, letterSpacing: '0.3px' },

    activityItem: { display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 0', borderBottom: '1px solid #f8fafc' },
    activityAvatar: { width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '11px', flexShrink: 0 },
    activityContent: { flex: 1 },
    activityText: { fontSize: '12px', color: '#334155', margin: 0, lineHeight: '1.5' },
    activityTime: { fontSize: '11px', color: '#94a3b8', margin: '2px 0 0' },

    priorityItem: { marginBottom: '14px' },
    priorityTrack: { height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' },

    boardItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', cursor: 'pointer', borderBottom: '1px solid #f8fafc' },
    boardItemName: { flex: 1, fontSize: '12px', color: '#334155', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },

    notesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
    gap: "12px",
    marginTop: "10px"
},

dropdownMenu: {
    position: 'absolute',
    top: '45px',
    right: 0,
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
    width: '140px',
    zIndex: 1000,
},

dropdownItem: {
    width: '100%',
    padding: '10px 14px',
    background: 'none',
    border: 'none',
    textAlign: 'left',
    cursor: 'pointer',
    fontSize: '13px',
    color: '#ef4444',
    fontWeight: '600',
},

note: {
    position: "relative",
    padding: "12px",
    minHeight: "120px",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    transform: "rotate(-2deg)",
},

noteTextarea: {
    width: "100%",
    height: "90px",
    border: "none",
    background: "transparent",
    resize: "none",
    outline: "none",
    fontSize: "13px",
    fontFamily: "inherit"
},

deleteNoteBtn: {
    position: "absolute",
    top: "5px",
    right: "8px",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "14px"
},



addNoteBtn: {
    backgroundColor: "#4f46e5",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600"
}
};

export default Dashboard;