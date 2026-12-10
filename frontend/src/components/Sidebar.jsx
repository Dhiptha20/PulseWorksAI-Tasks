function Sidebar({ activePage, setActivePage }) {
    return (
        <aside className="sidebar">

            <div className="brand">
                <div className="brand-logo">P</div>

                <div className="brand-text">
                    <h2>PulseWorks</h2>
                    <span>WORKSPACE</span>
                </div>
            </div>

            <div className="sidebar-section">
                <p className="side-label">WORKSPACE</p>

                <button
                    className={`nav-item ${
                        activePage === 'overview' ? 'active' : ''
                    }`}
                    onClick={() => setActivePage('overview')}
                >
                    <span className="nav-icon">▦</span>
                    Overview
                </button>

                <button
                    className={`nav-item ${
                        activePage === 'mytasks' ? 'active' : ''
                    }`}
                    onClick={() => setActivePage('mytasks')}
                >
                    <span className="nav-icon">◷</span>
                    My Tasks
                </button>

                <button
                    className={`nav-item ${
                        activePage === 'aisummariser' ? 'active' : ''
                    }`}
                    onClick={() => setActivePage('aisummariser')}
                >
                    <span className="nav-icon">✦</span>
                    Workspace AI
                </button>

                <button className="nav-item" type="button" disabled>
                    <span className="nav-icon">↗</span>
                    Analytics
                </button>

                <button className="nav-item" type="button" disabled>
                    <span className="nav-icon">◉</span>
                    Admin
                </button>

                <button className="nav-item" type="button" disabled>
                    <span className="nav-icon">⚙</span>
                    Settings
                </button>
            </div>

            <div className="sidebar-bottom">
                <div className="sidebar-profile">

                    <div className="profile-avatar">
                        PW
                    </div>

                    <div className="profile-info">
                        <strong>My Workspace</strong>
                        <span>Personal account</span>
                    </div>

                    <span className="profile-menu">···</span>

                </div>
            </div>

        </aside>
    );
}

export default Sidebar;