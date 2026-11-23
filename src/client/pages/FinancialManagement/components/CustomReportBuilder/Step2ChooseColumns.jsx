import React, { useState, useMemo } from 'react';
import {
    Table, Search, GripVertical, X, RotateCcw,
    ChevronDown, ChevronUp, Info, Calendar, Hash,
    FileText, Layers, ArrowDown, ArrowUp, BarChart2,
    Folder, Tag, Share2, Wallet, User, Award, ArrowUpDown,
    CheckSquare, Square
} from 'lucide-react';
import { COLUMN_SAMPLE_ROWS } from './reportBuilder.constants';

export const Step2ChooseColumns = ({
    definitions,
    selectedColumns,
    setSelectedColumns,
    onResetDefaultColumns
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedGroups, setExpandedGroups] = useState({
        transactionDetails: true,
        accountDetails: true,
        financialAmounts: true,
        other: true
    });
    const [draggedIndex, setDraggedIndex] = useState(null);

    const toggleGroupAccordion = (groupKey) => {
        setExpandedGroups(prev => ({
            ...prev,
            [groupKey]: !prev[groupKey]
        }));
    };

    // Helper to get column icon
    const getColumnIcon = (colId, groupKey) => {
        switch (colId) {
            case 'date':
                return <Calendar className="w-3.5 h-3.5 theme-text" />;
            case 'referenceNo':
                return <Hash className="w-3.5 h-3.5 theme-text" />;
            case 'accountName':
                return <Layers className="w-3.5 h-3.5 theme-text" />;
            case 'particulars':
                return <FileText className="w-3.5 h-3.5 theme-text" />;
            case 'debit':
                return <ArrowDown className="w-3.5 h-3.5 text-emerald-600" />;
            case 'credit':
                return <ArrowUp className="w-3.5 h-3.5 text-rose-600" />;
            case 'closingBalance':
                return <BarChart2 className="w-3.5 h-3.5 theme-text" />;
            case 'accountCode':
                return <Hash className="w-3.5 h-3.5 text-slate-500" />;
            case 'accountGroup':
                return <Folder className="w-3.5 h-3.5 text-amber-600" />;
            case 'accountType':
                return <Tag className="w-3.5 h-3.5 text-blue-600" />;
            case 'entryType':
                return <Tag className="w-3.5 h-3.5 theme-text" />;
            case 'source':
                return <Share2 className="w-3.5 h-3.5 text-slate-500" />;
            case 'runningBalance':
            case 'openingBalance':
                return <Wallet className="w-3.5 h-3.5 text-teal-600" />;
            case 'memberName':
                return <User className="w-3.5 h-3.5 text-cyan-600" />;
            case 'membershipPlan':
                return <Award className="w-3.5 h-3.5 theme-text" />;
            default:
                return <FileText className="w-3.5 h-3.5 text-slate-500" />;
        }
    };

    const isColumnSelected = (colId) => {
        return selectedColumns.some(c => c.id === colId);
    };

    const toggleColumnSelection = (col, groupKey) => {
        if (isColumnSelected(col.id)) {
            setSelectedColumns(prev => prev.filter(c => c.id !== col.id));
        } else {
            setSelectedColumns(prev => [...prev, { id: col.id, label: col.label, group: groupKey }]);
        }
    };

    const removeColumn = (colId) => {
        setSelectedColumns(prev => prev.filter(c => c.id !== colId));
    };

    const moveColumn = (index, direction) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= selectedColumns.length) return;
        const copy = [...selectedColumns];
        const [movedItem] = copy.splice(index, 1);
        copy.splice(targetIndex, 0, movedItem);
        setSelectedColumns(copy);
    };

    // Drag and Drop handlers
    const handleDragStart = (e, index) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = 'move';
        // For Firefox compatibility
        e.dataTransfer.setData('text/plain', index);
    };

    const handleDragOver = (e, index) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e, dropIndex) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === dropIndex) return;
        const copy = [...selectedColumns];
        const [moved] = copy.splice(draggedIndex, 1);
        copy.splice(dropIndex, 0, moved);
        setSelectedColumns(copy);
        setDraggedIndex(null);
    };

    // Filter available column groups by search query
    const filteredGroups = useMemo(() => {
        const groups = definitions?.columnGroups || {};
        if (!searchQuery.trim()) return groups;

        const q = searchQuery.toLowerCase();
        const result = {};

        Object.entries(groups).forEach(([groupKey, group]) => {
            const matchedCols = (group.columns || []).filter(c =>
                c.label.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)
            );
            if (matchedCols.length > 0) {
                result[groupKey] = {
                    ...group,
                    columns: matchedCols
                };
            }
        });
        return result;
    }, [definitions, searchQuery]);

    return (
        <div className="space-y-5 text-xs text-slate-800 dark:text-slate-200 animate-in fade-in duration-200">
            {/* Header info matching screenshot */}
            <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg theme-bg-soft theme-text flex items-center justify-center">
                    <Table className="w-4 h-4" />
                </div>
                <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">Choose Columns</h3>
                    <p className="text-[11px] text-slate-400">
                        Select the columns to display in your report and arrange them in the desired order.
                    </p>
                </div>
            </div>

            {/* Left & Right Dual Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* 1. Left Box: Available Columns (5 Cols) */}
                <div className="lg:col-span-5 bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3.5 flex flex-col">
                    {/* Search Bar */}
                    <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search columns..."
                            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-xs font-semibold focus:outline-none theme-focus-ring"
                        />
                    </div>

                    {/* Accordion Groups */}
                    <div className="space-y-2 overflow-y-auto max-h-[380px] pr-1">
                        {Object.entries(filteredGroups).map(([groupKey, group]) => {
                            const isExpanded = expandedGroups[groupKey] !== false;
                            const groupColumns = group.columns || [];
                            const selectedCount = groupColumns.filter(c => isColumnSelected(c.id)).length;

                            return (
                                <div key={groupKey} className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#121622] overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => toggleGroupAccordion(groupKey)}
                                        className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="font-black text-xs text-slate-800 dark:text-slate-200">
                                                {group.title}
                                            </span>
                                            {selectedCount > 0 && (
                                                <span className="px-1.5 py-0.5 rounded-md theme-badge font-extrabold text-[10px]">
                                                    {selectedCount}
                                                </span>
                                            )}
                                        </div>
                                        {isExpanded ? (
                                            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                                        ) : (
                                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                        )}
                                    </button>

                                    {isExpanded && (
                                        <div className="px-3 pb-2.5 pt-1 space-y-1.5 border-t border-slate-100 dark:border-white/5">
                                            {groupColumns.map((col) => {
                                                const checked = isColumnSelected(col.id);
                                                return (
                                                    <label
                                                        key={col.id}
                                                        className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() => toggleColumnSelection(col, groupKey)}
                                                            className="w-3.5 h-3.5 rounded cursor-pointer theme-checkbox"
                                                        />
                                                        <span className="flex-1">{col.label}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 2. Right Box: Selected Columns with Drag & Drop (7 Cols) */}
                <div className="lg:col-span-7 bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-white/10">
                            <div>
                                <h4 className="text-xs font-black text-slate-900 dark:text-white">
                                    Selected Columns ({selectedColumns.length})
                                </h4>
                                <p className="text-[11px] text-slate-400">Drag and drop to reorder columns.</p>
                            </div>
                            <button
                                type="button"
                                onClick={onResetDefaultColumns}
                                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 theme-hover-soft flex items-center gap-1 text-[11px] font-bold cursor-pointer transition-colors shadow-2xs"
                            >
                                <RotateCcw className="w-3 h-3 theme-text" />
                                <span>Reset to Default</span>
                            </button>
                        </div>

                        {/* Selected Columns Reorderable List */}
                        <div className="space-y-1.5 mt-3 max-h-[380px] overflow-y-auto pr-1">
                            {selectedColumns.length > 0 ? (
                                selectedColumns.map((col, index) => (
                                    <div
                                        key={col.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, index)}
                                        onDragOver={(e) => handleDragOver(e, index)}
                                        onDrop={(e) => handleDrop(e, index)}
                                        className={`flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 shadow-2xs hover:border-[var(--app-primary)] transition-all select-none cursor-move ${
                                            draggedIndex === index ? 'opacity-40 theme-border-soft scale-95' : ''
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-slate-400 hover:text-slate-600">
                                                <GripVertical className="w-3.5 h-3.5" />
                                            </span>
                                            <div className="w-5 h-5 rounded-md theme-bg-soft flex items-center justify-center">
                                                {getColumnIcon(col.id, col.group)}
                                            </div>
                                            <span className="font-bold text-xs text-slate-900 dark:text-white">
                                                {col.label}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            {/* Up / Down arrows for quick keyboard/touch accessibility */}
                                            <button
                                                type="button"
                                                onClick={() => moveColumn(index, -1)}
                                                disabled={index === 0}
                                                className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                                                title="Move Up"
                                            >
                                                ▲
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveColumn(index, 1)}
                                                disabled={index === selectedColumns.length - 1}
                                                className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                                                title="Move Down"
                                            >
                                                ▼
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeColumn(col.id)}
                                                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
                                                title="Remove column"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-8 text-center text-slate-400 font-bold border border-dashed border-slate-300 dark:border-white/10 rounded-2xl">
                                    No columns selected. Check columns from the left panel to include them.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Bottom Card: Column Preview Table matching Screenshot 2 */}
            <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
                        <Info className="w-3.5 h-3.5" />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-slate-900 dark:text-white">Column Preview</h4>
                        <p className="text-[11px] text-slate-400">
                            Your report will include the selected {selectedColumns.length} columns in the same order.
                        </p>
                    </div>
                </div>

                <div className="bg-white dark:bg-[#121622] rounded-xl border border-slate-200/90 dark:border-white/10 overflow-x-auto shadow-2xs">
                    <table className="w-full text-left text-[11px]">
                        <thead>
                            <tr className="bg-slate-50/80 dark:bg-white/5 border-b border-slate-200/80 dark:border-white/10 text-[10px] font-black uppercase tracking-wider text-slate-500">
                                {selectedColumns.map((col) => (
                                    <th key={col.id} className="py-2 px-3 whitespace-nowrap">
                                        {col.label}
                                        {['debit', 'credit', 'closingBalance', 'runningBalance', 'openingBalance'].includes(col.id) ? ' (₹)' : ''}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {COLUMN_SAMPLE_ROWS.length === 0 ? (
                                <tr>
                                    <td colSpan={selectedColumns.length || 1} className="py-6 text-center text-slate-400 text-xs">
                                        Select columns above to see a preview of your report layout.
                                    </td>
                                </tr>
                            ) : (
                                COLUMN_SAMPLE_ROWS.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02]">
                                        {selectedColumns.map((col) => {
                                            const val = row[col.id] || '—';
                                            const isNumber = ['debit', 'credit', 'closingBalance', 'runningBalance', 'openingBalance'].includes(col.id);
                                            return (
                                                <td key={col.id} className={`py-2 px-3 whitespace-nowrap ${isNumber ? 'font-mono font-bold text-slate-800 dark:text-slate-200' : 'text-slate-600 dark:text-slate-400'}`}>
                                                    {val}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Step2ChooseColumns;
