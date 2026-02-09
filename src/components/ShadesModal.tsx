'use client';

import { X } from 'lucide-react';
import { generateShades, getContrastColor } from '@/utils/colors';

interface ShadesModalProps {
    baseColor: string;
    onClose: () => void;
    onCopy: (color: string) => void;
}

export default function ShadesModal({ baseColor, onClose, onCopy }: ShadesModalProps) {
    const shades = generateShades(baseColor);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-6 flex items-center justify-between border-b border-gray-100 dark:border-gray-800">
                    <h3 className="text-xl font-bold flex items-center gap-3">
                        Shades of
                        <span
                            className="w-6 h-6 rounded-full border border-gray-200"
                            style={{ backgroundColor: baseColor }}
                        />
                        {baseColor}
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 h-96 md:h-64">
                    {shades.map((shade, i) => {
                        const textColor = getContrastColor(shade);
                        return (
                            <div
                                key={i}
                                className="flex flex-col items-center justify-center cursor-pointer transition-transform hover:scale-105 hover:z-10 hover:shadow-lg"
                                style={{ backgroundColor: shade, color: textColor }}
                                onClick={() => onCopy(shade)}
                            >
                                <span className="font-bold text-sm">{shade}</span>
                                <span className="text-xs opacity-60">{(i * 10) + 5}% L</span>
                            </div>
                        );
                    })}
                </div>

                <div className="p-4 bg-gray-50 dark:bg-black/20 text-center text-sm opacity-60">
                    Click any shade to copy Hex
                </div>
            </div>
        </div>
    );
}
