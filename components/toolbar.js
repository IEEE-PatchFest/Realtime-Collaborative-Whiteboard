"use client";

export default function Toolbar({ onClear }) {
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
      <div className="flex items-center gap-3 rounded-xl bg-white/90 backdrop-blur-md shadow-lg border border-gray-200 px-4 py-2">
        <button
          onClick={onClear}
          className="
            rounded-lg 
            bg-red-500 
            px-4 py-2 
            text-sm font-semibold text-white
            transition-all duration-200
            hover:bg-red-600 
            active:scale-95
            focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2
          "
        >
          Clear Board
        </button>
      </div>
    </div>
  );
}
