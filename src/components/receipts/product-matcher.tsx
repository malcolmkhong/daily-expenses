'use client';

import { useState, useEffect } from 'react';
import { Loader2, Link2 } from 'lucide-react';

export interface ProductMatch {
    productId: string;
    productName: string;
    confidence: number;
}

interface ProductMatcherProps {
    itemName: string;
    value?: string | null;
    onChange: (productId: string | null) => void;
}

export function ProductMatcher({ itemName, value, onChange }: ProductMatcherProps) {
    const [matches, setMatches] = useState<ProductMatch[]>([]);
    const [loading, setLoading] = useState(false);

    // Custom simple debounce since we interact with an API
    const [debouncedName, setDebouncedName] = useState(itemName);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedName(itemName), 500);
        return () => clearTimeout(timer);
    }, [itemName]);

    useEffect(() => {
        if (!debouncedName || debouncedName.length < 2) {
            setMatches([]);
            return;
        }

        let isMounted = true;
        const fetchMatches = async () => {
            setLoading(true);
            try {
                const res = await fetch(`/api/products/match?name=${encodeURIComponent(debouncedName)}&limit=3`);
                if (res.ok) {
                    const json = await res.json();
                    if (isMounted) setMatches(json.data || []);
                }
            } catch (err) {
                console.error('Failed to fetch product matches', err);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchMatches();
        return () => { isMounted = false; };
    }, [debouncedName]);

    return (
        <div className="relative w-full">
            <div className="flex items-center absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                {loading ? <Loader2 className="w-4 h-4 text-gray-400 animate-spin" /> : <Link2 className="w-4 h-4 text-gray-400" />}
            </div>
            <select
                value={value || ""}
                onChange={(e) => onChange(e.target.value || null)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 pr-8 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
                <option value="">Auto-create / Auto-link</option>
                {matches.map(match => (
                    <option key={match.productId} value={match.productId}>
                        {match.productName} ({Math.round(match.confidence * 100)}%)
                    </option>
                ))}
            </select>
        </div>
    );
}
