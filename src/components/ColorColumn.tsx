'use client';

import { useState } from 'react';
import { Lock, Unlock, Copy } from 'lucide-react';
import { getContrastColor } from '@/utils/colors';

interface ColorColumnProps {
    color: string;
    locked: boolean;
    onLockToggle: () => void;
    onCopy: (color: string, isShift: boolean) => void;
    onHover: (isHovering: boolean) => void;
    onShadesClick: (color: string) => void;
    onColorChange: (newColor: string) => void;
}

export default function ColorColumn({ color, locked, onLockToggle, onCopy, onHover, onShadesClick, onColorChange }: ColorColumnProps) {
    const textColor = getContrastColor(color);
    const [hexInput, setHexInput] = useState(color.replace('#', '').toUpperCase());
    const [isEditing, setIsEditing] = useState(false);

    const handleHexChange = (val: string) => {
        const cleaned = val.toUpperCase().replace(/[^0-9A-F]/g, '');
        if (cleaned.length <= 6) {
            setHexInput(cleaned);
            if (cleaned.length === 6) {
                onColorChange('#' + cleaned);
            }
        }
    };

    const handleHexKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            let val = hexInput.toUpperCase().replace(/[^0-9A-F]/g, '');

            if (val.length === 1) {
                val = val.repeat(6);
            } else if (val.length === 2) {
                val = val.repeat(3);
            } else if (val.length === 3) {
                val = val.repeat(2);
            }

            if (val.length === 6) {
                onColorChange('#' + val);
                setHexInput(val);
                (e.target as HTMLInputElement).blur();
                setIsEditing(false);
            }
        } else if (e.key === 'Escape') {
            setHexInput(color.replace('#', '').toUpperCase());
            (e.target as HTMLInputElement).blur();
            setIsEditing(false);
        }
    };

    // Sync hex input when color changes externally
    useState(() => {
        if (!isEditing) {
            setHexInput(color.replace('#', '').toUpperCase());
        }
    });

    return (
        <div
            className="flex-1 flex flex-col items-center justify-center min-h-[20vh] md:min-h-screen transition-colors duration-300 relative group"
            style={{ backgroundColor: color, color: textColor }}
            onMouseEnter={() => onHover(true)}
            onMouseLeave={() => onHover(false)}
        >
            <div className="flex flex-col items-center gap-4 z-10">
                <div
                    className="flex items-center gap-1 font-mono text-2xl font-bold uppercase tracking-wider cursor-text"
                    onClick={() => setIsEditing(true)}
                >
                    <span className="opacity-50 select-none">#</span>
                    <input
                        type="text"
                        value={hexInput}
                        onChange={(e) => handleHexChange(e.target.value)}
                        onKeyDown={handleHexKeyDown}
                        onFocus={() => setIsEditing(true)}
                        onBlur={() => {
                            setIsEditing(false);
                            setHexInput(color.replace('#', '').toUpperCase());
                        }}
                        className="bg-transparent outline-none w-[6ch] text-center"
                        style={{ color: textColor }}
                        maxLength={6}
                        placeholder="000000"
                    />
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onCopy(color, e.shiftKey);
                        }}
                        className="p-3 rounded-full transition-all duration-200 opacity-50 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5"
                        aria-label="Copy color"
                        title="Click to copy Hex, Shift+Click to copy RGB"
                    >
                        <Copy size={20} />
                    </button>

                    <button
                        onClick={onLockToggle}
                        className={`p-3 rounded-full transition-all duration-200 ${locked
                            ? 'bg-black/10 dark:bg-white/10 opacity-100'
                            : 'opacity-50 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                        aria-label={locked ? "Unlock color" : "Lock color"}
                        title={locked ? "Unlock" : "Lock"}
                    >
                        {locked ? <Lock size={20} /> : <Unlock size={20} />}
                    </button>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onShadesClick(color);
                        }}
                        className="p-3 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-50 hover:!opacity-100 hover:bg-black/5 dark:hover:bg-white/5 translate-y-4 group-hover:translate-y-0"
                        aria-label={`View shades of ${color}`}
                        title="View Shades"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-layers">
                            <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" /><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" /><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
                        </svg>
                    </button>
                </div>
            </div>

            <p className={`absolute bottom-8 text-xs font-medium uppercase tracking-widest opacity-50`}>
                {locked ? 'Locked' : ''}
            </p>
        </div >
    );
}
