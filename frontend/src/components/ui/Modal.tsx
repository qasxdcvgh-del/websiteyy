'use client';
import { X } from 'lucide-react';
import { ReactNode } from 'react';

export function Modal({ 
  isOpen, 
  onClose, 
  title, 
  children 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  title?: string;
  children: ReactNode; 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={onClose} />
      
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg z-50 overflow-hidden flex flex-col max-h-[90vh]">
        {title && (
          <div className="px-6 py-4 border-b flex items-center justify-between sticky top-0 bg-white z-10 shrink-0">
            <h3 className="text-lg font-semibold">{title}</h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
