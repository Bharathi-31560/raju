import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { resourceService, userService, bookingService } from '../services/api'
import toast from 'react-hot-toast'

const AdminPanel = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('resources')
  const [loading, setLoading] = useState(true)
  
  // Resources state
  const [resources, setResources] = useState([])
  const [showAddResourceModal, setShowAddResourceModal] = useState(false)
  const [showEditResourceModal, setShowEditResourceModal] = useState(false)
  const [editingResource, setEditingResource] = useState(null)
  const [newResource, setNewResource] = useState({
    resource_name: '',
    resource_type: '',
    description: '',
    total_quantity: 0,
    available_quantity: 0
  })
  
  // Users state
  const [users, setUsers] = useState([])
  const [showAddUserModal, setShowAddUserModal] = useState(false)
  const [showEditUserModal, setShowEditUserModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [newUser, setNewUser] = useState({
    fullname: '',
    email: '',
    password: '',
    phone: '',
    role: 1
  })
  
  // Bookings state
  const [bookings, setBookings] = useState([])

  const userRole = localStorage.getItem('userRole')
  const userRoleNum = userRole ? parseInt(userRole) : 0

  useEffect(() => {
    if (userRoleNum < 2) {
      toast.error('Access denied! Admin privileges required.')
      navigate('/dashboard')
      return
    }
    fetchData()
  }, [activeTab])

  const fetchData = async () => {
    setLoading(true)
    try {
      if (activeTab === 'resources') {
        await fetchResources()
      } else if (activeTab === 'users') {
        await fetchUsers()
      } else if (activeTab === 'bookings') {
        await fetchAllBookings()
      }
    } catch (error) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const fetchResources = async () => {
    try {
      const response = await resourceService.getAllResources()
      console.log('Resources response:', response)
      if (response.code === 200) {
        setResources(response.resources || [])
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Failed to fetch resources')
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await userService.getAllUsers(1, 100)
      if (response.code === 200) {
        setUsers(response.users || [])
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Failed to fetch users')
    }
  }

  const fetchAllBookings = async () => {
    try {
      const response = await bookingService.getAllBookings()
      if (response.code === 200) {
        setBookings(response.bookings || [])
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Failed to fetch bookings')
    }
  }

  // ==================== Resource CRUD Operations ====================
  const handleAddResource = async (e) => {
  e.preventDefault()
  
  console.log('=== handleAddResource called ===')
  console.log('Current newResource state:', newResource)
  
  // Validation
  if (!newResource.resource_name || newResource.resource_name.trim() === '') {
    toast.error('Resource Name is required')
    return
  }
  if (!newResource.resource_type || newResource.resource_type.trim() === '') {
    toast.error('Resource Type is required')
    return
  }
  if (newResource.total_quantity <= 0) {
    toast.error('Total Quantity must be greater than 0')
    return
  }
  
  // Create clean data object
  const resourceData = {
    resource_name: newResource.resource_name.trim(),
    resource_type: newResource.resource_type.trim(),
    description: newResource.description || '',
    total_quantity: Number(newResource.total_quantity),
    available_quantity: Number(newResource.available_quantity)
  }
  
  console.log('Sending resource data:', resourceData)
  
  try {
    const response = await resourceService.addResource(resourceData)
    console.log('Add resource response:', response)
    
    if (response.code === 200) {
      toast.success('Resource added successfully')
      setShowAddResourceModal(false)
      setNewResource({
        resource_name: '',
        resource_type: '',
        description: '',
        total_quantity: 0,
        available_quantity: 0
      })
      await fetchResources()
    } else {
      toast.error(response.message || 'Failed to add resource')
    }
  } catch (error) {
    console.error('Add resource error:', error)
    toast.error('Error adding resource: ' + (error.response?.data?.message || error.message))
  }
}

  const handleUpdateResource = async (e) => {
    e.preventDefault()
    
    if (!editingResource) {
      toast.error('No resource selected for editing')
      return
    }
    
    const resourceId = editingResource.resource_id || editingResource.resourceId
    console.log('=== handleUpdateResource ===')
    console.log('Resource ID:', resourceId)
    console.log('Editing Resource:', editingResource)
    
    if (!resourceId) {
      toast.error('Invalid resource ID')
      return
    }
    
    if (!editingResource.resource_name || editingResource.resource_name.trim() === '') {
      toast.error('Resource Name is required')
      return
    }
    if (!editingResource.resource_type || editingResource.resource_type.trim() === '') {
      toast.error('Resource Type is required')
      return
    }
    if (editingResource.total_quantity <= 0) {
      toast.error('Total Quantity must be greater than 0')
      return
    }
    
    try {
      const updateData = {
        resource_name: editingResource.resource_name,
        resource_type: editingResource.resource_type,
        description: editingResource.description || '',
        total_quantity: Number(editingResource.total_quantity),
        available_quantity: Number(editingResource.available_quantity)
      }
      
      console.log('Sending update data:', updateData)
      
      const response = await resourceService.updateResource(resourceId, updateData)
      console.log('Update response:', response)
      
      if (response.code === 200) {
        toast.success('Resource updated successfully')
        setShowEditResourceModal(false)
        setEditingResource(null)
        await fetchResources()
      } else {
        toast.error(response.message || 'Failed to update resource')
      }
    } catch (error) {
      console.error('Update error:', error)
      toast.error('Error updating resource: ' + (error.response?.data?.message || error.message))
    }
  }

  const handleDeleteResource = async (id) => {
    if (window.confirm('Are you sure you want to delete this resource?')) {
      try {
        const response = await resourceService.deleteResource(id)
        if (response.code === 200) {
          toast.success('Resource deleted successfully')
          await fetchResources()
        } else {
          toast.error(response.message || 'Failed to delete resource')
        }
      } catch (error) {
        toast.error('Error deleting resource')
      }
    }
  }

  // ==================== User CRUD Operations ====================
  
  const handleAddUser = async (e) => {
    e.preventDefault()
    
    if (!newUser.fullname || newUser.fullname.trim() === '') {
      toast.error('Full Name is required')
      return
    }
    if (!newUser.email || newUser.email.trim() === '') {
      toast.error('Email is required')
      return
    }
    if (!newUser.password || newUser.password.trim() === '') {
      toast.error('Password is required')
      return
    }
    
    try {
      const response = await userService.addUser(newUser)
      if (response.code === 200) {
        toast.success('User added successfully')
        setShowAddUserModal(false)
        setNewUser({
          fullname: '',
          email: '',
          password: '',
          phone: '',
          role: 1
        })
        await fetchUsers()
      } else {
        toast.error(response.message || 'Failed to add user')
      }
    } catch (error) {
      toast.error('Error adding user')
    }
  }

  const handleUpdateUser = async (e) => {
    e.preventDefault()
    
    if (!editingUser) {
      toast.error('No user selected for editing')
      return
    }
    
    try {
      const response = await userService.updateUser(editingUser.id, editingUser)
      if (response.code === 200) {
        toast.success('User updated successfully')
        setShowEditUserModal(false)
        setEditingUser(null)
        await fetchUsers()
      } else {
        toast.error(response.message || 'Failed to update user')
      }
    } catch (error) {
      toast.error('Error updating user')
    }
  }

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const response = await userService.deleteUser(id)
        if (response.code === 200) {
          toast.success('User deleted successfully')
          await fetchUsers()
        } else {
          toast.error(response.message || 'Failed to delete user')
        }
      } catch (error) {
        toast.error('Error deleting user')
      }
    }
  }

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Cancel this booking?')) {
      try {
        const response = await bookingService.cancelBooking(bookingId)
        if (response.code === 200) {
          toast.success('Booking cancelled successfully')
          await fetchAllBookings()
        } else {
          toast.error(response.message || 'Failed to cancel booking')
        }
      } catch (error) {
        toast.error('Error cancelling booking')
      }
    }
  }

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <h2>Admin Panel</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        {userRoleNum === 3 ? '🌟 Super Admin Access - Full Control' : '👑 Admin Access'}
      </p>
      
      {/* Tab Buttons */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '1px solid #ddd', paddingBottom: '10px', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('resources')} style={{ padding: '10px 20px', background: activeTab === 'resources' ? '#667eea' : '#f0f0f0', color: activeTab === 'resources' ? 'white' : '#333', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>📦 Resources</button>
        <button onClick={() => setActiveTab('users')} style={{ padding: '10px 20px', background: activeTab === 'users' ? '#667eea' : '#f0f0f0', color: activeTab === 'users' ? 'white' : '#333', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>👥 Users</button>
        <button onClick={() => setActiveTab('bookings')} style={{ padding: '10px 20px', background: activeTab === 'bookings' ? '#667eea' : '#f0f0f0', color: activeTab === 'bookings' ? 'white' : '#333', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>📋 All Bookings</button>
      </div>

      {/* Resources Tab */}
      {activeTab === 'resources' && (
        <div>
          <button onClick={() => setShowAddResourceModal(true)} style={{ padding: '10px 20px', background: '#48bb78', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', marginBottom: '20px' }}>+ Add New Resource</button>
          
          {resources.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', background: '#f7f7f7', borderRadius: '10px' }}>
              <p>No resources found. Click "Add New Resource" to create one.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '10px', overflow: 'hidden' }}>
                <thead>
                  <tr style={{ background: '#667eea', color: 'white' }}>
                    <th style={{ padding: '12px', textAlign: 'left' }}>ID</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Total</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Available</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {resources.map((resource) => (
                    <tr key={resource.resourceId || resource.resource_id} style={{ borderBottom: '1px solid #ddd' }}>
                      <td style={{ padding: '12px' }}>{resource.resourceId || resource.resource_id}</td>
                      <td style={{ padding: '12px' }}>{resource.resourceName || resource.resource_name}</td>
                      <td style={{ padding: '12px' }}>{resource.resourceType || resource.resource_type}</td>
                      <td style={{ padding: '12px' }}>{resource.totalQuantity || resource.total_quantity}</td>
                      <td style={{ padding: '12px' }}>{resource.availableQuantity || resource.available_quantity}</td>
                      <td style={{ padding: '12px' }}>
                        <button 
                          onClick={() => { 
                            console.log('Edit button clicked - resource:', resource)
                            const resourceToEdit = {
                              resource_id: resource.resourceId || resource.resource_id,
                              resource_name: resource.resourceName || resource.resource_name,
                              resource_type: resource.resourceType || resource.resource_type,
                              description: resource.description || '',
                              total_quantity: resource.totalQuantity || resource.total_quantity,
                              available_quantity: resource.availableQuantity || resource.available_quantity
                            }
                            console.log('Setting editingResource to:', resourceToEdit)
                            setEditingResource(resourceToEdit)
                            setShowEditResourceModal(true)
                          }} 
                          style={{ padding: '5px 10px', background: '#4299e1', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', marginRight: '5px' }}
                        >
                          Edit
                        </button>
                        <button onClick={() => handleDeleteResource(resource.resourceId || resource.resource_id)} style={{ padding: '5px 10px', background: '#f56565', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Delete</button>
                       </td>
                     </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <button onClick={() => setShowAddUserModal(true)} style={{ padding: '10px 20px', background: '#48bb78', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', marginBottom: '20px' }}>+ Add New User</button>
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '10px', overflow: 'hidden' }}>
              <thead>
                <tr style={{ background: '#667eea', color: 'white' }}>
                  <th style={{ padding: '12px' }}>ID</th><th style={{ padding: '12px' }}>Name</th><th style={{ padding: '12px' }}>Email</th><th style={{ padding: '12px' }}>Phone</th><th style={{ padding: '12px' }}>Role</th><th style={{ padding: '12px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '12px' }}>{user.id}</td>
                    <td style={{ padding: '12px' }}>{user.fullname}</td>
                    <td style={{ padding: '12px' }}>{user.email}</td>
                    <td style={{ padding: '12px' }}>{user.phone}</td>
                    <td style={{ padding: '12px' }}>{user.role === 1 ? 'User' : user.role === 2 ? 'Admin' : 'Super Admin'}</td>
                    <td style={{ padding: '12px' }}>
                      <button onClick={() => { setEditingUser(user); setShowEditUserModal(true); }} style={{ padding: '5px 10px', background: '#4299e1', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', marginRight: '5px' }}>Edit</button>
                      <button onClick={() => handleDeleteUser(user.id)} style={{ padding: '5px 10px', background: '#f56565', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '10px', overflow: 'hidden' }}>
            <thead>
              <tr style={{ background: '#667eea', color: 'white' }}>
                <th style={{ padding: '12px' }}>ID</th><th style={{ padding: '12px' }}>User ID</th><th style={{ padding: '12px' }}>Resource ID</th><th style={{ padding: '12px' }}>Qty</th><th style={{ padding: '12px' }}>Status</th><th style={{ padding: '12px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.bookingId || booking.booking_id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '12px' }}>{booking.bookingId || booking.booking_id}</td>
                  <td style={{ padding: '12px' }}>{booking.userId || booking.user_id}</td>
                  <td style={{ padding: '12px' }}>{booking.resourceId || booking.resource_id}</td>
                  <td style={{ padding: '12px' }}>{booking.quantity}</td>
                  <td style={{ padding: '12px' }}>{booking.status === 1 ? 'Confirmed' : booking.status === 2 ? 'Cancelled' : 'Completed'}</td>
                  <td style={{ padding: '12px' }}>
                    {booking.status === 1 && (
                      <button onClick={() => handleCancelBooking(booking.bookingId || booking.booking_id)} style={{ padding: '5px 10px', background: '#ed8936', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Resource Modal */}
      {showAddResourceModal && (
        <div style={modalStyles.overlay}>
          <div style={modalStyles.content}>
            <h3>Add New Resource</h3>
            <form onSubmit={handleAddResource}>
              <input type="text" placeholder="Resource Name" value={newResource.resource_name} onChange={(e) => setNewResource({...newResource, resource_name: e.target.value})} required style={modalStyles.input} />
              <input type="text" placeholder="Resource Type" value={newResource.resource_type} onChange={(e) => setNewResource({...newResource, resource_type: e.target.value})} required style={modalStyles.input} />
              <textarea placeholder="Description" value={newResource.description} onChange={(e) => setNewResource({...newResource, description: e.target.value})} style={modalStyles.textarea} />
              <input type="number" placeholder="Total Quantity" value={newResource.total_quantity} onChange={(e) => setNewResource({...newResource, total_quantity: parseInt(e.target.value) || 0})} required style={modalStyles.input} />
              <input type="number" placeholder="Available Quantity" value={newResource.available_quantity} onChange={(e) => setNewResource({...newResource, available_quantity: parseInt(e.target.value) || 0})} required style={modalStyles.input} />
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowAddResourceModal(false)} style={modalStyles.cancelBtn}>Cancel</button>
                <button type="submit" style={modalStyles.submitBtn}>Add Resource</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Resource Modal */}
      {showEditResourceModal && editingResource && (
        <div style={modalStyles.overlay}>
          <div style={modalStyles.content}>
            <h3>Edit Resource</h3>
            <form onSubmit={handleUpdateResource}>
              <input type="text" placeholder="Resource Name" value={editingResource.resource_name} onChange={(e) => setEditingResource({...editingResource, resource_name: e.target.value})} required style={modalStyles.input} />
              <input type="text" placeholder="Resource Type" value={editingResource.resource_type} onChange={(e) => setEditingResource({...editingResource, resource_type: e.target.value})} required style={modalStyles.input} />
              <textarea placeholder="Description" value={editingResource.description || ''} onChange={(e) => setEditingResource({...editingResource, description: e.target.value})} style={modalStyles.textarea} />
              <input type="number" placeholder="Total Quantity" value={editingResource.total_quantity} onChange={(e) => setEditingResource({...editingResource, total_quantity: parseInt(e.target.value)})} required style={modalStyles.input} />
              <input type="number" placeholder="Available Quantity" value={editingResource.available_quantity} onChange={(e) => setEditingResource({...editingResource, available_quantity: parseInt(e.target.value)})} required style={modalStyles.input} />
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowEditResourceModal(false)} style={modalStyles.cancelBtn}>Cancel</button>
                <button type="submit" style={modalStyles.submitBtn}>Update Resource</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div style={modalStyles.overlay}>
          <div style={modalStyles.content}>
            <h3>Add New User</h3>
            <form onSubmit={handleAddUser}>
              <input type="text" placeholder="Full Name" value={newUser.fullname} onChange={(e) => setNewUser({...newUser, fullname: e.target.value})} required style={modalStyles.input} />
              <input type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} required style={modalStyles.input} />
              <input type="tel" placeholder="Phone" value={newUser.phone} onChange={(e) => setNewUser({...newUser, phone: e.target.value})} required style={modalStyles.input} />
              <input type="password" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({...newUser, password: e.target.value})} required style={modalStyles.input} />
              <select value={newUser.role} onChange={(e) => setNewUser({...newUser, role: parseInt(e.target.value)})} style={modalStyles.input}>
                <option value="1">User</option>
                <option value="2">Admin</option>
                <option value="3">Super Admin</option>
              </select>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowAddUserModal(false)} style={modalStyles.cancelBtn}>Cancel</button>
                <button type="submit" style={modalStyles.submitBtn}>Add User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditUserModal && editingUser && (
        <div style={modalStyles.overlay}>
          <div style={modalStyles.content}>
            <h3>Edit User</h3>
            <form onSubmit={handleUpdateUser}>
              <input type="text" placeholder="Full Name" value={editingUser.fullname} onChange={(e) => setEditingUser({...editingUser, fullname: e.target.value})} required style={modalStyles.input} />
              <input type="email" placeholder="Email" value={editingUser.email} onChange={(e) => setEditingUser({...editingUser, email: e.target.value})} required style={modalStyles.input} />
              <input type="tel" placeholder="Phone" value={editingUser.phone} onChange={(e) => setEditingUser({...editingUser, phone: e.target.value})} required style={modalStyles.input} />
              <input type="password" placeholder="New Password (leave blank to keep current)" onChange={(e) => setEditingUser({...editingUser, password: e.target.value})} style={modalStyles.input} />
              <select value={editingUser.role} onChange={(e) => setEditingUser({...editingUser, role: parseInt(e.target.value)})} style={modalStyles.input}>
                <option value="1">User</option>
                <option value="2">Admin</option>
                <option value="3">Super Admin</option>
              </select>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowEditUserModal(false)} style={modalStyles.cancelBtn}>Cancel</button>
                <button type="submit" style={modalStyles.submitBtn}>Update User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const modalStyles = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  content: { background: 'white', borderRadius: '10px', padding: '30px', width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' },
  input: { width: '100%', padding: '10px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '5px', minHeight: '80px', boxSizing: 'border-box' },
  cancelBtn: { flex: 1, padding: '10px', background: '#ccc', color: '#333', border: 'none', borderRadius: '5px', cursor: 'pointer' },
  submitBtn: { flex: 1, padding: '10px', background: '#48bb78', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }
}

export default AdminPanel