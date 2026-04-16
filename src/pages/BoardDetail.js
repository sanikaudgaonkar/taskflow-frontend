import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const PRIORITY_COLORS = {
    HIGH:   { bg: '#fff1f2', color: '#e11d48', border: '#fecdd3', dot: '#e11d48' },
    MEDIUM: { bg: '#fffbeb', color: '#d97706', border: '#fde68a', dot: '#f59e0b' },
    LOW:    { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', dot: '#22c55e' },
};

function BoardDetail() {
    const { boardId } = useParams();
    const navigate = useNavigate();
    const [columns, setColumns]       = useState([]);
    const [loading, setLoading]       = useState(true);
    const [showModal, setShowModal]   = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [selectedCol, setSelectedCol] = useState(null);
    const [boardName, setBoardName]   = useState('Board');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterPriority, setFilterPriority] = useState('ALL');
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const [form, setForm] = useState({
        title: '', description: '', dueDate: '', priority: 'MEDIUM'
    });

    const name = localStorage.getItem('name');

    useEffect(() => { fetchColumns(); }, [boardId]);

    const fetchColumns = async () => {
        try {
            const res = await API.get(`/api/boards/${boardId}/columns`);
            const withTasks = await Promise.all(
                res.data.map(async col => {
                    const t = await API.get(`/api/tasks/column/${col.id}`);
                    return { ...col, tasks: t.data };
                })
            );
            setColumns(withTasks);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const openAdd = (colId) => {
        setEditingTask(null);
        setSelectedCol(colId);
        setForm({ title: '', description: '', dueDate: '', priority: 'MEDIUM' });
        setShowModal(true);
    };

    const openEdit = (task, colId) => {
        setEditingTask(task);
        setSelectedCol(colId);
        setForm({
            title: task.title,
            description: task.description || '',
            dueDate: task.dueDate || '',
            priority: task.priority || 'MEDIUM',
        });
        setShowModal(true);
    };

    const saveTask = async () => {
        if (!form.title.trim()) return;
        try {
            if (editingTask) {
                await API.put(`/api/tasks/${editingTask.id}`, {
                    title: form.title,
                    description: form.description,
                    dueDate: form.dueDate || null,
                    priority: form.priority,
                    columnId: selectedCol,
                });
            } else {
                await API.post('/api/tasks', {
                    title: form.title,
                    description: form.description,
                    dueDate: form.dueDate || null,
                    priority: form.priority,
                    columnId: selectedCol,
                });
            }
            setShowModal(false);
            fetchColumns();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteTask = async (taskId) => {
        if (!window.confirm('Delete this task?')) return;
        try {
            await API.delete(`/api/tasks/${taskId}`);
            fetchColumns();
        } catch (err) { console.error(err); }
    };

    const onDragEnd = async ({ destination, source, draggableId }) => {
        if (!destination) return;
        if (destination.droppableId === source.droppableId && destination.index === source.index) return;
        try {
            await API.patch(`/api/tasks/${draggableId}/move`, {
                newColumnId: parseInt(destination.droppableId)
            });
            fetchColumns();
        } catch (err) { console.error(err); }
    };

    const isOverdue = (d) => d && new Date(d) < new Date();

    const allTasks = columns.flatMap(c => c.tasks || []);
    const highPriorityDates = allTasks
        .filter(t => t.priority === 'HIGH' && t.dueDate)
        .map(t => t.dueDate);

    // Calendar helpers
    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        return { firstDay, daysInMonth };
    };

    const { firstDay, daysInMonth } = getDaysInMonth(currentMonth);
    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const today = new Date();

    const getColumnStyle = (name) => {
        if (name === 'To Do') return { header: '#6366f1', light: '#eef2ff', dot: '#6366f1' };
        if (name === 'In Progress') return { header: '#f59e0b', light: '#fffbeb', dot: '#f59e0b' };
        if (name === 'Done') return { header: '#10b981', light: '#ecfdf5', dot: '#10b981' };
        return { header: '#6b7280', light: '#f9fafb', dot: '#6b7280' };
    };

    const filteredColumns = columns.map(col => ({
        ...col,
        tasks: (col.tasks || []).filter(t => {
            const matchSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
            const taskPriority = t.priority || 'MEDIUM';
            const matchPriority = filterPriority === 'ALL' || taskPriority === filterPriority;
            return matchSearch && matchPriority;
        })
    }));

    const getInitials = (n) => n ? n.split(' ').map(x => x[0]).join('').toUpperCase() : 'U';

    if (loading) return (
        <div style={s.loadWrap}>
            <div style={s.spinner}/>
            <p style={{ color: '#94a3b8', fontSize: '13px' }}>Loading board...</p>
        </div>
    );

    return (
        <div style={s.layout}>
            {/* ── Sidebar ── */}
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
                    </div>

                    <div style={s.navSection}>
                        <p style={s.navLabel}>MAIN MENU</p>
                        {[
{ label: 'Dashboard', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>, active: false, path: '/dashboard' },
{ label: 'My Boards', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="18" rx="2"/><rect x="14" y="3" width="7" height="11" rx="2"/></svg>, active: true, path: '/boards' },
{ label: 'Settings', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>, active: false, path: '/dashboard' },


                        ].map(item => (
                            <div key={item.label}
        style={{ ...s.navItem, ...(item.active ? s.navActive : {}) }}
        onClick={() => navigate(item.path)}>
        <span style={{ color: item.active ? '#a5b4fc' : '#4b5563', display: 'flex' }}>
            {item.icon}
        </span>
        <span style={{ color: item.active ? '#e0e7ff' : '#6b7280', fontSize: '13px', fontWeight: item.active ? '600' : '500' }}>
            {item.label}
        </span>
    </div>
                        ))}
                    </div>

                    <div style={s.navSection}>
                        <p style={s.navLabel}>PROJECTS</p>
                        <div style={{ ...s.navItem, ...s.navActive }}>
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#818cf8', flexShrink: 0 }}/>
                            <span style={{ color: '#e0e7ff', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                Current Board
                            </span>
                        </div>
                    </div>
                </div>

                <div style={s.sidebarBot}>
                    <div style={s.userRow}>
                        <div style={s.sideAvatar}>{getInitials(name)}</div>
                        <div>
                            <p style={s.sideUserName}>{name}</p>
                            <p style={s.sideUserRole}>Member</p>
                        </div>
                    </div>
                    <button style={s.signOutBtn} onClick={() => { localStorage.clear(); navigate('/login'); }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
                            <polyline points="16 17 21 12 16 7"/>
                            <line x1="21" y1="12" x2="9" y2="12"/>
                        </svg>
                        Sign out
                    </button>
                </div>
            </aside>

            {/* ── Center: Board ── */}
            <div style={s.center}>
                {/* Topbar */}
                <div style={s.topbar}>
                    <div style={s.topLeft}>
                        <button style={s.backBtn} onClick={() => navigate('/boards')}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 5l-7 7 7 7"/>
                            </svg>
                        </button>
                        <div>
                            <div style={s.breadcrumb}>
                                <span style={s.breadCrumbLink} onClick={() => navigate('/boards')}>My Boards</span>
                                <span style={s.breadSep}>/</span>
                                <span style={s.breadCurrent}>Current Board</span>
                            </div>
                        </div>
                    </div>
                    <div style={s.topRight}>
                        <div style={s.searchBox}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                                <circle cx="11" cy="11" r="8"/>
                                <path d="M21 21l-4.35-4.35"/>
                            </svg>
                            <input
                                style={s.searchIn}
                                placeholder="Search tasks..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div style={s.filterWrap}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
                                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
                            </svg>
                            <select
                                style={s.filterSelect}
                                value={filterPriority}
                                onChange={e => setFilterPriority(e.target.value)}>
                                <option value="ALL">All Priority</option>
                                <option value="HIGH">High</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="LOW">Low</option>
                            </select>
                        </div>
                      
                    </div>
                </div>

                {/* Board heading */}
                <div style={s.boardHead}>
                    <div>
                        <h1 style={s.boardTitle}>Task Management</h1>
                        <p style={s.boardSub}>
                            {allTasks.length} tasks across {columns.length} columns
                        </p>
                    </div>
                    <div style={s.headRight}>
                        {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map(p => (
                            <button
                                key={p}
                                style={{
                                    ...s.filterPill,
                                    ...(filterPriority === p ? s.filterPillActive : {})
                                }}
                                onClick={() => setFilterPriority(p)}>
                                {p === 'ALL' ? 'All' : p.charAt(0) + p.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Kanban columns */}
                <DragDropContext onDragEnd={onDragEnd}>
                    <div style={s.board}>
                        {filteredColumns.map(col => {
                            const cs = getColumnStyle(col.name);
                            return (
                                <div key={col.id} style={s.col}>
                                    {/* Column header */}
                                    <div style={s.colHead}>
                                        <div style={s.colHeadLeft}>
                                            <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: cs.dot }}/>
                                            <span style={s.colName}>{col.name}</span>
                                            <span style={{ ...s.colCount, backgroundColor: cs.light, color: cs.header }}>
                                                {col.tasks.length}
                                            </span>
                                        </div>
                                        <button style={s.addTaskBtn} onClick={() => openAdd(col.id)}>
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <path d="M12 5v14M5 12h14"/>
                                            </svg>
                                        </button>
                                    </div>

                                    {/* Color bar */}
                                    <div style={{ height: '3px', backgroundColor: cs.header, borderRadius: '2px', marginBottom: '12px' }}/>

                                    {/* Tasks */}
                                    <Droppable droppableId={String(col.id)}>
                                        {(provided, snapshot) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.droppableProps}
                                                style={{
                                                    ...s.taskList,
                                                    backgroundColor: snapshot.isDraggingOver ? cs.light : 'transparent',
                                                    transition: 'background 0.2s',
                                                }}>
                                                {col.tasks.map((task, idx) => {
                                                    const pc = PRIORITY_COLORS[task.priority || 'MEDIUM'] || PRIORITY_COLORS.MEDIUM;
                                                    const overdue = isOverdue(task.dueDate);
                                                    return (
                                                        <Draggable key={String(task.id)} draggableId={String(task.id)} index={idx}>
                                                            {(provided, snapshot) => (
                                                                <div
                                                                    ref={provided.innerRef}
                                                                    {...provided.draggableProps}
                                                                    {...provided.dragHandleProps}
                                                                    style={{
                                                                        ...s.taskCard,
                                                                        ...provided.draggableProps.style,
                                                                        boxShadow: snapshot.isDragging ? '0 12px 32px rgba(0,0,0,0.15)' : '0 1px 3px rgba(0,0,0,0.06)',
                                                                        borderLeft: `3px solid ${cs.header}`,
                                                                    }}>
                                                                    {/* Priority badge */}
                                                                    <div style={s.taskTop}>
                                                                        <span style={{
                                                                            ...s.priorityBadge,
                                                                            backgroundColor: pc.bg,
                                                                            color: pc.color,
                                                                            border: `1px solid ${pc.border}`,
                                                                        }}>
                                                                            <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: pc.dot }}/>
                                                                            {task.priority || 'MEDIUM'}
                                                                        </span>
                                                                        <div style={s.taskActions}>
                                                                            <button style={s.taskActionBtn} onClick={() => openEdit(task, col.id)}>
                                                                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                                                                                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                                                                                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                                                                </svg>
                                                                            </button>
                                                                            <button style={s.taskActionBtn} onClick={() => deleteTask(task.id)}>
                                                                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                                                                                    <polyline points="3 6 5 6 21 6"/>
                                                                                    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                                                                                    <path d="M10 11v6M14 11v6"/>
                                                                                </svg>
                                                                            </button>
                                                                        </div>
                                                                    </div>

                                                                    {/* Title */}
                                                                    <p style={s.taskTitle}>{task.title}</p>

                                                                    {/* Description */}
                                                                    {task.description && (
                                                                        <p style={s.taskDesc}>{task.description}</p>
                                                                    )}

                                                                    {/* Due date */}
                                                                    {task.dueDate && (
                                                                        <div style={{
                                                                            ...s.dueDateChip,
                                                                            backgroundColor: overdue ? '#fff1f2' : '#f8fafc',
                                                                            color: overdue ? '#e11d48' : '#64748b',
                                                                            border: `1px solid ${overdue ? '#fecdd3' : '#e2e8f0'}`,
                                                                        }}>
                                                                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                                                                <line x1="16" y1="2" x2="16" y2="6"/>
                                                                                <line x1="8" y1="2" x2="8" y2="6"/>
                                                                                <line x1="3" y1="10" x2="21" y2="10"/>
                                                                            </svg>
                                                                            {overdue ? 'Overdue · ' : ''}{task.dueDate}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </Draggable>
                                                    );
                                                })}
                                                {provided.placeholder}
                                            </div>
                                        )}
                                    </Droppable>

                                    {/* Add task button at bottom */}
                                    <button style={s.addTaskBottom} onClick={() => openAdd(col.id)}>
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M12 5v14M5 12h14"/>
                                        </svg>
                                        Add task
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </DragDropContext>
            </div>

            {/* ── Right Panel: Calendar + Stats ── */}
            <div style={s.rightPanel}>
                {/* User info */}
                

                {/* Stats */}
                <div style={s.rpSection}>
                    <p style={s.rpSectionTitle}>TASK OVERVIEW</p>
                    <div style={s.statsGrid}>
                        {columns.map(col => {
                            const cs = getColumnStyle(col.name);
                            return (
                                <div key={col.id} style={s.statItem}>
                                    <div style={{ ...s.statDot, backgroundColor: cs.dot }}/>
                                    <div>
                                        <p style={{ ...s.statNum, color: cs.header }}>{col.tasks.length}</p>
                                        <p style={s.statLbl}>{col.name}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Calendar */}
                <div style={s.rpSection}>
                    <p style={s.rpSectionTitle}>CALENDAR</p>
                    <div style={s.calendar}>
                        {/* Month nav */}
                        <div style={s.calHead}>
                            <button style={s.calNavBtn} onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
                            </button>
                            <span style={s.calMonth}>
                                {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                            </span>
                            <button style={s.calNavBtn} onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                            </button>
                        </div>

                        {/* Day labels */}
                        <div style={s.calDays}>
                            {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
                                <div key={d} style={s.calDayLabel}>{d}</div>
                            ))}
                        </div>

                        {/* Date grid */}
                        <div style={s.calGrid}>
                            {Array.from({ length: firstDay }).map((_, i) => (
                                <div key={`empty-${i}`} style={s.calCell}/>
                            ))}
                            {Array.from({ length: daysInMonth }).map((_, i) => {
                                const day = i + 1;
                                const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                                const isToday = today.getDate() === day && today.getMonth() === currentMonth.getMonth() && today.getFullYear() === currentMonth.getFullYear();
                                const isHighPriority = highPriorityDates.includes(dateStr);
                                const hasDueTask = allTasks.some(t => t.dueDate === dateStr);

                                return (
                                    <div key={day} style={{
                                        ...s.calCell,
                                        ...(isToday ? s.calToday : {}),
                                        ...(isHighPriority ? s.calHighPriority : {}),
                                        ...(hasDueTask && !isHighPriority ? s.calHasTask : {}),
                                    }}>
                                        {day}
                                        {isHighPriority && <div style={s.calDot}/>}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Legend */}
                        <div style={s.calLegend}>
                            <div style={s.legendItem}>
                                <div style={{ ...s.legendDot, backgroundColor: '#e11d48' }}/>
                                <span>High priority</span>
                            </div>
                            <div style={s.legendItem}>
                                <div style={{ ...s.legendDot, backgroundColor: '#6366f1' }}/>
                                <span>Has task</span>
                            </div>
                            <div style={s.legendItem}>
                                <div style={{ ...s.legendDot, backgroundColor: '#4f46e5', border: '2px solid #4f46e5', borderRadius: '50%' }}/>
                                <span>Today</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* High priority tasks */}
                <div style={s.rpSection}>
                    <p style={s.rpSectionTitle}>HIGH PRIORITY</p>
                    {allTasks.filter(t => t.priority === 'HIGH').length === 0 ? (
                        <p style={{ fontSize: '12px', color: '#94a3b8', padding: '8px 0' }}>No high priority tasks</p>
                    ) : (
                        allTasks.filter(t => t.priority === 'HIGH').slice(0, 4).map(task => (
                            <div key={task.id} style={s.rpTask}>
                                <div style={s.rpTaskDot}/>
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <p style={s.rpTaskTitle}>{task.title}</p>
                                    {task.dueDate && (
                                        <p style={{ ...s.rpTaskDate, color: isOverdue(task.dueDate) ? '#e11d48' : '#94a3b8' }}>
                                            {task.dueDate}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* ── Modal ── */}
            {showModal && (
                <div style={s.overlay} onClick={() => setShowModal(false)}>
                    <div style={s.modal} onClick={e => e.stopPropagation()}>
                        <div style={s.modalHead}>
                            <div>
                                <h3 style={s.modalTitle}>{editingTask ? 'Edit Task' : 'New Task'}</h3>
                                <p style={s.modalSub}>{editingTask ? 'Update task details' : 'Add a new task to this column'}</p>
                            </div>
                            <button style={s.closeBtn} onClick={() => setShowModal(false)}>
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
                                    <path d="M18 6L6 18M6 6l12 12"/>
                                </svg>
                            </button>
                        </div>

                        <div style={s.formGrid}>
                            <div style={s.formField}>
                                <label style={s.formLabel}>Task title</label>
                                <input
                                    style={s.formInput}
                                    placeholder="Enter task title..."
                                    value={form.title}
                                    onChange={e => setForm({ ...form, title: e.target.value })}
                                    autoFocus
                                />
                            </div>
                            <div style={s.formField}>
                                <label style={s.formLabel}>Priority</label>
                                <div style={s.priorityGroup}>
                                    {['LOW', 'MEDIUM', 'HIGH'].map(p => {
                                        const pc = PRIORITY_COLORS[p];
                                        return (
                                            <button
                                                key={p}
                                                type="button"
                                                style={{
                                                    ...s.priorityOption,
                                                    backgroundColor: form.priority === p ? pc.bg : 'white',
                                                    color: form.priority === p ? pc.color : '#64748b',
                                                    border: `1.5px solid ${form.priority === p ? pc.border : '#e2e8f0'}`,
                                                    fontWeight: form.priority === p ? '700' : '500',
                                                }}
                                                onClick={() => setForm({ ...form, priority: p })}>
                                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: pc.dot }}/>
                                                {p.charAt(0) + p.slice(1).toLowerCase()}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <div style={s.formField}>
                                <label style={s.formLabel}>Description</label>
                                <textarea
                                    style={s.formTextarea}
                                    placeholder="Add a description..."
                                    value={form.description}
                                    onChange={e => setForm({ ...form, description: e.target.value })}
                                />
                            </div>
                            <div style={s.formField}>
                                <label style={s.formLabel}>Due date</label>
                                <input
                                    style={s.formInput}
                                    type="date"
                                    value={form.dueDate}
                                    onChange={e => setForm({ ...form, dueDate: e.target.value })}
                                />
                            </div>
                        </div>

                        <div style={s.modalFoot}>
                            <button style={s.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
                            <button style={s.saveBtn} onClick={saveTask}>
                                {editingTask ? 'Update Task' : 'Add Task'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const s = {
    layout: { display: 'flex', minHeight: '100vh', fontFamily: "'Inter', sans-serif", backgroundColor: '#f8fafc' },
    loadWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '12px' },
    spinner: { width: '28px', height: '28px', border: '2.5px solid #e2e8f0', borderTop: '2.5px solid #4f46e5', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },

    // Sidebar
    sidebar: { width: '200px', backgroundColor: '#0f172a', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'fixed', height: '100vh', top: 0, left: 0, zIndex: 50, flexShrink: 0 },
    sidebarTop: { padding: '20px 12px', flex: 1, overflowY: 'auto' },
    brand: { display: 'flex', alignItems: 'center', gap: '9px', padding: '4px 8px', marginBottom: '28px', cursor: 'pointer' },
    brandIcon: { width: '32px', height: '32px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    brandName: { fontSize: '15px', fontWeight: '700', color: 'white', letterSpacing: '-0.3px' },
    navSection: { marginBottom: '20px' },
    navLabel: { fontSize: '10px', fontWeight: '700', color: '#374151', letterSpacing: '1.2px', padding: '0 8px', marginBottom: '4px' },
    navItem: { display: 'flex', alignItems: 'center', gap: '9px', padding: '8px 10px', borderRadius: '8px', cursor: 'pointer', marginBottom: '1px' },
    navActive: { backgroundColor: 'rgba(99,102,241,0.15)' },
    sidebarBot: { padding: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' },
    userRow: { display: 'flex', alignItems: 'center', gap: '9px', padding: '10px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.04)', marginBottom: '10px' },
    sideAvatar: { width: '30px', height: '30px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '11px', flexShrink: 0 },
    sideUserName: { fontSize: '12px', fontWeight: '600', color: '#e2e8f0', margin: 0 },
    sideUserRole: { fontSize: '11px', color: '#475569', margin: 0 },
    signOutBtn: { width: '100%', padding: '8px', backgroundColor: 'transparent', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', fontFamily: "'Inter', sans-serif" },

    // Center
    center: { marginLeft: '240px', flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, marginRight: '280px' },
    topbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', backgroundColor: 'white', borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0, zIndex: 40 },
    topLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
    backBtn: { width: '32px', height: '32px', backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    breadcrumb: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' },
    breadCrumbLink: { color: '#94a3b8', cursor: 'pointer', fontWeight: '500' },
    breadSep: { color: '#cbd5e1' },
    breadCurrent: { color: '#334155', fontWeight: '600' },
    topRight: { display: 'flex', alignItems: 'center', gap: '10px' },
    searchBox: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '9px', padding: '7px 12px', width: '200px' },
    searchIn: { border: 'none', outline: 'none', backgroundColor: 'transparent', fontSize: '12px', color: '#334155', fontFamily: "'Inter', sans-serif", width: '100%' },
    filterWrap: { display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '9px', padding: '7px 12px' },
    filterSelect: { border: 'none', outline: 'none', backgroundColor: 'transparent', fontSize: '12px', color: '#334155', fontFamily: "'Inter', sans-serif", cursor: 'pointer' },
    topbarAvatar: { width: '32px', height: '32px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '12px' },

    boardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px 16px' },
    boardTitle: { fontSize: '22px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px', margin: 0 },
    boardSub: { fontSize: '12px', color: '#94a3b8', margin: '3px 0 0' },
    headRight: { display: 'flex', gap: '6px' },
    filterPill: { padding: '6px 14px', borderRadius: '20px', border: '1.5px solid #e2e8f0', backgroundColor: 'white', fontSize: '12px', fontWeight: '500', color: '#64748b', cursor: 'pointer', fontFamily: "'Inter', sans-serif" },
    filterPillActive: { backgroundColor: '#eef2ff', color: '#4f46e5', borderColor: '#c7d2fe', fontWeight: '600' },

    board: { display: 'flex', gap: '12px', padding: '0 24px 24px', overflowX: 'auto', flex: 1, alignItems: 'flex-start', justifyContent: 'center' },
    col: { minWidth: '220px', maxWidth: '220px', backgroundColor: 'white', borderRadius: '14px', padding: '16px', border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' },
    colHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
    colHeadLeft: { display: 'flex', alignItems: 'center', gap: '8px' },
    colName: { fontSize: '13px', fontWeight: '700', color: '#0f172a', letterSpacing: '-0.1px' },
    colCount: { fontSize: '11px', fontWeight: '700', padding: '2px 7px', borderRadius: '20px' },
    addTaskBtn: { width: '26px', height: '26px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b' },
    taskList: { minHeight: '80px', borderRadius: '8px', padding: '2px', marginBottom: '8px' },

    taskCard: { backgroundColor: 'white', borderRadius: '10px', padding: '12px', marginBottom: '8px', cursor: 'grab', border: '1px solid #f1f5f9', transition: 'box-shadow 0.2s' },
    taskTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
    priorityBadge: { display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '20px', letterSpacing: '0.2px' },
    taskActions: { display: 'flex', gap: '4px' },
    taskActionBtn: { width: '24px', height: '24px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    taskTitle: { fontSize: '13px', fontWeight: '600', color: '#0f172a', margin: '0 0 6px', lineHeight: '1.4', letterSpacing: '-0.1px' },
    taskDesc: { fontSize: '11px', color: '#94a3b8', margin: '0 0 8px', lineHeight: '1.5' },
    dueDateChip: { display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: '500', padding: '4px 8px', borderRadius: '6px', marginTop: '4px' },

    addTaskBottom: { width: '100%', padding: '9px', backgroundColor: '#f8fafc', border: '1.5px dashed #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '500', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontFamily: "'Inter', sans-serif" },

    // Right panel
    rightPanel: { width: '260px', backgroundColor: 'white', borderLeft: '1px solid #f1f5f9', position: 'fixed', right: 0, top: 0, height: '100vh', overflowY: 'auto', padding: '20px 16px', zIndex: 40 },
    rpUser: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' },
    rpAvatar: { width: '40px', height: '40px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '15px', flexShrink: 0 },
    rpName: { fontSize: '13px', fontWeight: '700', color: '#0f172a', margin: 0 },
    rpRole: { fontSize: '11px', color: '#94a3b8', margin: 0 },
    rpSection: { marginBottom: '24px' },
    rpSectionTitle: { fontSize: '10px', fontWeight: '700', color: '#94a3b8', letterSpacing: '1px', marginBottom: '12px' },

    statsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' },
    statItem: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' },
    statDot: { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },
    statNum: { fontSize: '18px', fontWeight: '800', margin: 0, letterSpacing: '-0.5px' },
    statLbl: { fontSize: '10px', color: '#94a3b8', margin: 0, fontWeight: '500' },

    // Calendar
    calendar: { backgroundColor: '#f8fafc', borderRadius: '12px', padding: '14px', border: '1px solid #f1f5f9' },
    calHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
    calNavBtn: { width: '24px', height: '24px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    calMonth: { fontSize: '12px', fontWeight: '700', color: '#0f172a' },
    calDays: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '4px' },
    calDayLabel: { fontSize: '10px', fontWeight: '600', color: '#94a3b8', textAlign: 'center', padding: '2px 0' },
    calGrid: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' },
    calCell: { fontSize: '11px', fontWeight: '500', color: '#475569', textAlign: 'center', padding: '5px 2px', borderRadius: '6px', position: 'relative', cursor: 'default' },
    calToday: { backgroundColor: '#4f46e5', color: 'white', fontWeight: '700', borderRadius: '6px' },
    calHighPriority: { backgroundColor: '#fff1f2', color: '#e11d48', fontWeight: '700' },
    calHasTask: { backgroundColor: '#eef2ff', color: '#4f46e5', fontWeight: '600' },
    calDot: { width: '4px', height: '4px', backgroundColor: '#e11d48', borderRadius: '50%', position: 'absolute', bottom: '2px', left: '50%', transform: 'translateX(-50%)' },
    calLegend: { display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' },
    legendItem: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px', color: '#94a3b8', fontWeight: '500' },
    legendDot: { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },

    rpTask: { display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '8px', backgroundColor: '#fff1f2', borderRadius: '8px', marginBottom: '6px', border: '1px solid #fecdd3' },
    rpTaskDot: { width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#e11d48', flexShrink: 0, marginTop: '4px' },
    rpTaskTitle: { fontSize: '12px', fontWeight: '600', color: '#0f172a', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
    rpTaskDate: { fontSize: '11px', margin: '2px 0 0', fontWeight: '500' },

    // Modal
    overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
    modal: { backgroundColor: 'white', borderRadius: '20px', padding: '32px', width: '480px', boxShadow: '0 24px 64px rgba(0,0,0,0.15)', animation: 'slideIn 0.25s ease' },
    modalHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
    modalTitle: { fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.3px' },
    modalSub: { fontSize: '13px', color: '#94a3b8', margin: '3px 0 0' },
    closeBtn: { width: '28px', height: '28px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    formGrid: { display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' },
    formField: {},
    formLabel: { display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '6px', letterSpacing: '0.2px' },
    formInput: { width: '100%', padding: '10px 13px', borderRadius: '9px', border: '1.5px solid #e2e8f0', fontSize: '13px', outline: 'none', boxSizing: 'border-box', fontFamily: "'Inter', sans-serif", color: '#0f172a', backgroundColor: '#fafafa' },
    formTextarea: { width: '100%', padding: '10px 13px', borderRadius: '9px', border: '1.5px solid #e2e8f0', fontSize: '13px', outline: 'none', boxSizing: 'border-box', fontFamily: "'Inter', sans-serif", color: '#0f172a', backgroundColor: '#fafafa', minHeight: '80px', resize: 'vertical' },
    priorityGroup: { display: 'flex', gap: '8px' },
    priorityOption: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '8px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontFamily: "'Inter', sans-serif' " },
    modalFoot: { display: 'flex', gap: '10px', justifyContent: 'flex-end' },
    cancelBtn: { padding: '10px 18px', backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#475569', fontFamily: "'Inter', sans-serif" },
    saveBtn: { padding: '10px 20px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: "'Inter', sans-serif", boxShadow: '0 4px 12px rgba(79,70,229,0.3)' },
};

export default BoardDetail;