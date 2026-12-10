import Sidebar from '../components/Sidebar.jsx';

function AppLayout({ children, navigate }) {
  return <div className="app-shell"><div className="app-body"><Sidebar navigate={navigate} /><main className="main-content"><header className="topbar"><div className="topbar-title">Tasks workspace</div></header>{children}</main></div></div>;
}

export default AppLayout;