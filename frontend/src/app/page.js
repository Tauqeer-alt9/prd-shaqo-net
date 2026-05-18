'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        router.push('/login');
    }, [router]);

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0B0F19]">
            <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider animate-pulse">
                    Routing to Portal Gate...
                </p>
            </div>
        </div>
    );
}
