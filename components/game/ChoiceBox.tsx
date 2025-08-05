import React, { useState } from 'react';
import Button from '../ui/Button';

interface ChoiceBoxProps {
    choices: string[];
    onChoice: (choice: string) => void;
    isLoading: boolean;
    isLogicModeOn: boolean;
    onLogicModeChange: (isOn: boolean) => void;
    customAction: string;
    onCustomActionChange: (action: string) => void;
}

const ChoiceBox: React.FC<ChoiceBoxProps> = ({ choices, onChoice, isLoading, isLogicModeOn, onLogicModeChange, customAction, onCustomActionChange }) => {

    const handleCustomAction = () => {
        if (!isLoading && customAction.trim()) {
            onChoice(customAction.trim());
        }
    };

    return (
        <div className="bg-[#1d1526]/80 rounded-2xl p-4 border border-solid border-[#633aab]/70 shadow-[0_0_20px_rgba(99,58,171,0.4)] transition-all duration-300">
            {isLoading && choices.length === 0 ? (
                 <p className="text-center text-lg text-[#a08cb6] animate-pulse">AI đang viết...</p>
            ) : (
                <div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {choices.map((choice, index) => (
                            <Button
                                key={index}
                                onClick={() => onChoice(choice)}
                                disabled={isLoading}
                                variant="choice"
                            >
                                {choice}
                            </Button>
                        ))}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-[#3a2d47]/50">
                        <div className="flex justify-between items-center mb-2 px-1">
                             <p className="text-sm text-[#a08cb6]">Hoặc, tự do hành động:</p>
                             <div className="flex items-center space-x-2">
                                <span className={`text-xs font-semibold transition-colors ${isLogicModeOn ? 'text-cyan-400' : 'text-gray-500'}`}>Logic Nghiêm ngặt</span>
                                 <button
                                    type="button"
                                    className={`${
                                      isLogicModeOn ? 'bg-[#e02585]' : 'bg-gray-600'
                                    } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#e02585] focus:ring-offset-2 focus:ring-offset-[#1d1526] disabled:opacity-50`}
                                    role="switch"
                                    aria-checked={isLogicModeOn}
                                    onClick={() => onLogicModeChange(!isLogicModeOn)}
                                    disabled={isLoading}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`${
                                        isLogicModeOn ? 'translate-x-5' : 'translate-x-0'
                                      } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                                    />
                                  </button>
                             </div>
                        </div>
                        <div className="group relative flex items-center bg-[#120c18] rounded-lg border-2 border-[#3a2d47] transition-all duration-300 focus-within:border-[#e02585] focus-within:shadow-[0_0_12px_rgba(224,37,133,0.5)]">
                            <input
                                id="custom-action"
                                placeholder="Nhập hành động của bạn..."
                                value={customAction}
                                onChange={(e) => onCustomActionChange(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') handleCustomAction(); }}
                                disabled={isLoading}
                                className="flex-grow bg-transparent border-0 focus:ring-0 py-2.5 px-4 text-base w-full text-white placeholder:text-[#a08cb6]/50"
                            />
                            <Button
                                onClick={handleCustomAction}
                                disabled={isLoading || !customAction.trim()}
                                className="!w-auto flex-shrink-0 !py-1.5 !px-4 !text-sm !rounded-md mr-2"
                            >
                                Gửi
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChoiceBox;