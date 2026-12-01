import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard, UserCheck, Users, Dumbbell, Building2, ShieldCheck, 
    KeyRound, Layers, Wallet, Coins, TrendingUp, CheckCheck, Award, 
    BarChart3, Bell, Settings, FileText, Megaphone, CreditCard, Sparkles,
    Calendar, MapPin, DollarSign, Activity, HelpCircle, Percent, GitBranch
} from 'lucide-react';
import api from '@/common/utils/api';
import { notifyCompanySettingsUpdated } from '@/common';
import { useAlert } from '@/context/AlertContext';
import { clientAuthService } from '../../services/auth.service';
import branchService, {
    getStoredActiveBranchId,
    getStoredAvailableBranches,
    setStoredBranchSession
} from '../../services/branch.service';

export const DEFAULT_CLIENT_MENUS = [
    { id: 1, menuCode: 'DASHBOARD', menuName: 'Dashboard Overview', route: '/dashboard', icon: 'layout-dashboard', sortOrder: 1, children: [] },
    { id: 2, menuCode: 'PROFILE', menuName: 'Facility Profile', route: '/profile', icon: 'building', sortOrder: 2, children: [] },
    { 
        id: 3, 
        menuCode: 'USERS', 
        menuName: 'Users & Roles', 
        route: '#', 
        icon: 'users', 
        sortOrder: 3, 
        children: [
            { id: 31, parentId: 3, menuCode: 'USER_MASTER', menuName: 'User Master', route: '/users', icon: 'users', sortOrder: 1 },
            { id: 32, parentId: 3, menuCode: 'USER_GROUPS', menuName: 'Roles & User Groups', route: '/user-groups', icon: 'shield', sortOrder: 2 },
            { id: 33, parentId: 3, menuCode: 'GROUP_PERMISSIONS', menuName: 'Group Permissions', route: '/group-permissions', icon: 'key-round', sortOrder: 3 },
            { id: 34, parentId: 3, menuCode: 'USER_PERMISSIONS', menuName: 'User Permissions', route: '/user-permissions', icon: 'layers', sortOrder: 4 }
        ] 
    },
    { id: 4, menuCode: 'PLANS', menuName: 'Membership Plans', route: '/plans', icon: 'coins', sortOrder: 4, children: [] },
    { id: 5, menuCode: 'REVENUE', menuName: 'Revenue Analytics', route: '/revenue', icon: 'trending-up', sortOrder: 5, children: [] },
    { id: 6, menuCode: 'CASH_PAYMENTS', menuName: 'Enrollment Requests', route: '/cash-payments', icon: 'wallet', sortOrder: 6, children: [] },
    { id: 7, menuCode: 'ACTIVE_MEMBERS', menuName: 'Active Members', route: '/active-members', icon: 'user-check', sortOrder: 7, children: [] },
    { id: 8, menuCode: 'ANNOUNCEMENTS', menuName: 'Announcements', route: '/announcements', icon: 'bell', sortOrder: 8, children: [] },
    { id: 9, menuCode: 'PAYMENT_HISTORY', menuName: 'Transaction History', route: '/payment-history', icon: 'file-text', sortOrder: 9, children: [] }
];

export const SECTION_TITLES = {
    'overview': 'Dashboard Overview',
    'profile': 'Facility Profile & Settings',
    'users': 'Staff Management • User Master',
    'user-master': 'Staff Management • User Master',
    'user-groups': 'Roles & User Groups Master',
    'group-permissions': 'Group-Wise Permissions Matrix',
    'user-permissions': 'User-Level Permission Overrides',
    'branches': 'Company Branches • Branch Master',
    'branch-permissions': 'Branch-Wise User Permissions',
    'revenue': 'Revenue & Performance Analytics',
    'plans': 'Membership Plans & Packages',
    'create-plan': 'Create Membership Plan',
    'edit-plan': 'Update Membership Plan',
    'cash-payments': 'Enrollment & Cash Requests',
    'announcements': 'Member & Staff Announcements',
    'payment-history': 'Transaction & Invoice History',
    'payment-contact': 'Payment Contact Information',
    'active-members': 'Active Membership Roster',
    'expiring-soon': 'Expiring Memberships',
    'client-members': 'Gym Member Directory • Member Master',
    'member-master': 'Gym Member Directory • Member Master',
    'attendance': 'Attendance Records & Access Logs',
    'attendance-report': 'Attendance Analytics & Detailed Report',
    'attendance-settings': 'Attendance Rules & Live QR Settings',
    'financial-overview': 'Financial Overview',
    'finance': 'Financial Overview',
    'financial-management': 'Financial Overview',
    'collections': 'Collections Management & Analytics',
    'financial-collections': 'Collections Management & Analytics',
    'collection-management': 'Collections Management & Analytics',
    'invoices': 'Invoices & Receipts',
    'receipts': 'Invoices & Receipts',
    'financial-invoices': 'Invoices & Receipts',
    'invoice-management': 'Invoices & Receipts',
    'billing': 'Invoices & Receipts',
    'accounting': 'Accounting & Reports',
    'accounting-reports': 'Accounting & Reports',
    'chart-of-accounts': 'Chart of Accounts',
    'accounts': 'Chart of Accounts',
    'tax-master': 'Tax Master',
    'taxes': 'Tax Master',
    'my-plan': 'My Plan & SaaS Billing',
    'subscription': 'My Plan & SaaS Billing',
    'exercise-library': 'Exercise Library • Workout Management',
    'workouts': 'Workout Programs & Routines'
};

