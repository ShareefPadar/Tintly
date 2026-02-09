'use client';

import { useState, useEffect, useMemo } from 'react';
import { Copy, Plus, X, RefreshCcw } from 'lucide-react';
import { generateRandomHex, expandHexCode } from '@/utils/colors';
import { useToast } from '@/hooks/useToast';

interface GradientStop {
    id: string;
    color: string;
    position: number;
}

export default function GradientBuilder() {
    const [stops, setStops] = useState<GradientStop[]>([
        { id: '1', color: generateRandomHex(), position: 0 },
        { id: '2', color: generateRandomHex(), position: 100 }
    ]);
    const [angle, setAngle] = useState(90);
    const [hexInputs, setHexInputs] = useState<Record<string, string>>({});
    const { message: toastMessage, showToast } = useToast();

    // Memoize gradient string to avoid recalculation on every render
    const gradientString = useMemo(
        () => `linear-gradient(${angle}deg, ${stops.map(s => `${s.color} ${s.position}%`).join(', ')})`,
        [angle, stops]
    );

    // Initialize hex inputs when stops change
    useEffect(() => {
        const newInputs: Record<string, string> = {};
        stops.forEach(stop => {
            if (!hexInputs[stop.id]) {
                newInputs[stop.id] = stop.color.replace('#', '').toUpperCase();
            }
        });
        if (Object.keys(newInputs).length > 0) {
            setHexInputs(prev => ({ ...prev, ...newInputs }));
        }
    }, [stops, hexInputs]);

    const addStop = () => {
        if (stops.length >= 3) return;
        const newStop = {
            id: Math.random().toString(),
            color: generateRandomHex(),
            position: 50
        };
        const newStops = [...stops];
        newStops.splice(1, 0, newStop);
        setStops(newStops);
    };

    const removeStop = (id: string) => {
        if (stops.length <= 2) return;
        setStops(stops.filter(s => s.id !== id));
        const newInputs = { ...hexInputs };
        delete newInputs[id];
        setHexInputs(newInputs);
    };

    const updateStop = (id: string, field: keyof GradientStop, value: string | number) => {
        setStops(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
    };

    const handleHexChange = (id: string, val: string) => {
        const cleaned = val.toUpperCase().replace(/[^0-9A-F]/g, '');
        if (cleaned.length <= 6) {
            setHexInputs(prev => ({ ...prev, [id]: cleaned }));
            if (cleaned.length === 6) {
                updateStop(id, 'color', '#' + cleaned);
            }
        }
    };

    const handleHexKeyDown = (id: string, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const expanded = expandHexCode(hexInputs[id] || '');

            if (expanded) {
                updateStop(id, 'color', '#' + expanded);
                setHexInputs(prev => ({ ...prev, [id]: expanded }));
                (e.target as HTMLInputElement).blur();
            }
        }
    };

    const randomize = () => {
        setStops(prev => prev.map(s => {
            const newColor = generateRandomHex();
            setHexInputs(prevInputs => ({ ...prevInputs, [s.id]: newColor.replace('#', '').toUpperCase() }));
            return { ...s, color: newColor };
        }));
    };

    const copyCss = () => {
        const code = `background: ${gradientString};`;
        showToast('CSS copied!');
        navigator.clipboard.writeText(code);
    };

    return (
        <div className="flex flex-col md:flex-row h-screen w-full">
            {/* Controls Panel */}
            <div className="w-full md:w-1/3 bg-white dark:bg-gray-900 p-8 flex flex-col gap-8 overflow-y-auto border-r border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Builder</h2>
                    <button onClick={randomize} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors" title="Randomize Colors">
                        <RefreshCcw size={20} />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Angle Slider */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm font-medium opacity-70">
                            <label>Angle</label>
                            <span>{angle}°</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="360"
                            value={angle}
                            onChange={(e) => setAngle(Number(e.target.value))}
                            className="w-full accent-black dark:accent-white h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            aria-label="Gradient angle"
                        />
                    </div>

                    {/* Color Stops */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium opacity-70">Colors</label>
                            {stops.length < 3 && (
                                <button
                                    onClick={addStop}
                                    className="text-xs flex items-center gap-1 bg-gray-100 dark:bg-white/10 px-2 py-1 rounded hover:opacity-80 transition-opacity"
                                >
                                    <Plus size={12} /> Add Middle
                                </button>
                            )}
                        </div>

                        {stops.map((stop, index) => (
                            <div key={stop.id} className="flex items-center gap-4 bg-gray-50 dark:bg-white/5 p-3 rounded-xl">
                                <input
                                    type="color"
                                    value={stop.color}
                                    onChange={(e) => {
                                        updateStop(stop.id, 'color', e.target.value);
                                        setHexInputs(prev => ({ ...prev, [stop.id]: e.target.value.replace('#', '').toUpperCase() }));
                                    }}
                                    className="w-10 h-10 rounded cursor-pointer border-none p-0 bg-transparent flex-shrink-0"
                                    aria-label={`Color stop ${index + 1}`}
                                />
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-1 font-mono text-sm focus-within:ring-1 focus-within:ring-black dark:focus-within:ring-white rounded px-2 py-1">
                                        <span className="opacity-50 select-none">#</span>
                                        <input
                                            type="text"
                                            value={hexInputs[stop.id] || stop.color.replace('#', '').toUpperCase()}
                                            onChange={(e) => handleHexChange(stop.id, e.target.value)}
                                            onKeyDown={(e) => handleHexKeyDown(stop.id, e)}
                                            className="w-full bg-transparent uppercase outline-none"
                                            maxLength={6}
                                            placeholder="000000"
                                            aria-label={`Hex code for color stop ${index + 1}`}
                                        />
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={stop.position}
                                        onChange={(e) => updateStop(stop.id, 'position', Number(e.target.value))}
                                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                        aria-label={`Position for color stop ${index + 1}`}
                                    />
                                </div>
                                {stops.length > 2 && index === 1 && (
                                    <button onClick={() => removeStop(stop.id)} className="opacity-50 hover:opacity-100" aria-label="Remove middle color stop">
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Copy Button */}
                    <button
                        onClick={copyCss}
                        className="w-full py-4 bg-black text-white dark:bg-white dark:text-black font-bold rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-transform"
                    >
                        <Copy size={18} /> Copy CSS
                    </button>
                </div>
            </div>

            {/* Live Preview */}
            <div
                className="flex-1 h-[50vh] md:h-screen w-full relative"
                style={{ background: gradientString }}
            >
                <div className="absolute bottom-6 right-6 bg-black/20 backdrop-blur-md text-white px-4 py-2 rounded-lg font-mono text-xs max-w-md hidden md:block">
                    {gradientString}
                </div>
            </div>

            {/* Toast */}
            {toastMessage && (
                <div className="fixed top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-fade-in-down">
                    {toastMessage}
                </div>
            )}
        </div>
    );
}
