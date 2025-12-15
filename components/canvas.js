'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

export default function Canvas() {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);

    // Drawing state
    const [isDrawing, setIsDrawing] = useState(false);
    const [strokes, setStrokes] = useState([]); // [{ color, width, points: [{x,y,t}] }]
    const [currentStroke, setCurrentStroke] = useState(null);

    // Playback state
    const [mode, setMode] = useState('draw'); // 'draw' | 'playback'
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [progress, setProgress] = useState(0); // 0 to 1 ideally, or time

    // Refs for animation
    const animationRef = useRef(null);
    const startTimeRef = useRef(0); // The timestamp of the first stroke in the session
    const playbackStartTimeRef = useRef(0); // When playback started

    // Canvas configuration
    const strokeColor = '#000000';
    const strokeWidth = 3;

    // Initialize canvas size
    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (canvas && container) {
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
        }

        // Handle resize
        const handleResize = () => {
            if (canvas && container) {
                // Saving image data could be done here to persist, but for now we just resize
                canvas.width = container.clientWidth;
                canvas.height = container.clientHeight;
                redraw(); // We need to redraw strokes after resize
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Helper to get total duration
    const getDuration = useCallback(() => {
        if (strokes.length === 0) return 0;
        const first = strokes[0].points[0].t;
        const lastStroke = strokes[strokes.length - 1];
        const last = lastStroke.points[lastStroke.points.length - 1].t;
        return last - first;
    }, [strokes]);

    // Redraw function - renders strokes up to a specific relative time (or all if time is null)
    const redraw = useCallback((targetTime = null) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // We also need to draw the current stroke if we are drawing
        const strokesToDraw = [...strokes];
        if (currentStroke) {
            strokesToDraw.push(currentStroke);
        }

        if (strokesToDraw.length === 0) return;

        const firstTime = strokesToDraw[0].points[0].t;

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        strokesToDraw.forEach(stroke => {
            ctx.beginPath();
            ctx.strokeStyle = stroke.color;
            ctx.lineWidth = stroke.width;

            let hasVisiblePoints = false;

            // If targetTime is null, draw everything. Otherwise check timestamps.
            for (let i = 0; i < stroke.points.length; i++) {
                const point = stroke.points[i];
                const pointRelTime = point.t - firstTime;

                if (targetTime !== null && pointRelTime > targetTime) {
                    break; // Stop drawing this stroke if we exceeded target time
                }

                if (i === 0) {
                    ctx.moveTo(point.x, point.y);
                } else {
                    ctx.lineTo(point.x, point.y);
                }
                hasVisiblePoints = true;
            }

            if (hasVisiblePoints) {
                ctx.stroke();
            }
        });
    }, [strokes, currentStroke]);

    // Handle Playback Animation
    useEffect(() => {
        if (isPlaying && mode === 'playback') {
            let animationFrameId;

            const animate = () => {
                const now = Date.now();
                // Calculate how much time has passed in the "video"
                // We need to track the accumulated time. 
                // Simplification: We map real time passed * speed to video time.

                // However, a robust way is:
                // videoTime = (now - playbackStartTimeRef.current) * speed
                // BUT this resets if we pause. 
                // So we probably need a "baseTime" state or ref that stores where we were when we hit play.
            };
        }
    }, [isPlaying, mode, playbackSpeed]);

    // Better Playback Logic
    useEffect(() => {
        let animationFrameId;
        let lastFrameTime = Date.now();

        const renderLoop = () => {
            if (!isPlaying || mode !== 'playback') return;

            const now = Date.now();
            const delta = now - lastFrameTime;
            lastFrameTime = now;

            // Update the progress/timer
            // We rely on getDuration()
            const duration = getDuration();
            if (duration === 0) {
                setIsPlaying(false);
                return;
            }

            setProgress(prev => {
                const newTime = prev + (delta * playbackSpeed);
                if (newTime >= duration) {
                    setIsPlaying(false);
                    return duration;
                }
                return newTime;
            });

            animationFrameId = requestAnimationFrame(renderLoop);
        };

        if (isPlaying) {
            lastFrameTime = Date.now();
            animationFrameId = requestAnimationFrame(renderLoop);
        }

        return () => cancelAnimationFrame(animationFrameId);
    }, [isPlaying, mode, playbackSpeed, getDuration]);

    // Sync draw with progress
    useEffect(() => {
        if (mode === 'playback') {
            redraw(progress);
        } else {
            redraw(null); // Draw fully in edit mode
        }
    }, [progress, mode, redraw]);

    const startDrawing = (e) => {
        if (mode !== 'draw') return;
        const { offsetX, offsetY } = e.nativeEvent;
        setIsDrawing(true);
        setCurrentStroke({
            color: strokeColor,
            width: strokeWidth,
            points: [{ x: offsetX, y: offsetY, t: Date.now() }]
        });
    };

    const draw = (e) => {
        if (!isDrawing || mode !== 'draw') return;
        const { offsetX, offsetY } = e.nativeEvent;

        const newPoint = { x: offsetX, y: offsetY, t: Date.now() };
        setCurrentStroke(prev => {
            if (!prev) return null;
            return {
                ...prev,
                points: [...prev.points, newPoint]
            };
        });

        // Optimization: Draw just the new segment immediately to avoid lag
        // But our redraw() is active via effects potentially? 
        // Actually, calling redraw() on every mousemove might be expensive.
        // For now, let's rely on React state updates -> redraw by effect?
        // NO, setState on mouseMove is slow. 
        // Better: Draw directly to canvas, and only update state slightly less often or just update state and rely on fast React 18 batching. 
        // To make it smooth, we usually draw directly to context here.

        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.lineWidth = strokeWidth;
            ctx.lineCap = 'round';
            ctx.strokeStyle = strokeColor;

            // We need the previous point. 
            // Since currentStroke state update is async, we might not have it here easily without ref.
            // But we can just draw line from previous recorded point if we track it?
            // Let's just trust basic React rendering for this generic task first. 
            // If it lags, we optimize.
        }
    };

    const stopDrawing = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        if (currentStroke) {
            setStrokes(prev => [...prev, currentStroke]);
            setCurrentStroke(null);
        }
    };

    // Re-implement Draw logic to be performant
    // We will use a Ref for currentStroke to avoid closure staleness and draw immediately
    const processingRef = useRef(false);

    // Actually, let's keep it simple. 
    // We'll update state on MouseUp. On MouseMove, we update a Ref and draw to canvas.

    const currentPathRef = useRef([]);

    const onMouseDown = (e) => {
        if (mode !== 'draw') return;
        setIsDrawing(true);
        const { offsetX, offsetY } = e.nativeEvent;
        const point = { x: offsetX, y: offsetY, t: Date.now() };
        currentPathRef.current = [point];

        const ctx = canvasRef.current.getContext('2d');
        ctx.beginPath();
        ctx.moveTo(offsetX, offsetY);
        ctx.fillStyle = strokeColor;
        ctx.fillRect(offsetX, offsetY, 1, 1); // Dot
    };

    const onMouseMove = (e) => {
        if (!isDrawing || mode !== 'draw') return;
        const { offsetX, offsetY } = e.nativeEvent;
        const point = { x: offsetX, y: offsetY, t: Date.now() };

        const ctx = canvasRef.current.getContext('2d');
        const prev = currentPathRef.current[currentPathRef.current.length - 1];

        ctx.lineWidth = strokeWidth;
        ctx.lineCap = 'round';
        ctx.strokeStyle = strokeColor;

        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(offsetX, offsetY);
        ctx.stroke();

        currentPathRef.current.push(point);
    };

    const onMouseUp = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        if (currentPathRef.current.length > 0) {
            setStrokes(prev => [
                ...prev,
                {
                    color: strokeColor,
                    width: strokeWidth,
                    points: currentPathRef.current
                }
            ]);
        }
        currentPathRef.current = [];
    };

    const reset = () => {
        setStrokes([]);
        setProgress(0);
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    };

    return (
        <div className="flex flex-col h-full w-full bg-gray-50">
            {/* Controls Bar */}
            <div className="p-4 bg-white shadow-sm border-b flex items-center justify-between z-10">
                <h2 className="font-bold text-lg text-gray-700">Whiteboard Playback</h2>

                <div className="flex items-center gap-4">
                    <div className="flex bg-gray-100 rounded-lg p-1">
                        <button
                            onClick={() => { setMode('draw'); setIsPlaying(false); redraw(null); }}
                            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${mode === 'draw' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Draw
                        </button>
                        <button
                            onClick={() => { setMode('playback'); setProgress(0); }}
                            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${mode === 'playback' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Preview
                        </button>
                    </div>

                    {mode === 'playback' && (
                        <div className="flex items-center gap-3 border-l pl-4 border-gray-200">
                            <button
                                onClick={() => {
                                    if (progress >= getDuration()) setProgress(0);
                                    setIsPlaying(!isPlaying);
                                }}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 transition"
                            >
                                {isPlaying ? (
                                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5zm5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5z" /></svg>
                                ) : (
                                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="m11.596 8.697-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393z" /></svg>
                                )}
                            </button>

                            <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500 font-medium">SPEED</span>
                                <select
                                    value={playbackSpeed}
                                    onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                                    className="bg-gray-100 border-none text-sm rounded px-2 py-1 outline-none text-gray-700 cursor-pointer"
                                >
                                    <option value={0.5}>0.5x</option>
                                    <option value={1}>1x</option>
                                    <option value={2}>2x</option>
                                    <option value={5}>5x</option>
                                </select>
                            </div>

                            <div className="text-sm font-mono text-gray-500 w-16 text-right">
                                {(progress / 1000).toFixed(1)}s
                            </div>
                        </div>
                    )}
                </div>

                <button onClick={reset} className="text-sm text-red-500 hover:text-red-700 font-medium px-3 py-1.5 hover:bg-red-50 rounded transition-colors">
                    Clear Board
                </button>
            </div>

            <div ref={containerRef} className="flex-1 relative cursor-crosshair overflow-hidden">
                <canvas
                    ref={canvasRef}
                    onMouseDown={onMouseDown}
                    onMouseMove={onMouseMove}
                    onMouseUp={onMouseUp}
                    onMouseLeave={onMouseUp}
                    className="block touch-none"
                />
                {strokes.length === 0 && mode === 'draw' && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                        <p className="text-2xl text-gray-400 font-light">Start drawing to record...</p>
                    </div>
                )}
            </div>
        </div>
    );
}
