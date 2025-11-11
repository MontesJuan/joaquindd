import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import Card from './Card';
import type { WBSItem } from '../types';

interface GanttChartProps {
    wbsItems: WBSItem[];
    onUpdateWbsItem: (wbsId: string, updatedWbsItem: Partial<WBSItem>) => void;
}

const MONTH_NAMES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const DAY_WIDTH = 30; // Width of a single day cell in pixels

// --- Helper Functions ---
const addDays = (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const dateToYMD = (date: Date): string => {
    return date.toISOString().split('T')[0];
};

const diffDays = (date1: Date, date2: Date): number => {
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// --- GanttChart Component ---
const GanttChart: React.FC<GanttChartProps> = ({ wbsItems, onUpdateWbsItem }) => {
    const gridRef = useRef<HTMLDivElement>(null);
    const [dragging, setDragging] = useState<{ id: string; type: 'start' | 'end' | 'move'; startX: number; originalStart: Date; originalEnd: Date } | null>(null);
    const [tooltip, setTooltip] = useState<{ content: React.ReactNode; x: number; y: number } | null>(null);

    const { chartStartDate, chartEndDate, totalDays, months } = useMemo(() => {
        if (wbsItems.length === 0) {
            const start = new Date();
            const end = addDays(start, 30);
            return { chartStartDate: start, chartEndDate: end, totalDays: 30, months: [] };
        }

        let minDate = new Date(wbsItems[0].startDate);
        let maxDate = new Date(wbsItems[0].endDate);

        wbsItems.forEach(item => {
            const start = new Date(item.startDate);
            const end = new Date(item.endDate);
            if (start < minDate) minDate = start;
            if (end > maxDate) maxDate = end;
        });
        
        const chartStartDate = addDays(minDate, -7);
        const chartEndDate = addDays(maxDate, 7);
        const totalDays = diffDays(chartStartDate, chartEndDate) + 1;

        const months: { name: string, year: number, days: number }[] = [];
        let currentDate = new Date(chartStartDate);
        while (currentDate <= chartEndDate) {
            const month = currentDate.getMonth();
            const year = currentDate.getFullYear();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const daysLeftInMonth = daysInMonth - currentDate.getDate() + 1;
            
            let daysToAdd = daysLeftInMonth;
            if (addDays(currentDate, daysLeftInMonth - 1) > chartEndDate) {
                daysToAdd = diffDays(currentDate, chartEndDate) + 1;
            }

            months.push({ name: MONTH_NAMES[month], year: year, days: daysToAdd });
            currentDate = addDays(currentDate, daysToAdd);
        }

        return { chartStartDate, chartEndDate, totalDays, months };
    }, [wbsItems]);

    const todayPosition = useMemo(() => {
        const today = new Date();
        if (today < chartStartDate || today > chartEndDate) return null;
        return (diffDays(chartStartDate, today)) * DAY_WIDTH;
    }, [chartStartDate, chartEndDate]);


    // --- Drag Handlers ---
    const handleMouseDown = (e: React.MouseEvent, id: string, type: 'start' | 'end' | 'move') => {
        e.preventDefault();
        const item = wbsItems.find(w => w.id === id);
        if (!item) return;
        setDragging({
            id,
            type,
            startX: e.clientX,
            originalStart: new Date(item.startDate),
            originalEnd: new Date(item.endDate),
        });
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!dragging || !gridRef.current) return;
        
        const dx = e.clientX - dragging.startX;
        const daysMoved = Math.round(dx / DAY_WIDTH);

        let newStartDate: Date;
        let newEndDate: Date;
        
        const duration = diffDays(dragging.originalStart, dragging.originalEnd);

        if (dragging.type === 'start') {
            newStartDate = addDays(dragging.originalStart, daysMoved);
            newEndDate = dragging.originalEnd;
            if (newStartDate > newEndDate) newStartDate = newEndDate;
        } else if (dragging.type === 'end') {
            newStartDate = dragging.originalStart;
            newEndDate = addDays(dragging.originalEnd, daysMoved);
            if (newEndDate < newStartDate) newEndDate = newStartDate;
        } else { // 'move'
            newStartDate = addDays(dragging.originalStart, daysMoved);
            newEndDate = addDays(newStartDate, duration);
        }

        onUpdateWbsItem(dragging.id, { startDate: dateToYMD(newStartDate), endDate: dateToYMD(newEndDate) });

    }, [dragging, onUpdateWbsItem]);

    const handleMouseUp = useCallback(() => {
        setDragging(null);
    }, []);

    useEffect(() => {
        if (dragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        } else {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [dragging, handleMouseMove, handleMouseUp]);
    
    // --- Tooltip Handlers ---
    const handleMouseEnterBar = (e: React.MouseEvent, item: WBSItem) => {
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        setTooltip({
            x: e.clientX,
            y: rect.top - 10,
            content: (
                <div className="text-sm">
                    <p className="font-bold">{item.code} - {item.description}</p>
                    <p>Inicio: {item.startDate}</p>
                    <p>Fin: {item.endDate}</p>
                    <p>Progreso: {item.progress}%</p>
                </div>
            )
        });
    };
    
    const handleMouseLeaveBar = () => {
        setTooltip(null);
    };

    return (
        <Card title="CRONOGRAMA DE PROYECTO (GANTT)">
            <div className="relative overflow-x-auto overflow-y-hidden select-none pb-4">
                <div className="flex text-sm text-gray-400 font-semibold" style={{ width: totalDays * DAY_WIDTH }}>
                    {/* Month Headers */}
                    {months.map((month, i) => (
                        <div key={`${month.name}-${i}`} className="text-center border-r border-slate-700" style={{ width: month.days * DAY_WIDTH }}>
                            {month.name} {month.year}
                        </div>
                    ))}
                </div>
                <div className="flex text-xs text-gray-500" style={{ width: totalDays * DAY_WIDTH }}>
                    {/* Day Headers */}
                    {Array.from({ length: totalDays }).map((_, i) => {
                        const day = addDays(chartStartDate, i).getDate();
                        return (
                            <div key={i} className="flex-shrink-0 text-center border-r border-slate-700" style={{ width: DAY_WIDTH }}>
                                {day}
                            </div>
                        );
                    })}
                </div>
                {/* Grid and Bars */}
                <div ref={gridRef} className="relative mt-2" style={{ height: wbsItems.length * 40 }}>
                     {/* Vertical Grid Lines */}
                    {Array.from({ length: totalDays }).map((_, i) => (
                        <div key={i} className="absolute h-full top-0 border-r border-slate-800" style={{ left: i * DAY_WIDTH, width: DAY_WIDTH }}></div>
                    ))}
                    {/* Today Marker */}
                    {todayPosition !== null && (
                        <div className="absolute top-0 h-full w-0.5 bg-cyan-400 z-20" style={{ left: todayPosition }}></div>
                    )}

                    {wbsItems.map((item, index) => {
                        const start = new Date(item.startDate);
                        const end = new Date(item.endDate);
                        const left = diffDays(chartStartDate, start) * DAY_WIDTH;
                        const width = (diffDays(start, end) + 1) * DAY_WIDTH;

                        return (
                            <div key={item.id} className="absolute flex items-center" style={{ top: index * 40, left, width, height: 28 }}>
                               <div 
                                    className="relative w-full h-full bg-slate-600 rounded-md shadow-md cursor-move group"
                                    onMouseDown={(e) => handleMouseDown(e, item.id, 'move')}
                                    onMouseEnter={(e) => handleMouseEnterBar(e, item)}
                                    onMouseLeave={handleMouseLeaveBar}
                                >
                                    {/* Progress Bar */}
                                    <div className="absolute top-0 left-0 h-full bg-cyan-500 rounded-md" style={{ width: `${item.progress}%` }}></div>
                                    {/* Task Text */}
                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-white text-xs font-semibold z-10 truncate pr-2">
                                        {item.code} - {item.description}
                                    </span>
                                    {/* Resize Handles */}
                                    <div 
                                        className="absolute left-0 top-0 w-2 h-full cursor-ew-resize opacity-0 group-hover:opacity-100"
                                        onMouseDown={(e) => handleMouseDown(e, item.id, 'start')}
                                    ></div>
                                    <div 
                                        className="absolute right-0 top-0 w-2 h-full cursor-ew-resize opacity-0 group-hover:opacity-100"
                                        onMouseDown={(e) => handleMouseDown(e, item.id, 'end')}
                                    ></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
            
             {tooltip && (
                <div 
                    className="fixed z-50 p-2 bg-slate-900/80 backdrop-blur-sm border border-slate-600 rounded-md shadow-lg pointer-events-none"
                    style={{ 
                        transform: `translate(${tooltip.x + 15}px, ${tooltip.y}px)`,
                        top: 0,
                        left: 0
                    }}
                >
                    {tooltip.content}
                </div>
            )}
        </Card>
    );
};

export default GanttChart;