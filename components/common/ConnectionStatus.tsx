import React from 'react';
import { SignalSlashIcon } from '../icons/Icons';

interface ConnectionStatusProps {
    isOnline: boolean;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ isOnline }) => {
    return (
        <div className={`
            fixed z-[100] pointer-events-none transition-all duration-300
            top-3 right-3 
            md:top-auto md:right-auto md:bottom-6 md:left-6
        `}>
             <div className={`
                flex items-center gap-1.5 px-2 py-0.5 md:px-3 md:py-1 rounded-full 
                text-[9px] md:text-[10px] font-bold shadow-sm backdrop-blur-md border 
                transition-colors duration-500
                ${isOnline 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
                }
            `}>
                {isOnline ? (
                     <>
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse shadow-[0_0_5px_rgba(52,211,153,0.8)]"></div>
                        <span className="tracking-wide opacity-90">ONLINE</span>
                    </>
                ) : (
                    <>
                        <SignalSlashIcon className="w-2.5 h-2.5" />
                        <span className="tracking-wide opacity-90">OFFLINE</span>
                    </>
                )}
            </div>
        </div>
    );
};

export default ConnectionStatus;