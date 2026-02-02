import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

    return (
        <div className="flex bg-gray-50 h-screen overflow-hidden font-sans print:block print:h-auto print:overflow-visible">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-20 md:hidden transition-opacity"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <div className={`print:hidden md:block ${isSidebarOpen ? 'block fixed inset-y-0 left-0 z-30' : 'hidden'}`}>
                <Sidebar onClose={() => setIsSidebarOpen(false)} />
            </div>
            
            <div className="flex-1 flex flex-col h-screen overflow-hidden print:h-auto print:overflow-visible">
                <div className="print:hidden">
                    <Navbar onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
                </div>
                <main className="flex-1 overflow-auto p-6 md:p-8 print:p-0 print:overflow-visible">
                    <Outlet />
                </main>
                <footer className="print:hidden border-t border-gray-200 bg-white px-6 py-3">
                    <div className="text-center text-sm text-gray-600">
                        Copyright © {new Date().getFullYear()} <a 
                            href="https://linkedin.com/in/imamulkadir" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700 hover:underline font-medium"
                        >
                            Imamul Kadir
                        </a>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default Layout;
