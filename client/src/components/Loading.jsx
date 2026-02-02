import React from 'react';
import { Loader } from 'lucide-react';

const Loading = ({ fullScreen = false, text = 'Loading...' }) => {
    if (fullScreen) {
        return (
            <div className="fixed inset-0 bg-white bg-opacity-80 flex flex-col items-center justify-center z-50">
                <Loader className="animate-spin text-blue-600 mb-2" size={40} />
                <p className="text-gray-500 font-medium">{text}</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center p-8">
            <Loader className="animate-spin text-blue-600 mb-2" size={32} />
            <p className="text-gray-500 text-sm">{text}</p>
        </div>
    );
};

export default Loading;
