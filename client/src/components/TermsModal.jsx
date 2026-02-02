import React, { useEffect } from 'react';
import { X, FileText } from 'lucide-react';

const TermsModal = ({ isOpen, onClose }) => {
    // Handle Esc key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <FileText className="text-blue-600" size={24} />
                        Terms of Service & Privacy Policy
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="p-6 overflow-y-auto text-gray-600 space-y-4 leading-relaxed">
                    <p><strong>1. Introduction</strong><br/>Welcome to IMS. By accessing this platform, you agree to abide by these terms and conditions.</p>
                    
                    <p><strong>2. User Accounts</strong><br/>You are responsible for maintaining the confidentiality of your account credentials. Any activity under your account is your responsibility.</p>
                    
                    <p><strong>3. Data Usage</strong><br/>We collect minimal data required to operate the inventory service. Your personal information, such as email and profile data, is stored securely.</p>
                    
                    <p><strong>4. Prohibited Activities</strong><br/>Users may not misuse the system, attempt unauthorized access, or disrupt services for others.</p>
                    
                    <p><strong>5. Limitation of Liability</strong><br/>IMS is provided "as is". We are not liable for any data loss or business interruptions.</p>
                    
                    <p><strong>6. Changes to Terms</strong><br/>We reserve the right to modify these terms. Continued use constitutes acceptance of changes.</p>
                    
                    <p><strong>7. Contact</strong><br/>For any questions, please contact support.</p>
                </div>

                <div className="p-6 border-t border-gray-100 flex justify-end">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                    >
                        I Understand
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TermsModal;
