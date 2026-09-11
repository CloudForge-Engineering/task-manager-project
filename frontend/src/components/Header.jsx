
function Header({ user, onLogout }) {
    return (
        <header className="header">
            <div>
                <h1>Three-Tier Task Manager</h1>
                <p>Cloud DevOps Portfolio Project</p>
            </div>

            {user && (
                <div className="header-user">
                    <span>Welcome, {user.name}</span>

                    <button
                        className="logout-btn"
                        onClick={onLogout}
                    >
                        Logout
                    </button>
                </div>
            )}
        </header>
    );
}

export default Header;