export const resolveSectionFromMenu = (menu) => {
    if (!menu) return 'overview';
    const route = (menu.route || '').toLowerCase().trim();
    const code = (menu.menuCode || menu.menu_code || '').toLowerCase().trim();
    const name = (menu.menuName || menu.menu_name || '').toLowerCase().trim();

    if (route.includes('my-plan') || route.includes('/subscription') || code.includes('my_plan') || code.includes('client_my_plan') || name.includes('my plan')) return 'my-plan';

    if (route.includes('collection') || code.includes('collection') || name.includes('collection')) return 'collections';
    if (route.includes('tax-master') || route.includes('/taxes') || code.includes('tax_master') || code.includes('tax-master') || name === 'tax master') return 'tax-master';
    if (route.includes('chart-of-accounts') || code.includes('chart-of-accounts') || code.includes('chart_of_accounts') || name === 'chart of accounts') return 'chart-of-accounts';
    if (route.includes('accounting') || code.includes('accounting') || name.includes('accounting')) return 'accounting';
    if (route.includes('financial-invoices') || route.includes('/invoices') || route.includes('/receipts') || code.includes('invoice') || code.includes('receipt') || name === 'invoices & receipts' || name === 'invoices' || name === 'receipts') return 'invoices';
    if (route.includes('financial-overview') || route.includes('financial-management') || route.includes('financial') || route === '/finance' || code.includes('financial') || code.includes('finance') || name === 'financial overview' || name === 'financial management' || name === 'financial') return 'financial-overview';
    if (route.includes('dashboard') || route.includes('overview') || code.includes('dash') || name.includes('dashboard')) return 'overview';
    if (route.includes('branch-permission') || code.includes('branch_permission') || code.includes('branch-permission') || name.includes('branch permission')) return 'branch-permissions';
    if (route === '/branches' || route.endsWith('/branches') || code.includes('branch_master') || code === 'branches' || name.includes('branch master') || name === 'company branches') return 'branches';
    if (route.includes('profile') || route.includes('company') || route.includes('gym-profile') || code.includes('profile') || name.includes('profile')) return 'profile';
    if (code.includes('users_roles') || code.includes('users-and-roles') || route.includes('users-and-roles') || name === 'users & roles' || name === 'staff & roles') return 'users';
    if (route.includes('user-permission') || code.includes('user-permission')) return 'user-permissions';
    if (route.includes('group-permission') || code.includes('group-permission')) return 'group-permissions';
    if (route.includes('user-group') || (route.includes('group') && !route.includes('users')) || (code.includes('group') && !code.includes('permission')) || name.includes('roles & groups') || name.includes('user groups')) return 'user-groups';
    if (route.includes('user') || route.includes('staff') || code.includes('user') || code.includes('staff') || name.includes('staff') || name.includes('user')) return 'users';
    if (route.includes('create-plan')) return 'create-plan';
    if (route.includes('edit-plan')) return 'edit-plan';
    if (route.includes('plan') || code.includes('plan') || name.includes('plan') || name.includes('membership')) return 'plans';
    if (route.includes('financial-overview') || route.includes('finance') || route.includes('financial-management') || code.includes('finance') || code.includes('financial') || name.includes('financial') || name.includes('finance')) return 'financial-overview';
    if (route.includes('attendance-settings') || code.includes('attendance-settings') || route.includes('attendance_settings')) return 'attendance-settings';
    if (route.includes('attendance-report') || code.includes('attendance-report') || route.includes('attendance_report')) return 'attendance-report';
    if (route.includes('attendance') || code.includes('attendance') || name.includes('attendance') || route.includes('checkin') || code.includes('checkin')) return 'attendance';
    if (route.includes('exercise-library') || code.includes('exercise-library') || code.includes('exercise_library') || name.includes('exercise library') || route.includes('exercises')) return 'exercise-library';
    if (route.includes('workout') || code.includes('workout') || name.includes('workout')) return 'workouts';
    if (route.includes('cash') || route.includes('enroll') || route.includes('request') || code.includes('cash') || code.includes('request') || name.includes('request')) return 'cash-payments';
    if (route.includes('member-master') || code.includes('members master') || code === 'member_master' || name.includes('member master')) return 'member-master';
    if (route.includes('active-member') || code.includes('active_member') || name.includes('active member')) return 'active-members';
    if (route.includes('member') || code.includes('member') || name.includes('member')) return 'member-master';
    if (route.includes('expir') || code.includes('expir') || name.includes('expiring')) return 'expiring-soon';
    if (route.includes('announc') || route.includes('notif') || code.includes('announc') || name.includes('announcement')) return 'announcements';
    if (route.includes('payment-history') || route.includes('invoice') || route.includes('transaction') || code.includes('trans') || code.includes('invoice') || name.includes('history')) return 'payment-history';
    if (route.includes('payment-contact') || code.includes('contact') || name.includes('contact')) return 'payment-contact';

    if (route) {
        const clean = route.replace(/^\/client\/?/, '').replace(/^\//, '');
        if (clean && SECTION_TITLES[clean]) return clean;
    }
    return code || name.replace(/\s+/g, '-');
};

export const resolveSectionFromPathname = (pathname, menus = []) => {
    if (!pathname) return 'overview';
    const clean = pathname.toLowerCase().replace(/\/+$/, '');

    const checkTree = (items) => {
        for (const item of items) {
            const rawRoute = (item.route || '').toLowerCase().replace(/\/+$/, '');
            if (rawRoute && rawRoute !== '#') {
                if (clean === rawRoute || clean.endsWith(rawRoute)) {
                    return resolveSectionFromMenu(item);
                }
            }
            if (item.children && item.children.length > 0) {
                const found = checkTree(item.children);
                if (found) return found;
            }
        }
        return null;
    };

    if (menus && menus.length > 0) {
        const found = checkTree(menus);
        if (found) return found;
    }

    if (clean.endsWith('/profile')) return 'profile';
    if (clean.endsWith('/branch-permissions')) return 'branch-permissions';
    if (clean.endsWith('/branches')) return 'branches';
    if (clean.endsWith('/user-permissions')) return 'user-permissions';
    if (clean.endsWith('/group-permissions')) return 'group-permissions';
    if (clean.endsWith('/user-groups') || clean.endsWith('/groups') || clean.endsWith('/roles')) return 'user-groups';
    if (clean.endsWith('/users') || clean.endsWith('/staff') || clean.endsWith('/user-master')) return 'users';
    if (clean.endsWith('/my-plan') || clean.endsWith('/subscription')) return 'my-plan';
    if (clean.endsWith('/plans')) return 'plans';
    if (clean.endsWith('/revenue') || clean.endsWith('/analytics') || clean.endsWith('/reports')) return 'revenue';
    if (clean.endsWith('/cash-payments') || clean.endsWith('/requests') || clean.endsWith('/enrollment-requests') || clean.endsWith('/enrollments')) return 'cash-payments';
    if (clean.endsWith('/client-members') || clean.endsWith('/member-master')) return 'member-master';
    if (clean.endsWith('/active-members') || clean.endsWith('/members')) return 'active-members';
    if (clean.endsWith('/expiring-soon') || clean.endsWith('/expiring')) return 'expiring-soon';
    if (clean.endsWith('/announcements')) return 'announcements';
    if (clean.endsWith('/payment-history') || clean.endsWith('/transactions')) return 'payment-history';
    if (clean.endsWith('/payment-contact')) return 'payment-contact';
    if (clean.endsWith('/financial-overview') || clean.endsWith('/finance') || clean.endsWith('/financial-management')) return 'financial-overview';
    if (clean.endsWith('/collections') || clean.endsWith('/financial-collections') || clean.endsWith('/collection-management')) return 'collections';
    if (clean.endsWith('/invoices') || clean.endsWith('/receipts') || clean.endsWith('/financial-invoices') || clean.endsWith('/billing')) return 'invoices';
    if (clean.endsWith('/accounting') || clean.endsWith('/accounting-reports') || clean.endsWith('/finance/accounting')) return 'accounting';
    if (clean.endsWith('/tax-master') || clean.endsWith('/taxes')) return 'tax-master';
    if (clean.endsWith('/chart-of-accounts') || clean.endsWith('/accounts')) return 'chart-of-accounts';
    if (clean.endsWith('/exercise-library') || clean.endsWith('/exercises')) return 'exercise-library';
    if (clean.endsWith('/workouts')) return 'workouts';

    return 'overview';
};

/**
 * Clean helper function so media URLs work seamlessly across both localhost and production
 */
export const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    // If already full http(s) URL
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        return imagePath;
    }
    const backendBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
    return `${backendBase.replace(/\/api\/v1\/?$/, '')}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
};

/**
 * Generate a crisp, professional SVG brand logo data URI for the facility
 */
export const generateCompanyLogoSvg = (companyName = 'Partner Facility', themeColor = '#f59e0b') => {
    const cleanName = (companyName || 'FITNESS').toUpperCase();
    const displayName = cleanName.length > 15 ? cleanName.substring(0, 15) + '..' : cleanName;
    const initials = cleanName.split(' ').map(w => w[0]).join('').substring(0, 2) || 'FC';

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 50" width="220" height="50">
        <defs>
            <linearGradient id="emblemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${themeColor}" />
                <stop offset="100%" stop-color="#ea580c" />
            </linearGradient>
            <linearGradient id="pillGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.12" />
                <stop offset="100%" stop-color="#ffffff" stop-opacity="0.02" />
            </linearGradient>
        </defs>
        <rect x="2" y="3" width="216" height="44" rx="10" fill="#0f172a" fill-opacity="0.65" stroke="url(#emblemGrad)" stroke-width="1.2" />
        <rect x="2" y="3" width="216" height="22" rx="10" fill="url(#pillGrad)" />
        <rect x="8" y="9" width="32" height="32" rx="8" fill="url(#emblemGrad)" />
        <text x="24" y="30" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="900" fill="#ffffff" text-anchor="middle" letter-spacing="1">${initials}</text>
        <text x="48" y="25" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="900" fill="#ffffff" letter-spacing="0.5">${displayName}</text>
        <text x="48" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="7.5" font-weight="800" fill="${themeColor}" letter-spacing="2">PARTNER CLUB</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

/**
 * Generate a square SVG emblem for collapsed sidebar mode
 */
export const generateCompanyLogoSquareSvg = (companyName = 'Partner Facility', themeColor = '#f59e0b') => {
    const cleanName = (companyName || 'PF').toUpperCase();
    const initials = cleanName.split(' ').map(w => w[0]).join('').substring(0, 2) || 'FC';

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" width="44" height="44">
        <defs>
            <linearGradient id="sqgrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${themeColor}" />
                <stop offset="100%" stop-color="#ea580c" />
            </linearGradient>
        </defs>
        <rect x="2" y="2" width="40" height="40" rx="10" fill="url(#sqgrad)" />
        <text x="22" y="27" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="900" fill="#ffffff" text-anchor="middle" letter-spacing="1">${initials}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const getStoredCompany = () => {
    try {
        const stored = localStorage.getItem('client_company') || localStorage.getItem('company');
        if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed && typeof parsed === 'object') return parsed;
        }
    } catch (_) {}
    return null;
};

export const getStoredUser = () => {
    try {
        const stored = localStorage.getItem('user');
        if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed && typeof parsed === 'object') return parsed;
        }
    } catch (_) {}
    return null;
};

export const ensureUsersSubmenus = (menus) => {
    if (!Array.isArray(menus)) return menus;
    return menus.map(menu => {
        const code = (menu.menuCode || menu.menu_code || '').toUpperCase();
        const name = (menu.menuName || menu.menu_name || '').toUpperCase();
        if (code === 'USERS' || code.includes('USER') || name.includes('USER') || name.includes('STAFF')) {
            if (!menu.children || menu.children.length === 0) {
                return {
                    ...menu,
                    menuName: menu.menuName || 'Users & Roles',
                    children: [
                        { id: 31, parentId: menu.id, menuCode: 'USER_MASTER', menuName: 'User Master', route: '/users', icon: 'users', sortOrder: 1 },
                        { id: 32, parentId: menu.id, menuCode: 'USER_GROUPS', menuName: 'Roles & User Groups', route: '/user-groups', icon: 'shield', sortOrder: 2 },
                        { id: 33, parentId: menu.id, menuCode: 'GROUP_PERMISSIONS', menuName: 'Group Permissions', route: '/group-permissions', icon: 'key-round', sortOrder: 3 },
                        { id: 34, parentId: menu.id, menuCode: 'USER_PERMISSIONS', menuName: 'User Permissions', route: '/user-permissions', icon: 'layers', sortOrder: 4 }
                    ]
                };
            }
        }
        if (menu.children && menu.children.length > 0) {
            return {
                ...menu,
                children: ensureUsersSubmenus(menu.children)
            };
        }
        return menu;
    });
};

export const ensureFinancialSubmenus = (menus) => {
    if (!Array.isArray(menus)) return menus;
    return menus.map(menu => {
        const code = (menu.menuCode || menu.menu_code || '').toUpperCase();
        const name = (menu.menuName || menu.menu_name || '').toUpperCase();
        const isFinancialParent = code === 'FINANCIAL MANAGEMENT' || name === 'FINANCIAL MANAGEMENT';
        if (isFinancialParent && Array.isArray(menu.children)) {
            const hasTax = menu.children.some(c => {
                const cc = (c.menuCode || c.menu_code || '').toUpperCase();
                const cr = (c.route || '').toLowerCase();
                return cc === 'TAX_MASTER' || cr.includes('tax-master');
            });
            if (!hasTax) {
                return {
                    ...menu,
                    children: [
                        ...menu.children,
                        { id: 57, parentId: menu.id, menuCode: 'TAX_MASTER', menuName: 'Tax Master', route: '/tax-master', icon: 'percent', sortOrder: 56 }
                    ]
                };
            }
        }
        return menu;
    });
};

export const getStoredMenus = () => {
    try {
        const stored = localStorage.getItem('client_menus') || localStorage.getItem('menus');
        if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) return ensureFinancialSubmenus(ensureUsersSubmenus(parsed));
        }
    } catch (_) {}
    return ensureFinancialSubmenus(ensureUsersSubmenus(DEFAULT_CLIENT_MENUS));
};

/**
 * Enhanced Client Portal Dashboard Business Logic Hook
 */
export function useClientDashboardLogic() {
    const navigate = useNavigate();
    const location = useLocation();
    const { showAlert } = useAlert();

    // Stored Profiles & Context
    const [companyData, setCompanyData] = useState(() => getStoredCompany());
    const [userData, setUserData] = useState(() => getStoredUser());
    const [groupData, setGroupData] = useState(() => {
        try {
            const stored = localStorage.getItem('group');
            return stored ? JSON.parse(stored) : null;
        } catch (_) { return null; }
    });

    // Derived User & Company Fields
    const companyName = companyData?.name || 'Partner Facility';
    const rawLogo = companyData?.companylogo 
        || companyData?.companyLogo 
        || companyData?.company_logo 
        || companyData?.logo 
        || companyData?.logoUrl 
        || companyData?.logo_url 
        || companyData?.media?.logoUrl 
        || companyData?.media?.logo 
        || null;
    const isMockLogo = rawLogo && (rawLogo.includes('example.com') || rawLogo.includes('example.org'));
    const companyLogo = rawLogo && !isMockLogo ? getImageUrl(rawLogo) : null;
    const rawBackground = companyData?.backgroundImage || companyData?.background_image || null;
    const isMockBg = rawBackground && (rawBackground.includes('example.com') || rawBackground.includes('example.org'));
    const companyBackground = rawBackground && !isMockBg ? getImageUrl(rawBackground) : null;
    const companyInitials = (companyName.split(' ').map(w => w[0]).join('').substring(0, 2) || 'PF').toUpperCase();
    const companyEmail = companyData?.email || '';
    const companyPhone = companyData?.mobile_no || '';
    const companyAddress = companyData?.address || '';
    const companyWebsite = companyData?.website || '';

    const userName = userData?.name || userData?.username || 'Club Manager';
    const userEmail = userData?.email || '';
    const userRole = groupData?.group_name || (userData?.isCompanyOwner ? 'Company Owner' : 'Club Manager');
    const userInitial = (userName.trim().charAt(0) || 'M').toUpperCase();
    const userAvatar = userData?.profile_picture || null;

    // Navigation and Menu State
    const [clientMenus, setClientMenus] = useState(() => getStoredMenus());
    const [menusLoading, setMenusLoading] = useState(false);
    const [expandedMenuIds, setExpandedMenuIds] = useState(() => {
        try {
            const stored = localStorage.getItem('client_expanded_menu_ids');
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0) return new Set(parsed);
            }
        } catch (_) {}
        return new Set([1, 2, 3, '1', '2', '3']);
    });
    const [activeSection, setActiveSection] = useState(() => resolveSectionFromPathname(window.location.pathname, getStoredMenus()));
    const [sidebarSearchQuery, setSidebarSearchQuery] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(() => {
        return localStorage.getItem('client_sidebar_collapsed') === 'true';
    });
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const profileMenuRef = useRef(null);

    // Operational Modal States
    const [editingPlanId, setEditingPlanId] = useState(null);
    const [showPlanModal, setShowPlanModal] = useState(false);
    const [planModalData, setPlanModalData] = useState(null);
    const [requiresPayment, setRequiresPayment] = useState(false);
    const [subscription, setSubscription] = useState(null);
    const [permissionTargetId, setPermissionTargetId] = useState(null);
    const [permissionTargetBranchId, setPermissionTargetBranchId] = useState(null);
    const [authContext, setAuthContext] = useState(null);

    // Multi-Branch Context State
    const [availableBranches, setAvailableBranches] = useState(() => getStoredAvailableBranches());
    const [activeBranchId, setActiveBranchId] = useState(() => getStoredActiveBranchId());
    const [activeBranch, setActiveBranch] = useState(null);
    const [canAccessAllBranches, setCanAccessAllBranches] = useState(() => {
        const storedUser = getStoredUser();
        return Boolean(storedUser?.isCompanyOwner || storedUser?.isSuperAdmin);
    });
    const [switchingBranch, setSwitchingBranch] = useState(false);
    const [branchVersion, setBranchVersion] = useState(0);

    // Dashboard Data & Analytics
    const [gymData, setGymData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [stats, setStats] = useState({
        activeMembers: 0,
        totalRevenue: 0,
        totalPlans: 0,
        pendingCashCount: 0,
        announcementCount: 0,
        expiringCount: 0
    });

    // Toggle Sidebar Collapse
    const toggleSidebarCollapse = () => {
        setIsCollapsed(prev => {
            const next = !prev;
            localStorage.setItem('client_sidebar_collapsed', String(next));
            return next;
        });
    };

    // Toggle Submenu Expand with LocalStorage Persistence
    const toggleMenuExpand = (id) => {
        setExpandedMenuIds(prev => {
            const next = new Set(prev);
            const sId = String(id);
            const nId = Number(id);
            const hasIt = next.has(id) || next.has(sId) || (!isNaN(nId) && next.has(nId));
            if (hasIt) {
                next.delete(id);
                next.delete(sId);
                if (!isNaN(nId)) next.delete(nId);
            } else {
                next.add(id);
                next.add(sId);
                if (!isNaN(nId)) next.add(nId);
            }
            try {
                localStorage.setItem('client_expanded_menu_ids', JSON.stringify([...next]));
            } catch (_) {}
            return next;
        });
    };

    // Automatically expand parent menu when activeSection matches a child
    useEffect(() => {
        if (!clientMenus || clientMenus.length === 0) return;
        clientMenus.forEach(item => {
            if (item.children && item.children.length > 0) {
                const hasActiveChild = item.children.some(c => {
                    const childSec = resolveSectionFromMenu(c);
                    const childRoute = (c.route || '').toLowerCase().replace(/^\//, '');
                    return childSec === activeSection || childRoute === activeSection;
                });
                if (hasActiveChild || resolveSectionFromMenu(item) === activeSection) {
                    setExpandedMenuIds(prev => {
                        const next = new Set(prev);
                        next.add(item.id);
                        next.add(String(item.id));
                        if (typeof item.id === 'number') next.add(Number(item.id));
                        try {
                            localStorage.setItem('client_expanded_menu_ids', JSON.stringify([...next]));
                        } catch (_) {}
                        return next;
                    });
                }
            }
        });
    }, [activeSection, clientMenus]);

    // Close profile dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
                setIsProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Synchronize activeSection with browser URL
    useEffect(() => {
        const matched = resolveSectionFromPathname(location.pathname, clientMenus);
        if (matched && matched !== activeSection) {
            setActiveSection(matched);
        }
    }, [location.pathname, clientMenus]);

    // Icon Resolver for Lucide icons
    const getMenuIconComponent = (menu) => {
        const iconStr = (menu.icon || '').toLowerCase().trim();
        const code = (menu.menuCode || menu.menu_code || '').toLowerCase().trim();
        const name = (menu.menuName || menu.menu_name || '').toLowerCase().trim();

        if (iconStr.includes('dash') || code.includes('dash') || name.includes('dashboard')) return LayoutDashboard;
        if (iconStr.includes('branch') || code.includes('branch') || name.includes('branch')) return GitBranch;
        if (iconStr.includes('user-check') || iconStr.includes('member') || code.includes('member')) return UserCheck;
        if (iconStr.includes('user') || iconStr.includes('staff') || code.includes('user') || name.includes('staff')) return Users;
        if (iconStr.includes('dumbbell') || iconStr.includes('fitness')) return Dumbbell;
        if (iconStr.includes('building') || iconStr.includes('facility') || iconStr.includes('company') || code.includes('profile')) return Building2;
        if (iconStr.includes('shield') || iconStr.includes('role')) return ShieldCheck;
        if (iconStr.includes('wallet') || iconStr.includes('request') || code.includes('cash')) return Wallet;
        if (iconStr.includes('coin') || iconStr.includes('plan') || code.includes('plan')) return Coins;
        if (iconStr.includes('trend') || iconStr.includes('revenue') || code.includes('revenue')) return TrendingUp;
        if (iconStr.includes('check') || iconStr.includes('attend')) return CheckCheck;
        if (iconStr.includes('bell') || iconStr.includes('announc') || code.includes('announc')) return Bell;
        if (iconStr.includes('file') || iconStr.includes('invoice') || iconStr.includes('history')) return FileText;
        if (iconStr.includes('bar') || iconStr.includes('chart')) return BarChart3;
        if (iconStr.includes('credit') || iconStr.includes('payment')) return CreditCard;
        if (iconStr.includes('percent') || iconStr.includes('tax') || code.includes('tax') || name.includes('tax')) return Percent;
        if (iconStr.includes('setting')) return Settings;
        return Layers;
    };

    // Recursive search filter for menus
    const filterMenusRecursively = (items, query) => {
        if (!query || !query.trim()) return items;
        const q = query.toLowerCase().trim();
        return items
            .map(item => {
                const nameMatches = (item.menuName || item.menu_name || '').toLowerCase().includes(q);
                const codeMatches = (item.menuCode || item.menu_code || '').toLowerCase().includes(q);
                const routeMatches = (item.route || '').toLowerCase().includes(q);
                const matchingChildren = item.children ? filterMenusRecursively(item.children, query) : [];

                if (nameMatches || codeMatches || routeMatches || matchingChildren.length > 0) {
                    return {
                        ...item,
                        children: matchingChildren
                    };
                }
                return null;
            })
            .filter(Boolean);
    };

    const filteredMenus = useMemo(() => {
        return filterMenusRecursively(clientMenus, sidebarSearchQuery);
    }, [clientMenus, sidebarSearchQuery]);

    // Active Menu Title calculation
    const activeMenuTitle = useMemo(() => {
        const findTitle = (items) => {
            for (const item of items) {
                if (resolveSectionFromMenu(item) === activeSection) {
                    return item.menuName || item.menu_name || SECTION_TITLES[activeSection];
                }
                if (item.children && item.children.length > 0) {
                    const child = findTitle(item.children);
                    if (child) return child;
                }
            }
            return null;
        };
        return findTitle(clientMenus) || SECTION_TITLES[activeSection] || 'Dashboard Overview';
    }, [clientMenus, activeSection]);

    // Navigate to section updating browser URL cleanly
    const navigateToSection = (section, explicitRoute = null) => {
        setActiveSection(section);
        let targetPath = explicitRoute;

        if (section === 'overview' || !targetPath || targetPath === '#' || targetPath === '/dashboard') {
            targetPath = '/dashboard';
        } else if (!targetPath.startsWith('/')) {
            targetPath = '/' + targetPath;
        }

        if (location.pathname.replace(/\/+$/, '') !== targetPath.replace(/\/+$/, '')) {
            navigate(targetPath);
        }
        setIsSidebarOpen(false);
    };

    // Load Session Details & API Data
    const fetchDashboardData = async () => {
        const token = localStorage.getItem('gymshood_token');
        if (!token) {
            navigate('/login');
            return;
        }

        try {
            setLoading(true);

            let resolvedCompany = companyData || getStoredCompany();
            let resolvedUser = userData || getStoredUser();

            // 1. Sync Profile & Menus Context from /api/v1/client-company/me
            try {
                const profileRes = await clientAuthService.getProfileMe();
                if (profileRes && (profileRes.success || profileRes.user || profileRes.company)) {
                    if (profileRes.user) {
                        resolvedUser = profileRes.user;
                        setUserData(profileRes.user);
                        localStorage.setItem('user', JSON.stringify(profileRes.user));
                        const userTheme = profileRes.user.themeColor || profileRes.user.theme_color;
                        if (userTheme) localStorage.setItem('gym_app_theme', userTheme);
                        const userMode = profileRes.user.themeMode || profileRes.user.theme_mode;
                        if (userMode) localStorage.setItem('gym_theme_mode', userMode);
                    }
                    if (profileRes.company) {
                        resolvedCompany = profileRes.company;
                        setCompanyData(profileRes.company);
                        localStorage.setItem('company', JSON.stringify(profileRes.company));
                        localStorage.setItem('client_company', JSON.stringify(profileRes.company));
                        notifyCompanySettingsUpdated(profileRes.company);
                    }
                    if (profileRes.group) {
                        setGroupData(profileRes.group);
                        localStorage.setItem('group', JSON.stringify(profileRes.group));
                    }
                    if (profileRes.rights) {
                        localStorage.setItem('user_rights', JSON.stringify(profileRes.rights));
                    }
                    if (Array.isArray(profileRes.menus) && profileRes.menus.length > 0) {
                        const normalizedMenus = ensureFinancialSubmenus(ensureUsersSubmenus(profileRes.menus));
                        setClientMenus(normalizedMenus);
                        localStorage.setItem('client_menus', JSON.stringify(normalizedMenus));
                    }
                    if (Array.isArray(profileRes.branches)) {
                        setAvailableBranches(profileRes.branches);
                    }
                    if (profileRes.activeBranchId !== undefined && profileRes.activeBranchId !== null) {
                        setActiveBranchId(String(profileRes.activeBranchId));
                    }
                    if (profileRes.activeBranch !== undefined) {
                        setActiveBranch(profileRes.activeBranch);
                    }
                    if (profileRes.canAccessAllBranches !== undefined) {
                        setCanAccessAllBranches(Boolean(profileRes.canAccessAllBranches));
                    }
                    if (profileRes.authContext) {
                        setAuthContext(profileRes.authContext);
                    }
                    if (profileRes.subscription) {
                        setSubscription(profileRes.subscription);
                    }
                    if (profileRes.requiresPayment || profileRes.subscription?.requiresPayment) {
                        setRequiresPayment(true);
                    } else {
                        setRequiresPayment(false);
                    }
                    setStoredBranchSession({
                        activeBranchId: profileRes.activeBranchId,
                        branches: profileRes.branches
                    });
                }
            } catch (meErr) {
                console.warn('Session refresh /me skipped or non-critical:', meErr.message);
            }

            const activeGymId = resolvedCompany?.id || resolvedUser?.companyId || resolvedUser?.company_id || localStorage.getItem('active_gym_id') || 2;
            if (activeGymId) {
                localStorage.setItem('active_gym_id', String(activeGymId));
            }

            const rawResolvedLogo = resolvedCompany?.companylogo 
                || resolvedCompany?.companyLogo 
                || resolvedCompany?.company_logo
                || resolvedCompany?.logo 
                || resolvedCompany?.logoUrl 
                || resolvedCompany?.logo_url
                || resolvedCompany?.media?.logoUrl;
            const logoUrl = rawResolvedLogo ? getImageUrl(rawResolvedLogo) : companyLogo;

            const companyGym = {
                id: activeGymId,
                _id: activeGymId,
                gymId: activeGymId,
                name: resolvedCompany?.name || 'Partner Facility',
                email: resolvedCompany?.email || resolvedUser?.email || '',
                address: resolvedCompany?.address || '',
                phone: resolvedCompany?.mobile_no || resolvedUser?.phone || '',
                companylogo: logoUrl,
                backgroundImage: resolvedCompany?.backgroundImage ? getImageUrl(resolvedCompany.backgroundImage) : companyBackground,
                isVerified: true,
                isClientCompany: true
            };
            setGymData(companyGym);

            // 2. Fetch Operational Context & Real Gym Overview Stats
            try {
                const [annRes, cashRes, overviewRes, plansRes] = await Promise.allSettled([
                    api.get('/gymdb/announcements/gym'),
                    api.get('/gymdb/gym/pending-requests'),
                    api.get(`/gymdb/dashboard/overview/${activeGymId}`),
                    api.get(`/gymdb/plans/gym/${activeGymId}`)
                ]);

                let annCount = 0;
                let cashCount = 0;
                if (annRes.status === 'fulfilled' && annRes.value?.success) {
                    annCount = annRes.value.announcements?.length || 0;
                }
                if (cashRes.status === 'fulfilled' && cashRes.value?.success) {
                    cashCount = cashRes.value.count || (Array.isArray(cashRes.value.data) ? cashRes.value.data.length : 0);
                }

                const overviewKpis =
                    overviewRes.status === 'fulfilled' && overviewRes.value?.success
                        ? overviewRes.value.overview?.kpis || {}
                        : {};

                let totalPlans = 0;
                if (plansRes.status === 'fulfilled' && plansRes.value?.success && Array.isArray(plansRes.value.plans)) {
                    totalPlans = plansRes.value.plans.length;
                }

                setStats({
                    activeMembers: Number(overviewKpis.activeMembers || 0),
                    totalRevenue: Number(overviewKpis.monthlyRevenue || 0),
                    totalPlans,
                    pendingCashCount: cashCount,
                    announcementCount: annCount,
                    expiringCount: Number(overviewKpis.expiringSoon || 0)
                });
            } catch (statErr) {
                console.warn('Error fetching stats:', statErr);
            }
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            if (err.response && err.response.requiresPayment) {
                setRequiresPayment(true);
            } else {
                setError(err.message || 'Unable to load dashboard.');
            }
        } finally {
            setLoading(false);
            setMenusLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    useEffect(() => {
        const handleSubRequired = (event) => {
            if (event?.detail) {
                setSubscription((prev) => ({
                    ...(prev || {}),
                    effectiveStatus: event.detail.subscriptionStatus || prev?.effectiveStatus || 'expired',
                    requiresPayment: true,
                    isLocked: true,
                    plan: event.detail.currentPlan || prev?.plan || null
                }));
            }
            setRequiresPayment(true);
        };
        const handleQuotaExceeded = (event) => {
            const detail = event?.detail || {};
            showAlert({
                type: 'warning',
                title: 'Plan Quota Reached',
                message: detail.message || 'You have reached the limit on your current plan. Upgrade in My Plan & Billing to continue.'
            });
        };
        window.addEventListener('subscription:required', handleSubRequired);
        window.addEventListener('plan:quota-exceeded', handleQuotaExceeded);
        return () => {
            window.removeEventListener('subscription:required', handleSubRequired);
            window.removeEventListener('plan:quota-exceeded', handleQuotaExceeded);
        };
    }, [showAlert]);

    const handleOpenPlanModal = (planId = null) => {
        setPlanModalData({ planId });
        setShowPlanModal(true);
    };

    const handleClosePlanModal = () => {
        setShowPlanModal(false);
        setPlanModalData(null);
    };

    const isSectionPresentInMenus = (items = [], targetSection) => {
        for (const item of items) {
            if (resolveSectionFromMenu(item) === targetSection) return true;
            if (Array.isArray(item.children) && item.children.length > 0) {
                if (isSectionPresentInMenus(item.children, targetSection)) return true;
            }
        }
        return false;
    };

    const handleSwitchBranch = async (nextBranchId) => {
        if (!nextBranchId || switchingBranch) return;
        const normalizedTarget = String(nextBranchId);
        if (normalizedTarget === String(activeBranchId)) return;

        setSwitchingBranch(true);
        try {
            const res = await branchService.switchActiveBranch(normalizedTarget);
            const resolvedId = res.activeBranchId ?? normalizedTarget;

            if (Array.isArray(res.branches)) {
                setAvailableBranches(res.branches);
            }
            setActiveBranchId(String(resolvedId));
            setActiveBranch(res.activeBranch || null);
            if (res.canAccessAllBranches !== undefined) {
                setCanAccessAllBranches(Boolean(res.canAccessAllBranches));
            }
            setStoredBranchSession({
                activeBranchId: resolvedId,
                branches: res.branches
            });

            if (Array.isArray(res.rights)) {
                localStorage.setItem('user_rights', JSON.stringify(res.rights));
                localStorage.setItem('rights', JSON.stringify(res.rights));
            }
            if (Array.isArray(res.menus)) {
                const normalizedMenus = ensureFinancialSubmenus(ensureUsersSubmenus(res.menus));
                setClientMenus(normalizedMenus);
                localStorage.setItem('client_menus', JSON.stringify(normalizedMenus));
                localStorage.setItem('menus', JSON.stringify(normalizedMenus));

                if (
                    activeSection &&
                    !['overview', 'profile'].includes(activeSection) &&
                    !isSectionPresentInMenus(normalizedMenus, activeSection)
                ) {
                    navigateToSection('overview', '/dashboard');
                }
            }

            setBranchVersion((v) => v + 1);
            showAlert({
                type: 'success',
                title: 'Branch Switched',
                message: res.message || 'Workspace switched successfully.'
            });
        } catch (err) {
            console.error('Switch branch error:', err);
            showAlert({
                type: 'error',
                title: 'Switch Failed',
                message: err?.message || 'Could not switch branch.'
            });
        } finally {
            setSwitchingBranch(false);
        }
    };

    const refreshBranches = async () => {
        try {
            const res = await branchService.getBranches();
            if (Array.isArray(res?.branches)) {
                setAvailableBranches(res.branches);
                if (res.canAccessAllBranches !== undefined) {
                    setCanAccessAllBranches(Boolean(res.canAccessAllBranches));
                }
                const nextActive = res.activeBranchId ?? activeBranchId;
                if (nextActive) {
                    setActiveBranchId(String(nextActive));
                }
                const matched = res.branches.find((b) => String(b.id) === String(nextActive)) || null;
                setActiveBranch(matched);
                setStoredBranchSession({
                    activeBranchId: nextActive || undefined,
                    branches: res.branches
                });
            }
        } catch (err) {
            console.warn('Refresh branches failed:', err?.message);
        }
    };

    const handleSignOut = () => {
        clientAuthService.logout();
    };

    return {
        companyData,
        companyName,
        companyLogo,
        companyBackground,
        companyInitials,
        companyEmail,
        companyPhone,
        companyAddress,
        companyWebsite,
        userData,
        userName,
        userEmail,
        userRole,
        userInitial,
        userAvatar,
        clientMenus,
        filteredMenus,
        menusLoading,
        expandedMenuIds,
        activeSection,
        setActiveSection,
        activeMenuTitle,
        sidebarSearchQuery,
        setSidebarSearchQuery,
        isSidebarOpen,
        setIsSidebarOpen,
        isCollapsed,
        setIsCollapsed,
        toggleSidebarCollapse,
        toggleMenuExpand,
        getMenuIconComponent,
        navigateToSection,
        fetchDashboardData,
        isProfileMenuOpen,
        setIsProfileMenuOpen,
        profileMenuRef,
        editingPlanId,
        setEditingPlanId,
        showPlanModal,
        setShowPlanModal,
        planModalData,
        setPlanModalData,
        requiresPayment,
        setRequiresPayment,
        subscription,
        setSubscription,
        authContext,
        availableBranches,
        activeBranchId,
        activeBranch,
        canAccessAllBranches,
        switchingBranch,
        branchVersion,
        handleSwitchBranch,
        refreshBranches,
        gymData,
        stats,
        loading,
        error,
        handleOpenPlanModal,
        handleClosePlanModal,
        handleSignOut,
        ownerName: userName,
        initials: userInitial,
        titles: SECTION_TITLES,
        permissionTargetId,
        setPermissionTargetId,
        permissionTargetBranchId,
        setPermissionTargetBranchId,
        getImageUrl
    };
}

export default useClientDashboardLogic;
