'use client';

import { useState, useEffect } from 'react';
import { Copy, RefreshCcw } from 'lucide-react';
import { generateRandomHex, generateShades, getContrastColor, hexToRgb, hexToHsb, rgbToHex, hsbToHex } from '@/utils/colors';

export default function ShadesGenerator() {
    const [baseColor, setBaseColor] = useState('#3B82F6');
    const [hexInput, setHexInput] = useState('3B82F6'); // Store hex without hash for input
    const [shades, setShades] = useState<string[]>([]);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [rgb, setRgb] = useState({ r: 59, g: 130, b: 246 });
    const [hsb, setHsb] = useState({ h: 217, s: 76, b: 96 });

    // Update everything when baseColor changes (from Hex input or Random)
    useEffect(() => {
        if (/^#[0-9A-F]{6}$/i.test(baseColor)) {
            setShades(generateShades(baseColor));
            const newRgb = hexToRgb(baseColor);
            const newHsb = hexToHsb(baseColor);
            if (newRgb) setRgb(newRgb);
            if (newHsb) setHsb(newHsb);
            setHexInput(baseColor.replace('#', '').toUpperCase());
        }
    }, [baseColor]);

    const handleRandomize = () => {
        setBaseColor(generateRandomHex());
    };

    const handleHexKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            let val = hexInput.toUpperCase().replace(/[^0-9A-F]/g, '');

            if (val.length === 1) {
                val = val.repeat(6);
            } else if (val.length === 2) {
                val = val.repeat(3);
            } else if (val.length === 3) {
                // Short hex expansion: 123 -> 112233 is standard, but user asked for "remaining code should be...".
                // User said "user type 3A (2 chars) -> 3A3A3A".
                // If user types "123" (3 chars), standard is 112233. 
                // Let's stick to standard for 3 unless user explicitly asked for repetition.
                // User behavior for 1 char (F -> FFFFFF) is repetition.
                // User behavior for 2 chars (3A -> 3A3A3A) is repetition.
                // It implies a pattern of Repeating the string to fill 6 chars.
                // 3 chars * 2 = 6. So "123" -> "123123"?
                // Let's assume repetition to keep consistent with 1 and 2.
                val = val.repeat(2);
            }

            if (val.length === 6) {
                setBaseColor('#' + val);
                setHexInput(val);
                (e.target as HTMLInputElement).blur();
            }
        }
    };

    const handleHexChange = (val: string) => {
        // Allow typing, filtering invalid chars
        const cleaned = val.toUpperCase().replace(/[^0-9A-F]/g, '');
        if (cleaned.length <= 6) {
            setHexInput(cleaned);
            if (cleaned.length === 6) {
                setBaseColor('#' + cleaned);
            }
        }
    };

    const handleRgbChange = (key: 'r' | 'g' | 'b', value: string) => {
        const num = Math.min(255, Math.max(0, Number(value) || 0));
        const newRgb = { ...rgb, [key]: num };
        setRgb(newRgb); // Optimistic update
        setBaseColor(rgbToHex(newRgb.r, newRgb.g, newRgb.b));
    };

    const handleHsbChange = (key: 'h' | 's' | 'b', value: string) => {
        let num = Number(value) || 0;
        if (key === 'h') num = Math.min(360, Math.max(0, num));
        else num = Math.min(100, Math.max(0, num));

        const newHsb = { ...hsb, [key]: num };
        setHsb(newHsb); // Optimistic update
        setBaseColor(hsbToHex(newHsb.h, newHsb.s, newHsb.b));
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setToastMessage(`Copied ${text}!`);
            setTimeout(() => setToastMessage(null), 2000);
        });
    };

    return (
        <div className="flex flex-col md:flex-row h-screen w-full">
            {/* Controls Side */}
            <div className="w-full md:w-1/3 bg-white dark:bg-gray-900 p-8 flex flex-col gap-8 border-r border-gray-200 dark:border-gray-800 overflow-y-auto">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Shades & Tones</h2>
                    <button
                        onClick={handleRandomize}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors"
                        title="Random Color"
                    >
                        <RefreshCcw size={20} />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Hex Input */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium opacity-70">HEX</label>
                        <div className="flex items-center gap-4 bg-gray-50 dark:bg-white/5 p-4 rounded-xl focus-within:ring-2 focus-within:ring-black dark:focus-within:ring-white transition-shadow">
                            <input
                                type="color"
                                value={baseColor}
                                onChange={(e) => setBaseColor(e.target.value)}
                                className="w-12 h-12 rounded-lg cursor-pointer border-none p-0 bg-transparent flex-shrink-0"
                            />
                            <div className="flex-1 flex items-center gap-1 font-mono text-lg">
                                <span className="opacity-50 select-none">#</span>
                                <input
                                    type="text"
                                    value={hexInput}
                                    onChange={(e) => handleHexChange(e.target.value)}
                                    onKeyDown={handleHexKeyDown}
                                    className="w-full bg-transparent uppercase outline-none"
                                    maxLength={6}
                                    placeholder="000000"
                                />
                            </div>
                        </div>
                    </div>

                    {/* RGB Input */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium opacity-70">RGB</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['r', 'g', 'b'].map((key) => (
                                <div key={key} className="bg-gray-50 dark:bg-white/5 p-3 rounded-xl flex flex-col focus-within:ring-1 focus-within:ring-black dark:focus-within:ring-white">
                                    <label className="text-[10px] font-bold opacity-50 uppercase">{key}</label>
                                    <input
                                        type="number"
                                        min="0" max="255"
                                        value={rgb[key as keyof typeof rgb]}
                                        onChange={(e) => handleRgbChange(key as 'r' | 'g' | 'b', e.target.value)}
                                        className="bg-transparent font-mono text-sm outline-none w-full"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* HSB Input */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium opacity-70">HSB</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['h', 's', 'b'].map((key) => (
                                <div key={key} className="bg-gray-50 dark:bg-white/5 p-3 rounded-xl flex flex-col focus-within:ring-1 focus-within:ring-black dark:focus-within:ring-white">
                                    <label className="text-[10px] font-bold opacity-50 uppercase">{key}</label>
                                    <div className="flex items-center">
                                        <input
                                            type="number"
                                            min="0" max={key === 'h' ? 360 : 100}
                                            value={hsb[key as keyof typeof hsb]}
                                            onChange={(e) => handleHsbChange(key as 'h' | 's' | 'b', e.target.value)}
                                            className="bg-transparent font-mono text-sm outline-none w-full"
                                        />
                                        <span className="text-xs opacity-50">{key === 'h' ? '°' : '%'}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="text-xs opacity-50 pt-4 border-t border-gray-100 dark:border-gray-800">
                        Type a short Hex code (like 'F' or '3A') and press Enter to autofill.
                    </p>
                </div>
            </div>

            {/* Shades Grid */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50 dark:bg-black">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 h-full">
                    {shades.map((shade, index) => {
                        const textColor = getContrastColor(shade);
                        return (
                            <div
                                key={index}
                                className="relative group rounded-2xl flex flex-col items-center justify-center p-6 shadow-sm transition-transform hover:scale-[1.02] hover:shadow-xl cursor-pointer"
                                style={{ backgroundColor: shade, color: textColor }}
                                onClick={() => copyToClipboard(shade)}
                            >
                                <span className="font-bold text-xl mb-1">{shade}</span>
                                <span className="text-xs opacity-60">{(index * 10) + 5}% L</span>

                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 dark:group-hover:bg-white/10 rounded-2xl transition-colors" />
                                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Copy size={16} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Toast Notification */}
            {toastMessage && (
                <div className="fixed top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-fade-in-down">
                    {toastMessage}
                </div>
            )}
        </div>
    );
}
