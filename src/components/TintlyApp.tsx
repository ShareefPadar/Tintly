'use client';

import { useState } from 'react';
import { Palette, Layers, Grid } from 'lucide-react';
import PaletteGenerator from './PaletteGenerator';
import GradientBuilder from './GradientBuilder';
import ShadesGenerator from './ShadesGenerator';

export default function TintlyApp() {
    const [mode, setMode] = useState<'palette' | 'gradient' | 'shades'>('palette');

    return (
        <div className="relative">
            {/* Navigation Switcher */}
            <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-40 bg-white/80 dark:bg-black/80 backdrop-blur-md p-1.5 rounded-full shadow-lg border border-gray-200 dark:border-gray-800 flex gap-1">
                <button
                    onClick={() => setMode('palette')}
                    className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all ${mode === 'palette'
                        ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                        : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                        }`}
                >
                    <Palette size={16} /> Palette
                </button>
                <button
                    onClick={() => setMode('gradient')}
                    className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all ${mode === 'gradient'
                        ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                        : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                        }`}
                >
                    <Layers size={16} /> Gradient
                </button>
                <button
                    onClick={() => setMode('shades')}
                    className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all ${mode === 'shades'
                        ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                        : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                        }`}
                >
                    <Grid size={16} /> Shades
                </button>
            </nav>

            {/* Main Content */}
            <div className="w-full">
                {mode === 'palette' && <PaletteGenerator />}
                {mode === 'gradient' && <GradientBuilder />}
                {mode === 'shades' && <ShadesGenerator />}
            </div>
        </div>
    );
}
