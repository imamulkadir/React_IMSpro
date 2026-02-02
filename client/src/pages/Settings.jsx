import React, { useState, useEffect } from 'react';
import { User, Briefcase, ChevronDown, Loader, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ConfirmationModal from '../components/ConfirmationModal';
import toast from 'react-hot-toast';

const Settings = () => {
    const { user } = useAuth(); 
    
    // Profile State
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        avatar: user?.avatar || '',
        password: '',
        confirmPassword: ''
    });
    const [profileLoading, setProfileLoading] = useState(false);
    
    // Default expanded
    const [isProfileExpanded, setIsProfileExpanded] = useState(false);

    // Company Profile State (Admin Only)
    const [company, setCompany] = useState({
        name: '', address: '', city: '', country: '', phone: '', email: '', website: '', logoUrl: '', tagline: ''
    });
    const [isCompanyExpanded, setIsCompanyExpanded] = useState(false);
    const [companyLoading, setCompanyLoading] = useState(false);

    // Confirmation Modal State
    const [confirmModal, setConfirmModal] = useState({ 
        isOpen: false, 
        type: null, // 'profile' or 'company'
        title: '',
        message: ''
    });

    // Initial Fetch
    useEffect(() => {
        if (user) {
            setProfileData({
                name: user.name || '',
                email: user.email || '',
                avatar: user.avatar || '',
                password: '',
                confirmPassword: ''
            });
            
            // Fetch Company Info if Admin
            if (user.role === 'admin') {
                fetchCompanyInfo();
            }
        }
    }, [user.token, user.role]);

    const fetchCompanyInfo = async () => {
        try {
            const response = await fetch('/api/company', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setCompany({
                    name: data.name || '',
                    address: data.address || '',
                    city: data.city || '',
                    country: data.country || '',
                    phone: data.phone || '',
                    email: data.email || '',
                    website: data.website || '',
                    logoUrl: data.logoUrl || '',
                    tagline: data.tagline || ''
                });
            }
        } catch (error) {
            console.error('Error fetching company info:', error);
        }
    };

    const handleCompanyChange = (e) => {
        setCompany({ ...company, [e.target.name]: e.target.value });
    };

    const initiateUpdateCompany = (e) => {
        e.preventDefault();
        setConfirmModal({
            isOpen: true,
            type: 'company',
            title: 'Update Company Profile',
            message: 'Are you sure you want to update the company information?'
        });
    };

    const processUpdateCompany = async () => {
        setCompanyLoading(true);
        const notification = toast.loading('Updating company info...');
        try {
            const response = await fetch('/api/company', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(company)
            });
            if (response.ok) {
                toast.success('Company info updated!', { id: notification });
                setConfirmModal({ ...confirmModal, isOpen: false });
            } else {
                toast.error('Update failed', { id: notification });
            }
        } catch (error) {
            console.error('Error updating company:', error);
            toast.error('An error occurred', { id: notification });
        } finally {
            setCompanyLoading(false);
        }
    };

    const handleProfileChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const initiateUpdateProfile = (e) => {
        e.preventDefault();
        if (profileData.password && profileData.password !== profileData.confirmPassword) {
            return toast.error("Passwords don't match");
        }
        setConfirmModal({
            isOpen: true,
            type: 'profile',
            title: 'Update Profile',
            message: 'Are you sure you want to update your profile information?'
        });
    };

    const processUpdateProfile = async () => {
        setProfileLoading(true);
        const notification = toast.loading('Updating profile...');
        
        try {
            const payload = {
                name: profileData.name,
                email: profileData.email,
                avatar: profileData.avatar,
            };
            if (profileData.password) payload.password = profileData.password;

            const response = await fetch('/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(payload)
            });
            
            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('user', JSON.stringify(data));
                toast.success('Profile updated successfully', { id: notification });
                setConfirmModal({ ...confirmModal, isOpen: false });
                setTimeout(() => window.location.reload(), 1000); 
            } else {
                toast.error(data.message || 'Update failed', { id: notification });
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            toast.error('An error occurred', { id: notification });
        } finally {
            setProfileLoading(false);
        }
    };

    const handleConfirm = () => {
        if (confirmModal.type === 'company') {
            processUpdateCompany();
        } else if (confirmModal.type === 'profile') {
            processUpdateProfile();
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
                <p className="text-gray-500">Manage your profile and system preferences.</p>
            </div>

            {/* Grid Container for Profile and Company */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                
                {/* Profile Settings Section */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300">
                    <button 
                        onClick={() => setIsProfileExpanded(!isProfileExpanded)}
                        className="w-full p-6 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors"
                    >
                        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <User size={20} className="text-blue-600" />
                            My Profile
                        </h2>
                        <ChevronDown size={20} className={`text-gray-400 transition-transform duration-300 ${isProfileExpanded ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {/* Collapsible Content */}
                    <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isProfileExpanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="p-6 pt-0 border-t border-gray-50">
                            <form onSubmit={initiateUpdateProfile} className="space-y-4 mt-4">
                                <div className="flex items-start gap-6">
                                    <div className="w-20 h-20 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center shrink-0 overflow-hidden">
                                        {profileData.avatar ? (
                                            <img src={profileData.avatar} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="text-gray-400" size={32} />
                                        )}
                                    </div>
                                    <div className="flex-1 space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                            <input 
                                                type="text" 
                                                name="name"
                                                value={profileData.name}
                                                onChange={handleProfileChange}
                                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                            <input 
                                                type="email" 
                                                name="email"
                                                value={profileData.email}
                                                onChange={handleProfileChange}
                                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Avatar URL</label>
                                    <input 
                                        type="url" 
                                        name="avatar"
                                        value={profileData.avatar}
                                        onChange={handleProfileChange}
                                        placeholder="https://example.com/me.jpg"
                                        className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div className="pt-4 border-t border-gray-50 grid grid-cols-1 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">New Password (Optional)</label>
                                        <input 
                                            type="password" 
                                            name="password"
                                            value={profileData.password}
                                            onChange={handleProfileChange}
                                            autoComplete="new-password"
                                            placeholder="Leave blank to keep current"
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                                        <input 
                                            type="password" 
                                            name="confirmPassword"
                                            value={profileData.confirmPassword}
                                            onChange={handleProfileChange}
                                            autoComplete="new-password"
                                            placeholder="Confirm new password"
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end pt-2">
                                    <button 
                                        type="submit" 
                                        disabled={profileLoading}
                                        className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-70"
                                    >
                                        {profileLoading ? <Loader className="animate-spin" size={18} /> : (
                                            <>
                                                <Save size={18} />
                                                <span>Save Changes</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Company Settings (Admin Only) */}
                {user.role === 'admin' && (
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300">
                        <button 
                            onClick={() => setIsCompanyExpanded(!isCompanyExpanded)}
                            className="w-full p-6 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors"
                        >
                            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <Briefcase size={20} className="text-indigo-600" />
                                Company Profile
                            </h2>
                            <ChevronDown size={20} className={`text-gray-400 transition-transform duration-300 ${isCompanyExpanded ? 'rotate-180' : ''}`} />
                        </button>
                        
                        <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isCompanyExpanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'}`}>
                            <div className="p-6 pt-0 border-t border-gray-50">
                                <form onSubmit={initiateUpdateCompany} className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                                        <input 
                                            type="text" name="name" value={company.name} onChange={handleCompanyChange}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500" required 
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
                                        <input 
                                            type="text" name="tagline" value={company.tagline} onChange={handleCompanyChange}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500"
                                            placeholder="e.g. Your Trusted Partner in Business" 
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                        <input 
                                            type="text" name="address" value={company.address} onChange={handleCompanyChange}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                                        <input 
                                            type="text" name="city" value={company.city} onChange={handleCompanyChange}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                                        <input 
                                            type="text" name="country" value={company.country} onChange={handleCompanyChange}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                        <input 
                                            type="text" name="phone" value={company.phone} onChange={handleCompanyChange}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                        <input 
                                            type="email" name="email" value={company.email} onChange={handleCompanyChange}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                                        <input 
                                            type="text" name="website" value={company.website} onChange={handleCompanyChange}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
                                        <input 
                                            type="url" name="logoUrl" value={company.logoUrl} onChange={handleCompanyChange}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500"
                                            placeholder="https://example.com/logo.png"
                                        />
                                    </div>

                                    <div className="md:col-span-2 flex justify-end">
                                        <button 
                                            type="submit" disabled={companyLoading}
                                            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
                                        >
                                            {companyLoading ? <Loader className="animate-spin" size={18} /> : (
                                                <>
                                                    <Save size={18} />
                                                    <span>Save Company Info</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            
            {/* Confirmation Modal */}
            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={handleConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmText="Save Changes"
                confirmColor={confirmModal.type === 'company' ? 'bg-indigo-600' : 'bg-blue-600'}
                isLoading={confirmModal.type === 'company' ? companyLoading : profileLoading}
            />
        </div>
    );
};

export default Settings;
