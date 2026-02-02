import React, { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, itemCount }) => {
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
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md animate-in fade-in zoom-in-95 duration-200 overflow-hidden transform transition-all">
                {/* Header Section with Warning */}
                <div className="bg-red-50 p-6 flex flex-col items-center text-center border-b border-red-100">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600 shadow-inner">
                        <AlertTriangle size={32} strokeWidth={2.5} />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Delete {itemCount} Products?</h2>
                    <p className="text-gray-600 text-sm leading-relaxed px-4">
                        You are about to permanently delete <span className="font-bold text-gray-900">{itemCount} items</span>. 
                        This action is <span className="font-bold text-red-600 uppercase">irreversible</span> and will remove all associated data from the database.
                    </p>
                </div>

                {/* Confirm Section */}
                <div className="p-6 bg-white">
                    <div className="flex gap-3">
                        <button 
                            onClick={onClose}
                            className="flex-1 px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-colors focus:ring-2 focus:ring-gray-200 outline-none"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={() => { onConfirm(); onClose(); }}
                            className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-semibold transition-all shadow-lg shadow-red-500/30 hover:shadow-red-500/50 transform active:scale-[0.98] focus:ring-4 focus:ring-red-100 outline-none"
                        >
                            Yes, Delete All
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmationModal;
