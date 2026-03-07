'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

type AvatarState = 'idle' | 'thinking' | 'planning' | 'excited';

interface TravelAvatarProps {
    state?: AvatarState;
}

const messages: Record<AvatarState, string> = {
    idle: '',
    thinking: 'Hmm, laissez-moi réfléchir... 🤔',
    planning: 'Je prépare votre voyage ! ✨',
    excited: 'Parfait, c\'est trouvé ! 🎉',
};

export function TravelAvatar({ state = 'idle' }: TravelAvatarProps) {
    const [showBubble, setShowBubble] = useState(false);

    useEffect(() => {
        if (state !== 'idle') {
            setShowBubble(true);
            const timer = setTimeout(() => setShowBubble(false), 3000);
            return () => clearTimeout(timer);
        }
        setShowBubble(false);
    }, [state]);

    return (
        <div className="flex flex-col items-center gap-4">
            {/* Speech bubble */}
            {showBubble && messages[state] && (
                <div className="relative bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-4 py-2 shadow-lg text-sm font-medium text-white animate-fade-in-up">
                    {messages[state]}
                    {/* bubble tail */}
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[8px] border-l-transparent border-r-transparent border-t-white/20" />
                </div>
            )}

            {/* Globe Mascot Image */}
            <div className={`relative w-24 h-24 transition-transform duration-500 rounded-full ${state === 'excited' ? 'scale-110' : ''
                }`}>
                <Image
                    src="/images/globe-mascot.jpg"
                    alt="Explora - votre assistant voyage"
                    fill
                    className="object-cover globe-mascot-cutout"
                />
            </div>
        </div>
    );
}
