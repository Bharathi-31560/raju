import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const Navbar = () => {
  const navigate = useNavigate()
  // Get role from localStorage (set during login from database)
  const userRole = localStorage.getItem('userRole')
  const userName = localStorage.getItem('userName')
  const userRoleNum = userRole ? parseInt(userRole) : 0

  const handleLogout = () => {
    // Clear all localStorage
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
    localStorage.removeItem('userName')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userPhone')
    
    toast.success('Logged out successfully!')
    navigate('/login')
  }

  // Get role name based on role number from database
  const getRoleName = () => {
    if (userRoleNum === 1) return 'User'
    if (userRoleNum === 2) return 'Admin'
    if (userRoleNum === 3) return 'Super Admin'
    return 'Guest'
  }

  // Get role color for display
  const getRoleColor = () => {
    if (userRoleNum === 1) return '#48bb78'      // Green for User
    if (userRoleNum === 2) return '#4299e1'      // Blue for Admin
    if (userRoleNum === 3) return '#ed8936'      // Orange for Super Admin
    return '#a0aec0'
  }

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        <Link to="/dashboard" style={styles.brand}>
          <span style={styles.brandIcon}>📚</span>
          <span style={styles.brandText}>Resource Booking System</span>
        </Link>
        
        <div style={styles.menu}>
          {/* Everyone can see these - All users */}
          <Link to="/dashboard" style={styles.link}>
            <span style={styles.linkIcon}>🏠</span> Dashboard
          </Link>
          <Link to="/resources" style={styles.link}>
            <span style={styles.linkIcon}>📦</span> Resources
          </Link>
          <Link to="/my-bookings" style={styles.link}>
            <span style={styles.linkIcon}>📋</span> My Bookings
          </Link>
          
          {/* Admin Panel - ONLY visible if user has role 2 or 3 (Admin or Super Admin) */}
          {/* This is AUTOMATIC based on database role */}
          {(userRoleNum === 2 || userRoleNum === 3) && (
            <Link to="/admin" style={{...styles.link, ...styles.adminLink}}>
              <span style={styles.linkIcon}>⚙️</span> Admin Panel
            </Link>
          )}
          
          {/* System Settings - ONLY visible if user has role 3 (Super Admin) */}
          {/* This is AUTOMATIC based on database role */}
          {userRoleNum === 3 && (
            <Link to="/system" style={{...styles.link, ...styles.superAdminLink}}>
              <span style={styles.linkIcon}>🔧</span> System Settings
            </Link>
          )}
          
          {/* User Info - Shows role automatically detected from database */}
          <div style={{...styles.userInfo, borderColor: getRoleColor()}}>
            <span style={styles.userIcon}>👤</span>
            <span style={styles.userName}>{userName || 'User'}</span>
            <span style={{...styles.userRoleBadge, backgroundColor: getRoleColor()}}>
              {getRoleName()}
            </span>
          </div>
          
          {/* Logout Button */}
          <button onClick={handleLogout} style={styles.logoutButton}>
            <span style={styles.linkIcon}>🚪</span> Logout
          </button>
        </div>
      </div>
    </nav>
  )
}

const styles = {
  navbar: {
    background: 'white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    padding: '12px 0',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    backdropFilter: 'blur(10px)',
    backgroundColor: 'rgba(255,255,255,0.95)'
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 20px',
    flexWrap: 'wrap',
    gap: '10px'
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textDecoration: 'none',
    transition: 'transform 0.2s'
  },
  brandIcon: {
    fontSize: '24px'
  },
  brandText: {
    fontSize: '18px',
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  menu: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    flexWrap: 'wrap'
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    color: '#4a5568',
    textDecoration: 'none',
    padding: '8px 14px',
    borderRadius: '8px',
    transition: 'all 0.3s ease',
    fontSize: '14px',
    fontWeight: '500'
  },
  linkIcon: {
    fontSize: '16px'
  },
  adminLink: {
    background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
    color: '#667eea',
    fontWeight: '600'
  },
  superAdminLink: {
    background: 'linear-gradient(135deg, #ed893615 0%, #dd6b2015 100%)',
    color: '#ed8936',
    fontWeight: '600'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '5px 12px',
    borderRadius: '20px',
    backgroundColor: '#f7fafc',
    border: '1px solid #e2e8f0'
  },
  userIcon: {
    fontSize: '14px'
  },
  userName: {
    fontSize: '13px',
    fontWeight: '500',
    color: '#2d3748'
  },
  userRoleBadge: {
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '10px',
    fontWeight: 'bold',
    color: 'white'
  },
  logoutButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    padding: '8px 16px',
    background: '#f56565',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.3s ease'
  }
}

// Add hover effects
const styleSheet = document.createElement("style")
styleSheet.textContent = `
  a:hover {
    background-color: #f7fafc;
    transform: translateY(-1px);
  }
  button:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(245, 101, 101, 0.3);
  }
  a, button {
    transition: all 0.2s ease;
  }
`
document.head.appendChild(styleSheet)

export default Navbar