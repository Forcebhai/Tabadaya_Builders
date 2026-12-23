// src/pages/AdminDashboard.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiSlash,
  FiCheck,
  FiUsers,
  FiHome,
  FiCalendar,
  FiSearch,
  FiUploadCloud,
  FiVideo,
  FiDollarSign,
  FiActivity,
  FiX
} from 'react-icons/fi';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('properties'); // 'properties' | 'users' | 'meetups'

  // Data states
  const [properties, setProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [meetups, setMeetups] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  // Modals
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Property Form State
  const initialPropertyForm = {
    name: '',
    tagline: 'Exclusive Architectural Masterpiece',
    price: '₹1.50 Cr',
    numericPrice: 15000000,
    address: '',
    city: 'Bhubaneswar',
    category: 'Villa',
    status: 'Under Construction',
    beds: 3,
    baths: 3,
    area: '16 x 22 m',
    sqft: 2200,
    image: '',
    images: [],
    videoUrl: '',
    completionPercentage: 50,
    expectedCompletionDate: 'December 2026',
    description: '',
    longDescription: '',
    amenities: 'Infinity Pool, 24/7 Security, Private Landscaped Garden, Smart Home Automation',
    assignedManager: ''
  };
  const [propertyForm, setPropertyForm] = useState(initialPropertyForm);

  // New User Form State
  const initialUserForm = {
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'manager',
    designation: 'Senior Project Site Manager'
  };
  const [userForm, setUserForm] = useState(initialUserForm);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');

  const showAlert = (type, text) => {
    setAlertMsg({ type, text });
    setTimeout(() => setAlertMsg({ type: '', text: '' }), 5000);
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [propsData, usersData, meetupsData, managersData] = await Promise.all([
        api.getProperties(),
        api.getAllUsers({}, token),
        api.getAllMeetups({}, token),
        api.getManagers()
      ]);
      setProperties(propsData);
      setUsers(usersData);
      setMeetups(meetupsData);
      setManagers(managersData);
    } catch (err) {
      showAlert('error', err.message || 'Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadAllData();
    }
  }, [token]);

  // Handle Media File Upload via Cloudinary
  const handleFileUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingMedia(true);
    try {
      const res = await api.uploadMedia(file, token);
      if (field === 'image') {
        setPropertyForm((prev) => ({ ...prev, image: res.url }));
        showAlert('success', 'Main cover media uploaded to Cloudinary');
      } else if (field === 'images') {
        setPropertyForm((prev) => ({ ...prev, images: [...prev.images, res.url] }));
        showAlert('success', 'Gallery photo added');
      } else if (field === 'videoUrl') {
        setPropertyForm((prev) => ({ ...prev, videoUrl: res.url }));
        showAlert('success', 'Video tour uploaded to Cloudinary');
      }
    } catch (err) {
      showAlert('error', 'Cloudinary upload notice: ' + (err.message || 'Failed to upload'));
    } finally {
      setUploadingMedia(false);
    }
  };

  // Property Actions
  const handleOpenPropertyModal = (prop = null) => {
    if (prop) {
      setEditingProperty(prop);
      setPropertyForm({
        ...prop,
        amenities: Array.isArray(prop.amenities) ? prop.amenities.join(', ') : prop.amenities || '',
        assignedManager: prop.assignedManager?._id || prop.assignedManager || ''
      });
    } else {
      setEditingProperty(null);
      setPropertyForm(initialPropertyForm);
    }
    setShowPropertyModal(true);
  };

  const handleSaveProperty = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...propertyForm,
        numericPrice: Number(propertyForm.numericPrice) || 0,
        beds: Number(propertyForm.beds) || 1,
        baths: Number(propertyForm.baths) || 1,
        sqft: Number(propertyForm.sqft) || 1000,
        completionPercentage: Number(propertyForm.completionPercentage) || 0,
        amenities: typeof propertyForm.amenities === 'string'
          ? propertyForm.amenities.split(',').map((s) => s.trim()).filter(Boolean)
          : propertyForm.amenities
      };

      if (!payload.image) {
        payload.image = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';
      }

      if (editingProperty) {
        await api.updateProperty(editingProperty._id, payload, token);
        showAlert('success', `Project '${payload.name}' updated successfully!`);
      } else {
        await api.createProperty(payload, token);
        showAlert('success', `New Project '${payload.name}' created successfully!`);
      }
      setShowPropertyModal(false);
      loadAllData();
    } catch (err) {
      showAlert('error', err.message || 'Failed to save property');
    }
  };

  const handleDeleteProperty = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete '${name}'? This cannot be undone.`)) return;
    try {
      await api.deleteProperty(id, token);
      showAlert('success', `Project '${name}' deleted successfully.`);
      loadAllData();
    } catch (err) {
      showAlert('error', err.message || 'Failed to delete property');
    }
  };

  // User Actions: Block / Unblock / Delete
  const handleToggleBlockUser = async (id, name) => {
    try {
      const res = await api.toggleBlockUser(id, token);
      showAlert('success', res.message || `User status toggled`);
      loadAllData();
    } catch (err) {
      showAlert('error', err.message || 'Failed to toggle block status');
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete user account '${name}'?`)) return;
    try {
      await api.deleteUser(id, token);
      showAlert('success', `Account for '${name}' deleted successfully.`);
      loadAllData();
    } catch (err) {
      showAlert('error', err.message || 'Failed to delete user');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.createUserByAdmin(userForm, token);
      showAlert('success', `New ${userForm.role} '${userForm.fullName}' registered.`);
      setShowUserModal(false);
      setUserForm(initialUserForm);
      loadAllData();
    } catch (err) {
      showAlert('error', err.message || 'Failed to register new team member');
    }
  };

  // Meetup Actions
  const handleUpdateMeetupStatus = async (id, status) => {
    try {
      await api.updateMeetupStatus(id, { status }, token);
      showAlert('success', `Meetup status updated to ${status}`);
      loadAllData();
    } catch (err) {
      showAlert('error', err.message || 'Failed to update meetup status');
    }
  };

  const handleDeleteMeetup = async (id) => {
    if (!window.confirm('Delete this meetup inquiry?')) return;
    try {
      await api.deleteMeetup(id, token);
      showAlert('success', 'Meetup record deleted');
      loadAllData();
    } catch (err) {
      showAlert('error', err.message || 'Failed to delete meetup');
    }
  };

  return (
    <div className="pt-28 pb-20 px-4 md:px-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 text-left">
        <div>
          <span className="text-xs uppercase font-bold tracking-widest text-luxury-gold bg-luxury-gold/10 px-3 py-1 rounded-full border border-luxury-gold/20">
            Executive Admin Panel
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#0C0B0A] mt-2">
            Tabadaya Builders Control Center
          </h1>
          <p className="text-gray-400 text-sm font-light mt-1">
            Logged in as <strong className="text-[#0C0B0A]">{user?.fullName}</strong> ({user?.email})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleOpenPropertyModal()}
            className="px-5 py-2.5 rounded-full bg-[#0C0B0A] text-white text-xs sm:text-sm font-semibold hover:bg-luxury-gold transition-colors flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <FiPlus /> Add New Project
          </button>
          <button
            onClick={() => setShowUserModal(true)}
            className="px-5 py-2.5 rounded-full bg-white border border-gray-200 text-[#0C0B0A] text-xs sm:text-sm font-semibold hover:border-luxury-gold transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <FiUsers /> Add Manager / User
          </button>
        </div>
      </div>

      {/* Alert Banner */}
      {alertMsg.text && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 mb-6 rounded-2xl text-xs sm:text-sm flex items-center justify-between ${alertMsg.type === 'error'
              ? 'bg-rose-50 border border-rose-200 text-rose-700'
              : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
            }`}
        >
          <span>{alertMsg.text}</span>
          <button onClick={() => setAlertMsg({ type: '', text: '' })}>
            <FiX />
          </button>
        </motion.div>
      )}

      {/* KPI Cards Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-10 text-left">
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 text-xs font-semibold uppercase mb-2">
            <span>Portfolio Projects</span>
            <FiHome className="text-luxury-gold text-lg" />
          </div>
          <div className="font-display font-bold text-3xl text-[#0C0B0A]">{properties.length}</div>
          <p className="text-gray-400 text-xs mt-1">Live showcasing</p>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 text-xs font-semibold uppercase mb-2">
            <span>Offline Meetups</span>
            <FiCalendar className="text-luxury-gold text-lg" />
          </div>
          <div className="font-display font-bold text-3xl text-[#0C0B0A]">{meetups.length}</div>
          <p className="text-gray-400 text-xs mt-1">
            {meetups.filter((m) => m.status === 'Pending').length} pending review
          </p>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 text-xs font-semibold uppercase mb-2">
            <span>Active Managers</span>
            <FiUsers className="text-luxury-gold text-lg" />
          </div>
          <div className="font-display font-bold text-3xl text-[#0C0B0A]">
            {users.filter((u) => u.role === 'manager' && !u.isBlocked).length}
          </div>
          <p className="text-gray-400 text-xs mt-1">Site supervisors</p>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 text-xs font-semibold uppercase mb-2">
            <span>Blocked Accounts</span>
            <FiSlash className="text-rose-500 text-lg" />
          </div>
          <div className="font-display font-bold text-3xl text-rose-600">
            {users.filter((u) => u.isBlocked).length}
          </div>
          <p className="text-gray-400 text-xs mt-1">Access restricted</p>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-gray-200 mb-8 gap-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('properties')}
          className={`pb-3.5 transition-colors relative cursor-pointer ${activeTab === 'properties' ? 'text-[#0C0B0A]' : 'text-gray-400 hover:text-gray-600'
            }`}
        >
          Company Projects ({properties.length})
          {activeTab === 'properties' && (
            <motion.div layoutId="adminTabIndicator" className="absolute bottom-0 left-0 w-full h-0.5 bg-luxury-gold" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3.5 transition-colors relative cursor-pointer ${activeTab === 'users' ? 'text-[#0C0B0A]' : 'text-gray-400 hover:text-gray-600'
            }`}
        >
          Managers & Users ({users.length})
          {activeTab === 'users' && (
            <motion.div layoutId="adminTabIndicator" className="absolute bottom-0 left-0 w-full h-0.5 bg-luxury-gold" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('meetups')}
          className={`pb-3.5 transition-colors relative cursor-pointer ${activeTab === 'meetups' ? 'text-[#0C0B0A]' : 'text-gray-400 hover:text-gray-600'
            }`}
        >
          Offline Meetups & Inquiries ({meetups.length})
          {activeTab === 'meetups' && (
            <motion.div layoutId="adminTabIndicator" className="absolute bottom-0 left-0 w-full h-0.5 bg-luxury-gold" />
          )}
        </button>
      </div>

      {/* TAB 1: PROPERTIES MANAGEMENT */}
      {activeTab === 'properties' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden text-left">
          <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative max-w-sm w-full">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search projects by name or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs sm:text-sm outline-none focus:border-luxury-gold"
              />
            </div>
            <span className="text-xs text-gray-400">
              Showing {properties.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase())).length} projects
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-[#FAF9F5]/50 text-gray-400 font-semibold uppercase text-[11px] tracking-wider">
                  <th className="py-4 px-6">Project</th>
                  <th className="py-4 px-6">Category / Status</th>
                  <th className="py-4 px-6">Price</th>
                  <th className="py-4 px-6">Progress</th>
                  <th className="py-4 px-6">Assigned Manager</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {properties
                  .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((p) => (
                    <tr key={p._id} className="hover:bg-[#FAF9F5]/40 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-12 h-12 rounded-xl object-cover border border-gray-200 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-[#0C0B0A]">{p.name}</div>
                            <div className="text-gray-400 text-xs">{p.address}</div>
                            {p.videoUrl && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-bold mt-0.5">
                                <FiVideo /> Has Video Tour
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 font-medium text-xs mr-2">
                          {p.category}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${p.status === 'Ready to Move'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                            }`}
                        >
                          {p.status}
                        </span>
                      </td>

                      <td className="py-4 px-6 font-bold text-[#0C0B0A]">{p.price}</td>

                      <td className="py-4 px-6">
                        <div className="w-28 bg-gray-100 rounded-full h-2 overflow-hidden mb-1">
                          <div
                            className="bg-luxury-gold h-full rounded-full"
                            style={{ width: `${p.completionPercentage || 0}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-gray-500 font-medium">
                          {p.completionPercentage || 0}% Complete
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        {p.assignedManager ? (
                          <div className="text-xs">
                            <span className="font-semibold text-[#0C0B0A]">{p.assignedManager.fullName}</span>
                            <div className="text-gray-400 text-[11px]">{p.assignedManager.email}</div>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Unassigned</span>
                        )}
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenPropertyModal(p)}
                            title="Edit project"
                            className="p-2 rounded-lg bg-gray-100 hover:bg-luxury-gold hover:text-white text-gray-700 transition-colors cursor-pointer"
                          >
                            <FiEdit />
                          </button>
                          <button
                            onClick={() => handleDeleteProperty(p._id, p.name)}
                            title="Delete project"
                            className="p-2 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 transition-colors cursor-pointer"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGERS & USERS MANAGEMENT (BLOCK / UNBLOCK / DELETE) */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden text-left">
          <div className="p-4 sm:p-6 border-b border-gray-100 flex justify-between items-center">
            <div>
              <h3 className="font-display font-bold text-lg text-[#0C0B0A]">Registered Accounts & Access Control</h3>
              <p className="text-gray-400 text-xs">
                Administrators can grant or revoke manager roles, and immediately block or unblock accounts.
              </p>
            </div>
            <button
              onClick={() => setShowUserModal(true)}
              className="px-4 py-2 rounded-full bg-[#0C0B0A] text-white text-xs font-semibold hover:bg-luxury-gold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <FiPlus /> New Manager
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-[#FAF9F5]/50 text-gray-400 font-semibold uppercase text-[11px] tracking-wider">
                  <th className="py-4 px-6">Name & Designation</th>
                  <th className="py-4 px-6">Email / Phone</th>
                  <th className="py-4 px-6">Role</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Access Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-[#FAF9F5]/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80'}
                          alt={u.fullName}
                          className="w-10 h-10 rounded-full object-cover border border-gray-200"
                        />
                        <div>
                          <div className="font-bold text-[#0C0B0A]">{u.fullName}</div>
                          <div className="text-gray-400 text-xs">{u.designation || 'Client'}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <div className="text-[#0C0B0A] font-medium">{u.email}</div>
                      <div className="text-gray-400 text-xs">{u.phone || '—'}</div>
                    </td>

                    <td className="py-4 px-6">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${u.role === 'admin'
                            ? 'bg-purple-100 text-purple-800'
                            : u.role === 'manager'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                      >
                        {u.role}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      {u.isBlocked ? (
                        <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-700 font-bold text-xs inline-flex items-center gap-1">
                          <FiSlash /> BLOCKED
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs inline-flex items-center gap-1">
                          <FiCheck /> Active
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {u.role !== 'admin' && (
                          <>
                            <button
                              onClick={() => handleToggleBlockUser(u._id, u.fullName)}
                              title={u.isBlocked ? 'Unblock user' : 'Block user'}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${u.isBlocked
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white'
                                  : 'bg-amber-50 text-amber-700 hover:bg-amber-600 hover:text-white'
                                }`}
                            >
                              <FiSlash /> {u.isBlocked ? 'Unblock' : 'Block'}
                            </button>

                            <button
                              onClick={() => handleDeleteUser(u._id, u.fullName)}
                              title="Delete account"
                              className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                            >
                              <FiTrash2 />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: OFFLINE MEETUPS & INQUIRIES */}
      {activeTab === 'meetups' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden text-left">
          <div className="p-4 sm:p-6 border-b border-gray-100">
            <h3 className="font-display font-bold text-lg text-[#0C0B0A]">Client Offline Meetups & Inquiries</h3>
            <p className="text-gray-400 text-xs">
              Appointments submitted by prospective buyers for on-site inspections or boardroom consultations.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-[#FAF9F5]/50 text-gray-400 font-semibold uppercase text-[11px] tracking-wider">
                  <th className="py-4 px-6">Client Info</th>
                  <th className="py-4 px-6">Target Project</th>
                  <th className="py-4 px-6">Preferred Date & Slot</th>
                  <th className="py-4 px-6">Type & Message</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {meetups.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-400">
                      No meetup inquiries registered yet.
                    </td>
                  </tr>
                ) : (
                  meetups.map((m) => (
                    <tr key={m._id} className="hover:bg-[#FAF9F5]/40 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-[#0C0B0A]">{m.name}</div>
                        <div className="text-gray-500 text-xs">{m.email}</div>
                        <div className="text-gray-400 text-xs">{m.phone}</div>
                      </td>

                      <td className="py-4 px-6 font-semibold text-[#0C0B0A]">{m.propertyName}</td>

                      <td className="py-4 px-6">
                        <div className="font-medium text-[#0C0B0A]">{m.preferredDate}</div>
                        <div className="text-gray-400 text-xs">{m.preferredTime}</div>
                      </td>

                      <td className="py-4 px-6 max-w-xs">
                        <div className="font-medium text-luxury-gold text-xs">{m.meetupType}</div>
                        <div className="text-gray-500 text-xs truncate mt-0.5" title={m.message}>
                          {m.message || '—'}
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <select
                          value={m.status}
                          onChange={(e) => handleUpdateMeetupStatus(m._id, e.target.value)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold outline-none cursor-pointer border ${m.status === 'Confirmed'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : m.status === 'Cancelled'
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleDeleteMeetup(m._id)}
                          className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT PROPERTY MODAL */}
      <AnimatePresence>
        {showPropertyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl text-left"
            >
              <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-6">
                <h3 className="font-display font-bold text-2xl text-[#0C0B0A]">
                  {editingProperty ? `Update ${editingProperty.name}` : 'Add New Real Estate Project'}
                </h3>
                <button
                  onClick={() => setShowPropertyModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-700 rounded-full"
                >
                  <FiX className="text-xl" />
                </button>
              </div>

              <form onSubmit={handleSaveProperty} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Project Name *</label>
                    <input
                      type="text"
                      required
                      value={propertyForm.name}
                      onChange={(e) => setPropertyForm({ ...propertyForm, name: e.target.value })}
                      placeholder="e.g. Tabadaya Royal Manor"
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Subtitle / Tagline</label>
                    <input
                      type="text"
                      value={propertyForm.tagline}
                      onChange={(e) => setPropertyForm({ ...propertyForm, tagline: e.target.value })}
                      placeholder="Ultra-Luxury Waterfront Villas"
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Display Price *</label>
                    <input
                      type="text"
                      required
                      value={propertyForm.price}
                      onChange={(e) => setPropertyForm({ ...propertyForm, price: e.target.value })}
                      placeholder="₹2.50 Cr"
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Numeric Price (INR) *</label>
                    <input
                      type="number"
                      required
                      value={propertyForm.numericPrice}
                      onChange={(e) => setPropertyForm({ ...propertyForm, numericPrice: e.target.value })}
                      placeholder="25000000"
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Category</label>
                    <select
                      value={propertyForm.category}
                      onChange={(e) => setPropertyForm({ ...propertyForm, category: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold cursor-pointer"
                    >
                      <option value="Villa">Villa</option>
                      <option value="Apartment">Apartment</option>
                      <option value="Penthouse">Penthouse</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Residential">Residential</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Status</label>
                    <select
                      value={propertyForm.status}
                      onChange={(e) => setPropertyForm({ ...propertyForm, status: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold cursor-pointer"
                    >
                      <option value="Under Construction">Under Construction</option>
                      <option value="Ready to Move">Ready to Move</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Completion % (0-100)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={propertyForm.completionPercentage}
                      onChange={(e) => setPropertyForm({ ...propertyForm, completionPercentage: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Assigned Manager</label>
                    <select
                      value={propertyForm.assignedManager}
                      onChange={(e) => setPropertyForm({ ...propertyForm, assignedManager: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold cursor-pointer"
                    >
                      <option value="">Unassigned</option>
                      {managers.map((m) => (
                        <option key={m._id} value={m._id}>
                          {m.fullName} ({m.email})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Address *</label>
                    <input
                      type="text"
                      required
                      value={propertyForm.address}
                      onChange={(e) => setPropertyForm({ ...propertyForm, address: e.target.value })}
                      placeholder="Plot 104, Marine Drive Boulevard"
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">City</label>
                    <input
                      type="text"
                      value={propertyForm.city}
                      onChange={(e) => setPropertyForm({ ...propertyForm, city: e.target.value })}
                      placeholder="Bhubaneswar"
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                    />
                  </div>
                </div>

                {/* Media Showcase: Cover Photo, Gallery & Video */}
                <div className="bg-[#FAF9F5] p-5 rounded-2xl border border-gray-200/80 space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-gray-700">
                    📸 Showcase Media (Photos & Video Tour)
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Cover Image URL</label>
                      <input
                        type="text"
                        value={propertyForm.image}
                        onChange={(e) => setPropertyForm({ ...propertyForm, image: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs"
                      />
                      <label className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:border-luxury-gold cursor-pointer">
                        <FiUploadCloud /> Upload Cover to Cloudinary
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'image')}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Video Tour (YouTube URL or Cloudinary MP4)</label>
                      <input
                        type="text"
                        value={propertyForm.videoUrl}
                        onChange={(e) => setPropertyForm({ ...propertyForm, videoUrl: e.target.value })}
                        placeholder="https://www.youtube.com/embed/... or .mp4"
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs"
                      />
                      <label className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:border-luxury-gold cursor-pointer">
                        <FiVideo /> Upload Video Tour
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) => handleFileUpload(e, 'videoUrl')}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {uploadingMedia && (
                    <div className="text-xs text-luxury-gold font-bold animate-pulse">
                      Uploading media to Cloudinary cloud storage...
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Description *</label>
                  <textarea
                    rows="3"
                    required
                    value={propertyForm.description}
                    onChange={(e) => setPropertyForm({ ...propertyForm, description: e.target.value })}
                    placeholder="Summary of architectural features, finishes, and location..."
                    className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Amenities (comma-separated)</label>
                  <input
                    type="text"
                    value={propertyForm.amenities}
                    onChange={(e) => setPropertyForm({ ...propertyForm, amenities: e.target.value })}
                    placeholder="Infinity Pool, 24/7 Concierge, Smart Home Automation, Private Garden"
                    className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowPropertyModal(false)}
                    className="px-6 py-2.5 rounded-full border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#0C0B0A] text-white text-xs font-semibold hover:bg-luxury-gold transition-colors cursor-pointer"
                  >
                    {editingProperty ? 'Save Changes' : 'Publish Project'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE USER / MANAGER MODAL */}
      <AnimatePresence>
        {showUserModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl text-left"
            >
              <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-6">
                <h3 className="font-display font-bold text-xl text-[#0C0B0A]">Register Team Member</h3>
                <button
                  onClick={() => setShowUserModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-700 rounded-full"
                >
                  <FiX />
                </button>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Full Legal Name *</label>
                  <input
                    type="text"
                    required
                    value={userForm.fullName}
                    onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                    placeholder="e.g. Ramesh Chandra Das"
                    className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    placeholder="manager2@tabadaya.com"
                    className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Temporary Password *</label>
                  <input
                    type="password"
                    required
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Role</label>
                    <select
                      value={userForm.role}
                      onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs outline-none focus:border-luxury-gold cursor-pointer"
                    >
                      <option value="manager">Manager</option>
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Designation</label>
                    <input
                      type="text"
                      value={userForm.designation}
                      onChange={(e) => setUserForm({ ...userForm, designation: e.target.value })}
                      placeholder="Site Construction Lead"
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs outline-none focus:border-luxury-gold"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowUserModal(false)}
                    className="px-5 py-2.5 rounded-full border border-gray-200 text-xs font-semibold text-gray-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#0C0B0A] text-white text-xs font-semibold hover:bg-luxury-gold transition-colors cursor-pointer"
                  >
                    Add Member
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
