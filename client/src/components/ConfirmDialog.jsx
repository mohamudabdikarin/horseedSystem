import React from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Delete", cancelText = "Cancel" }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Dialog */}
      <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.15)] max-w-md w-full mx-4 p-5 space-y-4">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
            <FaExclamationTriangle className="text-red-500 text-lg" />
          </div>
          <div className="flex-1">
            <h3 className="text-[16px] font-semibold text-[#1F2937] mb-1">{title}</h3>
            <p className="text-[14px] text-[#6B7280]">{message}</p>
          </div>
        </div>
        
        <div className="flex justify-end space-x-2 pt-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-[14px] font-medium text-[#6B7280] bg-neutral-100 rounded-xl hover:bg-neutral-200 transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 text-[14px] font-semibold text-white bg-red-500 rounded-xl hover:bg-red-600 shadow-[0_2px_8px_rgba(239,68,68,0.3)] transition-all"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
