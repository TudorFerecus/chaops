import React from 'react';

interface HeaderSectionProps {
  targetId: string;
  setTargetId: (id: string) => void;
}

export const HeaderSection: React.FC<HeaderSectionProps> = ({
  targetId,
  setTargetId,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
      <div>
        <h1
          className="text-6xl font-black tracking-tight leading-relaxed"
          style={{
            background:
              'linear-gradient(135deg,#fff 0%,#a5b4fc 45%,#c084fc 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          API Testing
        </h1>
        <p className="text-gray-400 text-base max-w-md leading-relaxed">
          An easy way to test the API Manually.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 backdrop-blur-lg md:min-w-[260px]">
          <span className="font-mono text-sm text-gray-500 whitespace-nowrap">
            :id =
          </span>
          <input
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            placeholder="resource id…"
            className="bg-transparent outline-none text-white font-mono text-sm flex-1 placeholder:text-gray-700"
          />
        </div>
      </div>
    </div>
  );
};
