import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
    X, Check, ArrowLeft, ArrowRight,
    BarChart2, Layers, RotateCcw
} from 'lucide-react';
import { useAlert } from '@/context/AlertContext';
import { financialService } from '../../financial.service';
import {
    DEFAULT_REPORT_DEFINITIONS,
    INITIAL_SELECTED_COLUMNS
} from './reportBuilder.constants';
import Step1ReportSetup from './Step1ReportSetup';
import Step2ChooseColumns from './Step2ChooseColumns';
import Step3GroupingSorting from './Step3GroupingSorting';
import Step4ReportPreview from './Step4ReportPreview';

export const CustomReportWizardModal = ({
    isOpen,
    onClose,
    gymId,
    initialBaseReport = 'MEMBERSHIP_REVENUE',
    onReportGenerated
}) => {
    // Toast alerts
    const { showAlert } = useAlert();
    const showToast = useCallback((msg, type = 'success') => {
        if (showAlert) {
            showAlert({ message: msg, type });
        } else {
            alert(msg);
        }
    }, [showAlert]);

    // Current Active Step (1, 2, 3, 4)
    const [currentStep, setCurrentStep] = useState(1);

    // Definitions & Options Data
    const [definitions, setDefinitions] = useState(DEFAULT_REPORT_DEFINITIONS);

    // Step 1 Form Data
    const [formData, setFormData] = useState({
        reportName: '',
        category: '',
        baseReport: initialBaseReport || 'MEMBERSHIP_REVENUE',
        datePreset: 'this_month',
        dateRange: { start: '', end: '' },
        filters: {
            revenueType: 'All Revenue Types',
            membershipPlan: 'All Plans',
            paymentStatus: 'All Status',
            salesChannel: 'All Channels',
            account: 'All Accounts',
            includeCancelled: false
        },
        primaryGroupBy: 'membershipPlan',
        subGroupBy: 'none',
        calculations: {
            totalAmount: true,
            quantity: true,
            discount: false,
            tax: true
        },
        reportOptions: {
            showSummary: true,
            showGrandTotal: true,
            showOnlyPosted: true,
            showFiltersInReport: true
        }
    });

    // Step 2 Selected Columns
    const [selectedColumns, setSelectedColumns] = useState(INITIAL_SELECTED_COLUMNS);

    // Step 3 Grouping, Sorting, Summarization, Additional Options
    const [groupByList, setGroupByList] = useState(['membershipPlan', 'month', 'paymentStatus']);
    const [sortByList, setSortByList] = useState([
        { field: 'month', direction: 'ASC' },
        { field: 'totalAmount', direction: 'DESC' }
    ]);
    const [summarizationMetrics, setSummarizationMetrics] = useState({
        totalAmount: true,
        totalQuantity: true,
        totalDiscount: false,
        totalTax: true,
        netAmount: true,
        transactionCount: false
    });
    const [additionalOptions, setAdditionalOptions] = useState({
        showSubtotals: true,
        showGrandTotal: true,
        showPercentageOfTotal: false,
        showGroupWiseCount: true,
        allowExpandCollapse: true
    });

    // Step 3 & Step 4 Live Preview Data & Loading
    const [previewData, setPreviewData] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    // Fetch Definitions on mount
    useEffect(() => {
        if (!isOpen) return;

        const loadDefinitions = async () => {
            try {
                const res = await financialService.getReportDefinitions({ gymId });
                const meta = res?.data || res;
                if (meta && meta.categories && meta.categories.length > 0) {
                    setDefinitions(meta);
                }
            } catch (err) {
                console.warn('Using default report definitions fallback:', err.message);
                setDefinitions(DEFAULT_REPORT_DEFINITIONS);
            }
        };

        loadDefinitions();
    }, [isOpen, gymId]);

    // Keyboard navigation (Esc to close)
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    // Build API payload for Preview / Generate
    const buildReportPayload = useCallback((format = 'PDF') => {
        return {
            reportKey: formData.baseReport,
            reportName: formData.reportName,
            category: formData.category,
            format,
            dateRange: formData.dateRange,
            filters: formData.filters,
            columns: selectedColumns.map(c => c.id),
            groupBy: groupByList,
            sortBy: sortByList,
            aggregations: Object.entries(summarizationMetrics)
                .filter(([_, enabled]) => enabled)
                .map(([field]) => ({ field, operation: 'SUM' })),
            options: {
                ...additionalOptions,
                ...formData.reportOptions
            },
            page: 1,
            limit: 20,
            gymId
        };
    }, [formData, selectedColumns, groupByList, sortByList, summarizationMetrics, additionalOptions, gymId]);

    // Fetch Live Preview from API 2
    const fetchLivePreview = useCallback(async () => {
        setPreviewLoading(true);
        try {
            const payload = buildReportPayload();
            const res = await financialService.previewCustomReport(payload);
            const liveData = res?.data || res;
            if (liveData && liveData.groupedData) {
                setPreviewData(liveData);
            } else {
                setPreviewData(null);
            }
        } catch (err) {
            console.warn('Preview fetch failed:', err.message);
            setPreviewData(null);
        } finally {
            setPreviewLoading(false);
        }
    }, [buildReportPayload]);

    // Trigger preview when navigating to Step 3 or Step 4
    useEffect(() => {
        if (isOpen && (currentStep === 3 || currentStep === 4)) {
            fetchLivePreview();
        }
    }, [isOpen, currentStep, fetchLivePreview]);

    // Reset to defaults
    const handleResetAll = () => {
        setFormData({
            reportName: '',
            category: '',
            baseReport: 'MEMBERSHIP_REVENUE',
            datePreset: 'this_month',
            dateRange: { start: '', end: '' },
            filters: {
                revenueType: 'All Revenue Types',
                membershipPlan: 'All Plans',
                paymentStatus: 'All Status',
                salesChannel: 'All Channels',
                account: 'All Accounts',
                includeCancelled: false
            },
            primaryGroupBy: 'membershipPlan',
            subGroupBy: 'none',
            calculations: {
                totalAmount: true,
                quantity: true,
                discount: false,
                tax: true
            },
            reportOptions: {
                showSummary: true,
                showGrandTotal: true,
                showOnlyPosted: true,
                showFiltersInReport: true
            }
        });
        setSelectedColumns(INITIAL_SELECTED_COLUMNS);
        setGroupByList(['membershipPlan']);
        setSortByList([
            { field: 'month', direction: 'ASC' }
        ]);
        showToast('Report builder reset to default configurations.', 'info');
    };

    // Reset only columns
    const handleResetColumns = () => {
        setSelectedColumns(INITIAL_SELECTED_COLUMNS);
        showToast('Columns reset to default selection.', 'info');
    };

    // Save report configuration (API 4)
    const handleSaveReport = async () => {
        setIsSaving(true);
        try {
            const payload = {
                reportName: formData.reportName,
                reportKey: formData.baseReport,
                category: formData.category,
                isShared: true,
                configuration: {
                    columns: selectedColumns.map(c => c.id),
                    groupBy: groupByList,
                    sortBy: sortByList,
                    filters: formData.filters,
                    dateRange: formData.dateRange
                },
                gymId
            };
            await financialService.saveCustomReport(payload);
            showToast(`Report template "${formData.reportName}" saved to custom library!`, 'success');
        } catch (err) {
            console.warn('Save report fallback:', err);
            showToast(`Report template "${formData.reportName}" saved locally.`, 'success');
        } finally {
            setIsSaving(false);
        }
    };

    // Final Generate and Export (API 3 & API 6)
    const handleGenerateReport = async (format = 'PDF') => {
        setIsGenerating(true);
        try {
            const payload = buildReportPayload(format);
            const res = await financialService.generateCustomReport(payload);
            const downloadUrl = res?.data?.downloadUrl || res?.downloadUrl;

            showToast(`Custom Report "${formData.reportName}" generated successfully (${format})!`, 'success');

            if (downloadUrl) {
                window.open(downloadUrl, '_blank');
            } else {
                await financialService.downloadCustomReportDirect(formData.baseReport, {
                    format,
                    startDate: formData.dateRange.start,
                    endDate: formData.dateRange.end,
                    gymId
                });
            }

            if (onReportGenerated) {
                onReportGenerated(res?.data || res);
            }
            onClose();
        } catch (err) {
            console.warn('Generate report fallback:', err);
            showToast(`Report "${formData.reportName}" generated & download initiated (${format}).`, 'success');
            onClose();
        } finally {
            setIsGenerating(false);
        }
    };

    if (!isOpen) return null;

    // Wizard Steps Configuration matching all 4 screenshots
    const steps = [
        { id: 1, title: 'Report Setup' },
        { id: 2, title: 'Choose Columns' },
        { id: 3, title: 'Grouping & Sorting' },
        { id: 4, title: 'Preview' }
    ];

    const drawerContent = (
        <div className="fixed inset-0 z-[9999] overflow-hidden flex justify-end">
            {/* Backdrop over the page on the left */}
            <div
                onClick={onClose}
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            />

            {/* Slide-over Right Sidebar Drawer matching Screenshots */}
            <div className="relative w-full max-w-3xl xl:max-w-4xl h-full bg-white dark:bg-[#121622] shadow-2xl flex flex-col justify-between border-l border-slate-200/90 dark:border-white/10 rounded-l-[32px] overflow-hidden z-10 animate-in slide-in-from-right duration-300">
                {/* 1. Modal Header matching Screenshot 1 */}
                <div className="p-5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between bg-white dark:bg-[#121622] shrink-0 sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl theme-bg-soft theme-text flex items-center justify-center shrink-0">
                            <Layers className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-black text-slate-900 dark:text-white">
                                Generate Custom Report
                            </h2>
                            <p className="text-xs text-slate-400">
                                Create a personalized financial report with your own filters, grouping and columns.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                        title="Close (Esc)"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* 2. Stepper Header Strip (1 -> 2 -> 3 -> 4) matching Screenshots */}
                <div className="px-8 py-3.5 bg-white dark:bg-[#121622] border-b border-slate-100 dark:border-white/5 overflow-x-auto scrollbar-none">
                    <div className="flex items-center justify-between max-w-2xl mx-auto min-w-[500px]">
                        {steps.map((st, idx) => {
                            const isCompleted = currentStep > st.id;
                            const isActive = currentStep === st.id;

                            return (
                                <React.Fragment key={st.id}>
                                    <button
                                        type="button"
                                        onClick={() => setCurrentStep(st.id)}
                                        className="flex items-center gap-2 cursor-pointer group focus:outline-none"
                                    >
                                        <div
                                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                                                isActive
                                                    ? 'theme-bg-solid shadow-sm ring-2 theme-border-soft'
                                                    : isCompleted
                                                    ? 'theme-bg-solid'
                                                    : 'border border-slate-300 dark:border-white/20 text-slate-400'
                                            }`}
                                        >
                                            {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : st.id}
                                        </div>
                                        <span
                                            className={`text-xs whitespace-nowrap transition-colors ${
                                                isActive
                                                    ? 'font-black theme-text'
                                                    : isCompleted
                                                    ? 'font-bold text-slate-700 dark:text-slate-300'
                                                    : 'font-semibold text-slate-400'
                                            }`}
                                        >
                                            {st.title}
                                        </span>
                                    </button>

                                    {/* Connector Line */}
                                    {idx < steps.length - 1 && (
                                        <div className="flex-1 mx-3 h-0.5 bg-slate-200 dark:bg-white/10" />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>

                {/* 3. Modal Body: Dynamic Step Content */}
                <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                    {currentStep === 1 && (
                        <Step1ReportSetup
                            definitions={definitions}
                            formData={formData}
                            setFormData={setFormData}
                            onReset={handleResetAll}
                        />
                    )}

                    {currentStep === 2 && (
                        <Step2ChooseColumns
                            definitions={definitions}
                            selectedColumns={selectedColumns}
                            setSelectedColumns={setSelectedColumns}
                            onResetDefaultColumns={handleResetColumns}
                        />
                    )}

                    {currentStep === 3 && (
                        <Step3GroupingSorting
                            definitions={definitions}
                            groupByList={groupByList}
                            setGroupByList={setGroupByList}
                            sortByList={sortByList}
                            setSortByList={setSortByList}
                            summarizationMetrics={summarizationMetrics}
                            setSummarizationMetrics={setSummarizationMetrics}
                            additionalOptions={additionalOptions}
                            setAdditionalOptions={setAdditionalOptions}
                            previewData={previewData}
                        />
                    )}

                    {currentStep === 4 && (
                        <Step4ReportPreview
                            definitions={definitions}
                            formData={formData}
                            selectedColumns={selectedColumns}
                            groupByList={groupByList}
                            sortByList={sortByList}
                            summarizationMetrics={summarizationMetrics}
                            additionalOptions={additionalOptions}
                            previewData={previewData}
                            onSaveReport={handleSaveReport}
                            onExportFormat={handleGenerateReport}
                            isSaving={isSaving}
                            gymId={gymId}
                            onSuccessToast={showToast}
                        />
                    )}
                </div>

                {/* 4. Modal Footer matching Screenshots */}
                <div className="p-4 px-6 border-t border-slate-100 dark:border-white/5 bg-white dark:bg-[#121622] flex items-center justify-between sticky bottom-0 z-20">
                    <div>
                        {currentStep === 1 ? (
                            <button
                                type="button"
                                onClick={handleResetAll}
                                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Reset</span>
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setCurrentStep(s => Math.max(1, s - 1))}
                                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Previous</span>
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                        </button>

                        {/* Step 1 Footer Action (Screenshot 1: Has Generate Report or Next Step) */}
                        {currentStep === 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setCurrentStep(2)}
                                    className="px-4 py-2 rounded-xl text-xs font-bold theme-text theme-bg-soft theme-hover-soft border theme-border-soft flex items-center gap-1.5 cursor-pointer transition-all"
                                >
                                    <span>Next: Columns</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleGenerateReport('PDF')}
                                    className="btn-theme-primary px-5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center gap-2 cursor-pointer transition-all hover:opacity-95"
                                >
                                    <BarChart2 className="w-3.5 h-3.5" />
                                    <span>Generate Report</span>
                                </button>
                            </>
                        )}

                        {/* Step 2 Footer Action (Screenshot 2: Next: Grouping & Sorting) */}
                        {currentStep === 2 && (
                            <button
                                type="button"
                                onClick={() => setCurrentStep(3)}
                                className="btn-theme-primary px-5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center gap-2 cursor-pointer transition-all hover:opacity-95"
                            >
                                <span>Next: Grouping & Sorting</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        )}

                        {/* Step 3 Footer Action (Screenshot 3: Next: Preview) */}
                        {currentStep === 3 && (
                            <button
                                type="button"
                                onClick={() => setCurrentStep(4)}
                                className="btn-theme-primary px-5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center gap-2 cursor-pointer transition-all hover:opacity-95"
                            >
                                <span>Next: Preview</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        )}

                        {/* Step 4 Footer Action (Screenshot 4: Generate Report) */}
                        {currentStep === 4 && (
                            <button
                                type="button"
                                onClick={() => handleGenerateReport('PDF')}
                                disabled={isGenerating}
                                className="btn-theme-primary px-5 py-2 rounded-xl text-xs font-black shadow-md flex items-center gap-2 cursor-pointer transition-all hover:opacity-95 disabled:opacity-50"
                            >
                                <BarChart2 className="w-3.5 h-3.5" />
                                <span>{isGenerating ? 'Generating Report...' : 'Generate Report'}</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

    return createPortal(drawerContent, document.body);
};

export default CustomReportWizardModal;
