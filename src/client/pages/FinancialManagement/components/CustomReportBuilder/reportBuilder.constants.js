/**
 * Constants & Fallback Data for Custom Financial Report Builder
 * Strictly conforms to Backend REST API Contract:
 * - GET /api/v1/finance/reports/definitions
 * - POST /api/v1/finance/reports/preview
 * - POST /api/v1/finance/reports/generate
 */

export const DEFAULT_REPORT_DEFINITIONS = {
    categories: [
        "Financial Statements",
        "Income & Revenue",
        "Expenses",
        "Collections & Receivables",
        "Payables & Liabilities",
        "Assets & Inventory",
        "Tax & Compliance",
        "Audit & Transaction",
        "Custom Analysis"
    ],
    baseReports: [
        { id: "MEMBERSHIP_REVENUE", name: "Membership Revenue Report", category: "Income & Revenue" },
        { id: "INCOME_REPORT", name: "Income Report", category: "Income & Revenue" },
        { id: "PROFIT_AND_LOSS", name: "Profit & Loss Statement", category: "Financial Statements" },
        { id: "BALANCE_SHEET", name: "Balance Sheet", category: "Financial Statements" },
        { id: "TRIAL_BALANCE", name: "Trial Balance", category: "Financial Statements" },
        { id: "DAILY_COLLECTION", name: "Daily Collection Report", category: "Collections & Receivables" },
        { id: "EXPENSE_REGISTER", name: "Expense Register", category: "Expenses" },
        { id: "OUTSTANDING_RECEIVABLES", name: "Outstanding Receivables", category: "Collections & Receivables" },
        { id: "CASH_FLOW_STATEMENT", name: "Cash Flow Statement", category: "Financial Statements" },
        { id: "TAX_SUMMARY", name: "GST / Tax Summary", category: "Tax & Compliance" },
        { id: "GENERAL_LEDGER", name: "General Ledger Report", category: "Audit & Transaction" },
        { id: "ACCOUNT_LEDGER", name: "Account Ledger Summary", category: "Audit & Transaction" }
    ],
    datePresets: [
        { id: "today", label: "Today" },
        { id: "this_week", label: "This Week" },
        { id: "this_month", label: "This Month (Default)" },
        { id: "last_month", label: "Last Month" },
        { id: "this_quarter", label: "This Quarter" },
        { id: "financial_year", label: "Financial Year" },
        { id: "custom", label: "Custom Date Range" }
    ],
    filterOptions: {
        revenueTypes: [
            { id: "all", label: "All Revenue Types" },
            { id: "membership", label: "Membership Revenue" },
            { id: "personal_training", label: "Personal Training" },
            { id: "merchandise", label: "Merchandise & Products" },
            { id: "locker", label: "Locker Rentals" }
        ],
        membershipPlans: [
            { id: "all", label: "All Plans" },
            { id: "silver", label: "Silver Plan" },
            { id: "gold", label: "Gold Plan" },
            { id: "platinum", label: "Platinum Plan" }
        ],
        paymentStatuses: [
            { id: "all", label: "All Status" },
            { id: "paid", label: "Paid" },
            { id: "pending", label: "Pending" },
            { id: "partially_paid", label: "Partially Paid" },
            { id: "failed", label: "Failed" }
        ],
        salesChannels: [
            { id: "all", label: "All Channels" },
            { id: "online", label: "ONLINE (Web/App)" },
            { id: "cash", label: "CASH (Front Desk)" },
            { id: "pos", label: "POS / Card Machine" },
            { id: "upi", label: "Direct UPI" },
            { id: "bank_transfer", label: "Bank Transfer" }
        ],
        accounts: [
            { id: "all", label: "All Accounts" }
        ],
        includeCancelledToggle: { label: "Include Cancelled/Refunded", defaultValue: false }
    },
    columnGroups: {
        transactionDetails: {
            title: "Transaction Details",
            columns: [
                { id: "date", label: "Date", defaultChecked: true, iconType: "calendar" },
                { id: "referenceNo", label: "Reference No.", defaultChecked: true, iconType: "hash" },
                { id: "particulars", label: "Particulars / Narration", defaultChecked: true, iconType: "fileText" },
                { id: "entryType", label: "Entry Type", defaultChecked: false, iconType: "tag" },
                { id: "source", label: "Source", defaultChecked: false, iconType: "share2" }
            ]
        },
        accountDetails: {
            title: "Account Details",
            columns: [
                { id: "accountCode", label: "Account Code", defaultChecked: false, iconType: "hash" },
                { id: "accountName", label: "Account Name", defaultChecked: true, iconType: "layers" },
                { id: "accountGroup", label: "Account Group", defaultChecked: false, iconType: "folder" },
                { id: "accountType", label: "Account Type", defaultChecked: false, iconType: "bookmark" }
            ]
        },
        financialAmounts: {
            title: "Financial Amounts",
            columns: [
                { id: "debit", label: "Debit Amount", defaultChecked: true, iconType: "arrowDown", color: "emerald" },
                { id: "credit", label: "Credit Amount", defaultChecked: true, iconType: "arrowUp", color: "rose" },
                { id: "runningBalance", label: "Running Balance", defaultChecked: false, iconType: "trendingUp" },
                { id: "openingBalance", label: "Opening Balance", defaultChecked: false, iconType: "wallet" },
                { id: "closingBalance", label: "Closing Balance", defaultChecked: true, iconType: "barChart", color: "purple" }
            ]
        },
        other: {
            title: "Other",
            columns: [
                { id: "memberName", label: "Member Name", defaultChecked: false, iconType: "user" },
                { id: "membershipPlan", label: "Membership Plan", defaultChecked: false, iconType: "award" }
            ]
        }
    },
    groupingOptions: [
        { id: "membershipPlan", label: "Membership Plan" },
        { id: "month", label: "Month" },
        { id: "paymentStatus", label: "Payment Status" },
        { id: "salesChannel", label: "Sales Channel" },
        { id: "account", label: "Account" },
        { id: "revenueType", label: "Revenue Type" }
    ],
    sortingOptions: {
        fields: [
            { id: "month", label: "Month" },
            { id: "totalAmount", label: "Total Amount" },
            { id: "date", label: "Date" },
            { id: "referenceNo", label: "Reference No." },
            { id: "accountName", label: "Account Name" },
            { id: "quantity", label: "Quantity" },
            { id: "netAmount", label: "Net Amount" }
        ],
        directions: [
            { id: "ASC", label: "Ascending" },
            { id: "DESC", label: "Descending" }
        ]
    },
    summarizationMetrics: [
        { id: "totalAmount", label: "Total Amount", defaultChecked: true },
        { id: "totalQuantity", label: "Total Quantity", defaultChecked: true },
        { id: "totalDiscount", label: "Total Discount", defaultChecked: false },
        { id: "totalTax", label: "Total Tax", defaultChecked: true },
        { id: "netAmount", label: "Net Amount (After Discount & Tax)", defaultChecked: true },
        { id: "transactionCount", label: "Count of Transactions", defaultChecked: false }
    ],
    additionalOptions: [
        { id: "showSubtotals", label: "Show Subtotals for Each Group", defaultValue: true },
        { id: "showGrandTotal", label: "Show Grand Total", defaultValue: true },
        { id: "showPercentageOfTotal", label: "Show Percentage of Total", defaultValue: false },
        { id: "showGroupWiseCount", label: "Show Group-wise Count", defaultValue: true },
        { id: "allowExpandCollapse", label: "Allow Expand/Collapse Groups", defaultValue: true }
    ]
};

// Default Column Order matching Screenshot 2
export const INITIAL_SELECTED_COLUMNS = [
    { id: "date", label: "Date", group: "transactionDetails" },
    { id: "referenceNo", label: "Reference No.", group: "transactionDetails" },
    { id: "accountName", label: "Account Name", group: "accountDetails" },
    { id: "particulars", label: "Particulars / Narration", group: "transactionDetails" },
    { id: "debit", label: "Debit Amount", group: "financialAmounts" },
    { id: "credit", label: "Credit Amount", group: "financialAmounts" },
    { id: "closingBalance", label: "Closing Balance", group: "financialAmounts" }
];

// Sample rows for Step 2 Column Preview table (UI skeleton only — no real data)
export const COLUMN_SAMPLE_ROWS = [];

// Currency formatting helper
export const formatCurrency = (val) => {
    const num = Number(val) || 0;
    return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
