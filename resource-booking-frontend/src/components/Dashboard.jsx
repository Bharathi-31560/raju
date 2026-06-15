import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { resourceService, bookingService, authService } from '../services/api'

const Dashboard = () => {
  const navigate = useNavigate()
  const [userName, setUserName] = useState('')
  const [userRole, setUserRole] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [stats, setStats] = useState({
    totalResources: 0,
    availableResources: 0,
    myBookings: 0,
    totalUsers: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get user info from localStorage
    const name = localStorage.getItem('userName') || 'User'
    const role = localStorage.getItem('userRole') || '1'
    const email = localStorage.getItem('userEmail') || ''
    const token = localStorage.getItem('token')
    
    console.log('Dashboard loaded - Token:', token ? 'Yes' : 'No')
    console.log('User name:', name)
    console.log('User role:', role)
    
    setUserName(name)
    setUserRole(role)
    setUserEmail(email)
    
    // If no token, redirect to login
    if (!token || token === '' || token === 'null') {
      toast.error('Please login to continue')
      navigate('/login')
      return
    }
    
    // Fetch dashboard statistics
    fetchDashboardStats(role)
  }, [navigate])

  const fetchDashboardStats = async (role) => {
    try {
      setLoading(true)
      
      // Get all resources
      const resourcesRes = await resourceService.getAllResources()
      let total = 0, available = 0
      if (resourcesRes.code === 200) {
        const resources = resourcesRes.resources || []
        total = resources.length
        available = resources.filter(r => r.available_quantity > 0).length
      }
      
      // Get user's bookings
      const bookingsRes = await bookingService.getMyBookings()
      let bookingsCount = 0
      if (bookingsRes.code === 200) {
        bookingsCount = (bookingsRes.bookings || []).length
      }
      
      // If admin, get total users count (optional)
      let totalUsers = 0
      if (role === '2' || role === '3') {
        // You can add an API call to get total users
        // For now, set to 0
        totalUsers = 0
      }
      
      setStats({
        totalResources: total,
        availableResources: available,
        myBookings: bookingsCount,
        totalUsers: totalUsers
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
      toast.error('Could not load dashboard statistics')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    toast.success('Logged out successfully!')
    navigate('/login')
  }

  const getRoleName = (role) => {
    if (role === '1') return 'Normal User'
    if (role === '2') return 'Administrator'
    if (role === '3') return 'Super Administrator'
    return 'User'
  }

  const getRoleColor = (role) => {
    if (role === '1') return '#48bb78'
    if (role === '2') return '#4299e1'
    if (role === '3') return '#ed8936'
    return '#a0aec0'
  }

  const getRoleIcon = (role) => {
    if (role === '1') return '👤'
    if (role === '2') return '👑'
    if (role === '3') return '⭐'
    return '👤'
  }

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Welcome Section with Role Badge */}
        <div style={styles.welcomeSection}>
          <div style={styles.welcomeIcon}>{getRoleIcon(userRole)}</div>
          <div style={styles.welcomeText}>
            <h1 style={styles.title}>Welcome back, {userName}! 🎉</h1>
            <p style={styles.subtitle}>Here's what's happening with your account today.</p>
          </div>
          <div style={{...styles.roleBadge, backgroundColor: getRoleColor(userRole)}}>
            {getRoleName(userRole)}
          </div>
        </div>
        
        {/* Stats Cards */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>📦</div>
            <div style={styles.statInfo}>
              <h3>Total Resources</h3>
              <p>{stats.totalResources}</p>
            </div>
          </div>
          
          <div style={styles.statCard}>
            <div style={styles.statIcon}>✅</div>
            <div style={styles.statInfo}>
              <h3>Available Resources</h3>
              <p>{stats.availableResources}</p>
            </div>
          </div>
          
          <div style={styles.statCard}>
            <div style={styles.statIcon}>📋</div>
            <div style={styles.statInfo}>
              <h3>My Bookings</h3>
              <p>{stats.myBookings}</p>
            </div>
          </div>
          
          {userRole !== '1' && (
            <div style={styles.statCard}>
              <div style={styles.statIcon}>👥</div>
              <div style={styles.statInfo}>
                <h3>Total Users</h3>
                <p>{stats.totalUsers || 'N/A'}</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Quick Actions */}
        <div style={styles.quickActions}>
          <h3 style={styles.sectionTitle}>Quick Actions</h3>
          <div style={styles.actionGrid}>
            <div style={styles.actionCard} onClick={() => navigate('/resources')}>
              <div style={styles.actionIcon}>🔍</div>
              <h4>Browse Resources</h4>
              <p>View and book available resources</p>
            </div>
            
            <div style={styles.actionCard} onClick={() => navigate('/my-bookings')}>
              <div style={styles.actionIcon}>📅</div>
              <h4>My Bookings</h4>
              <p>Check your booking history</p>
            </div>
            
            {(userRole === '2' || userRole === '3') && (
              <div style={styles.actionCard} onClick={() => navigate('/admin')}>
                <div style={styles.actionIcon}>⚙️</div>
                <h4>Admin Panel</h4>
                <p>Manage resources and users</p>
              </div>
            )}
            
            <div style={styles.actionCard} onClick={handleLogout}>
              <div style={styles.actionIcon}>🚪</div>
              <h4>Logout</h4>
              <p>Sign out of your account</p>
            </div>
          </div>
        </div>
        
        {/* User Info Section */}
        <div style={styles.userInfoSection}>
          <h3 style={styles.sectionTitle}>Account Information</h3>
          <div style={styles.infoGrid}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Username:</span>
              <span style={styles.infoValue}>{userName}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Email:</span>
              <span style={styles.infoValue}>{userEmail || 'Not provided'}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Role:</span>
              <span style={{...styles.infoValue, color: getRoleColor(userRole)}}>
                {getRoleName(userRole)}
              </span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Status:</span>
              <span style={{...styles.infoValue, color: '#48bb78'}}>Active ✓</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
    minHeight: 'calc(100vh - 80px)'
  },
  card: {
    background: 'white',
    borderRadius: '20px',
    padding: '30px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
  },
  welcomeSection: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '15px',
    marginBottom: '30px',
    paddingBottom: '20px',
    borderBottom: '2px solid #f0f0f0'
  },
  welcomeIcon: {
    fontSize: '50px'
  },
  welcomeText: {
    flex: 1
  },
  title: {
    fontSize: '28px',
    color: '#333',
    marginBottom: '5px'
  },
  subtitle: {
    fontSize: '14px',
    color: '#666'
  },
  roleBadge: {
    padding: '8px 16px',
    borderRadius: '20px',
    color: 'white',
    fontSize: '14px',
    fontWeight: 'bold'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px',
    marginBottom: '40px'
  },
  statCard: {
    background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
    borderRadius: '15px',
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    transition: 'transform 0.2s'
  },
  statIcon: {
    fontSize: '40px'
  },
  statInfo: {
    flex: 1
  },
  statInfo: {
    flex: 1
  },
  sectionTitle: {
    fontSize: '18px',
    color: '#333',
    marginBottom: '20px'
  },
  quickActions: {
    marginBottom: '40px'
  },
  actionGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px'
  },
  actionCard: {
    background: 'white',
    border: '2px solid #e0e0e0',
    borderRadius: '15px',
    padding: '20px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  actionIcon: {
    fontSize: '40px',
    marginBottom: '10px'
  },
  userInfoSection: {
    background: '#f8f9fa',
    borderRadius: '15px',
    padding: '20px'
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px'
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    background: 'white',
    borderRadius: '10px'
  },
  infoLabel: {
    fontWeight: 'bold',
    color: '#666'
  },
  infoValue: {
    color: '#333'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px'
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #667eea',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '20px'
  }
}

// Add keyframes for spinner
const styleSheet = document.createElement("style")
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .stat-card:hover, .action-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 5px 20px rgba(0,0,0,0.1);
  }
`
document.head.appendChild(styleSheet)

export default Dashboard