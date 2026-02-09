'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCcw } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import ColorColumn from './ColorColumn';
import ShadesModal from './ShadesModal';
import { generateRandomHex, hexToRgb } from '@/utils/colors';

interface ColorState {
    hex: string;
    locked: boolean;
}

export default function PaletteGenerator() {
    const [colors, setColors] = useState<ColorState[]>([]);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const [shadesColor, setShadesColor] = useState<string | null>(null);
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialized = useRef(false);

    // Sync state to URL
    useEffect(() => {
        if (colors.length > 0) {
            const hexString = colors.map(c => c.hex.replace('#', '')).join('-');
            const lockedString = colors.map(c => c.locked ? '1' : '0').join('');
            router.replace(`?colors=${hexString}&locked=${lockedString}`, { scroll: false });
        }
    }, [colors, router]);

    const generatePalette = useCallback(() => {
        setColors(prev => {
            // If no colors (initial), generate all 5
            if (prev.length === 0) {
                return Array.from({ length: 5 }).map(() => ({
                    hex: generateRandomHex(),
                    locked: false
                }));
            }

            // Otherwise generate only unlocked
            return prev.map(color => {
                if (color.locked) return color;
                return { ...color, hex: generateRandomHex() };
            });
        });
    }, []);

    // Initial generation from URL or Random
    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;

        const dateParam = searchParams.get('colors');
        const lockedParam = searchParams.get('locked');

        if (dateParam) {
            const hexes = dateParam.split('-');
            const locks = lockedParam ? lockedParam.split('') : [];

            if (hexes.length === 5) {
                const loadedColors = hexes.map((hex, i) => ({
                    hex: '#' + hex,
                    locked: locks[i] === '1'
                }));
                setColors(loadedColors);
                return;
            }
        }

        generatePalette();
    }, [generatePalette, searchParams]);

    // Keyboard listeners
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                e.preventDefault(); // Prevent scrolling
                generatePalette();
            }
            if (e.code === 'KeyL' && hoveredIndex !== null) {
                toggleLock(hoveredIndex);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [generatePalette, hoveredIndex]);

    const toggleLock = (index: number) => {
        setColors(prev => {
            const newColors = [...prev];
            newColors[index] = { ...newColors[index], locked: !newColors[index].locked };
            return newColors;
        });
    };

    const copyToClipboard = (color: string, isShift: boolean) => {
        let textToCopy = color;
        if (isShift) {
            const rgb = hexToRgb(color);
            if (rgb) textToCopy = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
        }

        navigator.clipboard.writeText(textToCopy).then(() => {
            setToastMessage(`Copied ${textToCopy}!`);
            setTimeout(() => setToastMessage(null), 2000);
        });
    };

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setToastMessage(`Copied ${text}!`);
            setTimeout(() => setToastMessage(null), 2000);
        });
    };

    const updateColor = (index: number, newColor: string) => {
        setColors(prev => {
            const newColors = [...prev];
            newColors[index] = { ...newColors[index], hex: newColor };
            return newColors;
        });
    };

    return (
        <main className="flex flex-col md:flex-row h-screen w-full relative">
            <div className="flex flex-col md:flex-row h-full w-full">
                {colors.map((color, index) => (
                    <ColorColumn
                        key={index}
                        color={color.hex}
                        locked={color.locked}
                        onLockToggle={() => toggleLock(index)}
                        onCopy={copyToClipboard}
                        onHover={(isHovering) => setHoveredIndex(isHovering ? index : null)}
                        onShadesClick={setShadesColor}
                        onColorChange={(newColor) => updateColor(index, newColor)}
                    />
                ))}
            </div>

            {shadesColor && (
                <ShadesModal
                    baseColor={shadesColor}
                    onClose={() => setShadesColor(null)}
                    onCopy={handleCopy}
                />
            )}

            {/* Floating Action Button for Mobile mostly, but visible on Desktop too if preferred */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 md:hidden z-20">
                <button
                    onClick={generatePalette}
                    className="bg-black text-white dark:bg-white dark:text-black px-6 py-3 rounded-full font-bold shadow-lg flex items-center gap-2"
                >
                    <RefreshCcw size={18} />
                    Generate
                </button>
            </div>

            {/* Toast Notification */}
            {toastMessage && (
                <div className="fixed top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-fade-in-down">
                    {toastMessage}
                </div>
            )}
        </main>
    );
}
