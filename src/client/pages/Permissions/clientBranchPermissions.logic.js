import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAlert } from '@/context/AlertContext';
import clientRbacService, { getStoredCompanyId } from '../../services/clientRbac.service';
import branchService, { getStoredActiveBranchId } from '../../services/branch.service';

const EMPTY_RIGHTS = {
    view: false,
    add: false,
    edit: false,
    delete: false,
    excel: false
};

const buildMenuTree = (flatRights = []) => {
    const allowed = flatRights.filter((item) => item.companyAllowed !== false);
    const nodeMap = new Map();
    const roots = [];

    allowed.forEach((item) => {
        nodeMap.set(Number(item.pageId), {
            ...item,
            id: Number(item.pageId),
            children: []
        });
    });

    allowed.forEach((item) => {
        const node = nodeMap.get(Number(item.pageId));
        const pId = item.parentId ? Number(item.parentId) : null;
        if (pId && nodeMap.has(pId)) {
            nodeMap.get(pId).children.push(node);
        } else {
            roots.push(node);
        }
    });

    return roots;
};

export const useClientBranchPermissionsLogic = ({ initialUserId = null, initialBranchId = null } = {}) => {
    const { showAlert } = useAlert();
    const companyId = getStoredCompanyId();

    const [users, setUsers] = useState([]);
    const [groups, setGroups] = useState([]);
    const [branches, setBranches] = useState([]);
    const [userBranchMeta, setUserBranchMeta] = useState([]);

    const [selectedUserId, setSelectedUserId] = useState(initialUserId ? String(initialUserId) : '');
    const [selectedBranchId, setSelectedBranchId] = useState(initialBranchId ? String(initialBranchId) : '');
    const [copySourceBranchId, setCopySourceBranchId] = useState('');

    const [selectedUserInfo, setSelectedUserInfo] = useState(null);
    const [grantAccess, setGrantAccess] = useState(true);
    const [isDefaultBranch, setIsDefaultBranch] = useState(false);
    const [branchGroupId, setBranchGroupId] = useState('');
    const [initialAssignmentSnapshot, setInitialAssignmentSnapshot] = useState('');

    const [menuTree, setMenuTree] = useState([]);
    const [expandedNodeIds, setExpandedNodeIds] = useState(new Set());
    const [permissions, setPermissions] = useState({});
    const [initialPermissions, setInitialPermissions] = useState({});
    const [sourceByPageId, setSourceByPageId] = useState({});

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            try {
                const [usersRes, groupsRes, branchesRes] = await Promise.all([
                    clientRbacService.getUsers(companyId),
                    clientRbacService.getGroups(companyId),
                    branchService.getBranches({ companyId })
                ]);

                const usersList = Array.isArray(usersRes) ? usersRes : (usersRes?.users || usersRes?.data || []);
                const groupsList = Array.isArray(groupsRes) ? groupsRes : (groupsRes?.groups || groupsRes?.data || []);
                const branchesList = Array.isArray(branchesRes?.branches)
                    ? branchesRes.branches
                    : (Array.isArray(branchesRes) ? branchesRes : []);

                setUsers(usersList);
                setGroups(groupsList);
                setBranches(branchesList);

                const preferredStaff = usersList.find((u) => !u.isCompanyOwner && !u.is_company_owner) || usersList[0];
                const resolvedUser = initialUserId ? String(initialUserId) : (preferredStaff ? String(preferredStaff.id) : '');
                if (resolvedUser) setSelectedUserId(resolvedUser);

                const storedBranch = getStoredActiveBranchId();
                const storedNumericBranch = storedBranch && storedBranch !== 'ALL' && !Number.isNaN(Number(storedBranch))
                    ? String(storedBranch)
                    : '';
                const defaultBranch = branchesList[0] ? String(branchesList[0].id) : '';
                const resolvedBranch = initialBranchId
                    ? String(initialBranchId)
                    : (storedNumericBranch && branchesList.some((b) => String(b.id) === storedNumericBranch) ? storedNumericBranch : defaultBranch);
                if (resolvedBranch) setSelectedBranchId(resolvedBranch);
            } catch (err) {
                console.error('Failed to load branch permissions metadata:', err);
                showAlert({
                    type: 'error',
                    title: 'Load Failed',
                    message: err?.message || 'Could not load users or branches.'
                });
            } finally {
                setLoading(false);
            }
        };

        init();
    }, [companyId, initialUserId, initialBranchId, showAlert]);

    const loadBranchMatrix = useCallback(async (uid, bid) => {
        if (!uid || !bid) return;
        setLoading(true);
        try {
            const [matrixRes, userBranchesRes] = await Promise.all([
                branchService.getUserBranchRights(uid, bid),
                branchService.getUserBranches(uid).catch(() => null)
            ]);

            if (Array.isArray(userBranchesRes?.branches)) {
                setUserBranchMeta(userBranchesRes.branches);
            }

            setSelectedUserInfo(matrixRes?.user || null);
            const assignment = matrixRes?.assignment || {};
            const nextGrant = Boolean(assignment.assigned);
            const nextDefault = Boolean(assignment.isDefault);
            const nextGroupId = assignment.branchGroupId ? String(assignment.branchGroupId) : '';

            setGrantAccess(nextGrant);
            setIsDefaultBranch(nextDefault);
            setBranchGroupId(nextGroupId);
            setInitialAssignmentSnapshot(JSON.stringify({ grantAccess: nextGrant, isDefault: nextDefault, branchGroupId: nextGroupId }));

            const rawRights = Array.isArray(matrixRes?.rights) ? matrixRes.rights : [];
            const tree = buildMenuTree(rawRights);
            setMenuTree(tree);

            const expanded = new Set();
            tree.forEach((node) => {
                if (node.children?.length > 0) expanded.add(String(node.id));
            });
            setExpandedNodeIds(expanded);

            const permMap = {};
            const srcMap = {};
            rawRights.forEach((item) => {
                if (item.companyAllowed === false) return;
                const sId = String(item.pageId);
                const eff = item.effectiveRights || {};
                permMap[sId] = {
                    view: Boolean(eff.viewRight),
                    add: Boolean(eff.addRight),
                    edit: Boolean(eff.editRight),
                    delete: Boolean(eff.deleteRight),
                    excel: Boolean(eff.excelRight)
                };
                srcMap[sId] = item.source || 'NONE';
            });

            setPermissions(permMap);
            setInitialPermissions(JSON.parse(JSON.stringify(permMap)));
            setSourceByPageId(srcMap);
            setCopySourceBranchId('');
        } catch (err) {
            console.error('Failed to load branch permissions matrix:', err);
            showAlert({
                type: 'error',
                title: 'Matrix Load Failed',
                message: err?.message || 'Could not load branch permissions.'
            });
        } finally {
            setLoading(false);
        }
    }, [showAlert]);

    useEffect(() => {
        if (selectedUserId && selectedBranchId) {
            loadBranchMatrix(selectedUserId, selectedBranchId);
        }
    }, [selectedUserId, selectedBranchId, loadBranchMatrix]);

    const toggleExpand = (nodeId) => {
        const sId = String(nodeId);
        setExpandedNodeIds((prev) => {
            const next = new Set(prev);
            if (next.has(sId)) next.delete(sId);
            else next.add(sId);
            return next;
        });
    };

    const handleRightChange = (pageId, rightType, value) => {
        const sId = String(pageId);
        setPermissions((prev) => {
            const next = { ...prev };
            const current = next[sId] ? { ...next[sId] } : { ...EMPTY_RIGHTS };

            if (rightType === 'all') {
                const targetState = Boolean(value);
                current.view = targetState;
                current.add = targetState;
                current.edit = targetState;
                current.delete = targetState;
                current.excel = targetState;
            } else {
                const boolVal = Boolean(value);
                current[rightType] = boolVal;
                if (boolVal && rightType !== 'view') {
                    current.view = true;
                }
                if (!boolVal && rightType === 'view') {
                    current.add = false;
                    current.edit = false;
                    current.delete = false;
                    current.excel = false;
                }
            }
            next[sId] = current;

            const findNode = (items) => {
                for (const item of items) {
                    if (String(item.id) === sId) return item;
                    if (item.children?.length > 0) {
                        const found = findNode(item.children);
                        if (found) return found;
                    }
                }
                return null;
            };

            const cascadeChildren = (childrenList, targetState) => {
                childrenList.forEach((child) => {
                    const cId = String(child.id);
                    const cRights = next[cId] ? { ...next[cId] } : { ...EMPTY_RIGHTS };
                    if (rightType === 'all') {
                        cRights.view = targetState;
                        cRights.add = targetState;
                        cRights.edit = targetState;
                        cRights.delete = targetState;
                        cRights.excel = targetState;
                    } else {
                        cRights[rightType] = targetState;
                        if (targetState && rightType !== 'view') cRights.view = true;
                        if (!targetState && rightType === 'view') {
                            cRights.add = false;
                            cRights.edit = false;
                            cRights.delete = false;
                            cRights.excel = false;
                        }
                    }
                    next[cId] = cRights;
                    if (child.children?.length > 0) {
                        cascadeChildren(child.children, targetState);
                    }
                });
            };

            const node = findNode(menuTree);
            if (node?.children?.length > 0) {
                const cascadeState = rightType === 'all' ? Boolean(value) : current[rightType];
                cascadeChildren(node.children, cascadeState);
            }

            return next;
        });
    };

    const isColumnAllSelected = (rightType) => {
        const pageIds = Object.keys(permissions);
        if (pageIds.length === 0) return false;
        if (rightType === 'all') {
            return pageIds.every((id) => {
                const p = permissions[id];
                return p && p.view && p.add && p.edit && p.delete && p.excel;
            });
        }
        return pageIds.every((id) => Boolean(permissions[id]?.[rightType]));
    };

    const handleColumnToggle = (rightType) => {
        const targetState = !isColumnAllSelected(rightType);
        setPermissions((prev) => {
            const next = {};
            Object.keys(prev).forEach((pageId) => {
                const p = { ...prev[pageId] };
                if (rightType === 'all') {
                    p.view = targetState;
                    p.add = targetState;
                    p.edit = targetState;
                    p.delete = targetState;
                    p.excel = targetState;
                } else {
                    p[rightType] = targetState;
                    if (targetState && rightType !== 'view') p.view = true;
                    if (!targetState && rightType === 'view') {
                        p.add = false;
                        p.edit = false;
                        p.delete = false;
                        p.excel = false;
                    }
                }
                next[pageId] = p;
            });
            return next;
        });
    };

    const hasUnsavedChanges = useMemo(() => {
        const currentAssign = JSON.stringify({ grantAccess, isDefault: isDefaultBranch, branchGroupId });
        return currentAssign !== initialAssignmentSnapshot
            || JSON.stringify(permissions) !== JSON.stringify(initialPermissions);
    }, [grantAccess, isDefaultBranch, branchGroupId, initialAssignmentSnapshot, permissions, initialPermissions]);

    const handleSaveChanges = async () => {
        if (!selectedUserId || !selectedBranchId) return;
        setSaving(true);
        try {
            const rightsArray = grantAccess
                ? Object.keys(permissions).map((pageId) => ({
                    pageId: Number(pageId),
                    viewRight: Boolean(permissions[pageId]?.view),
                    addRight: Boolean(permissions[pageId]?.add),
                    editRight: Boolean(permissions[pageId]?.edit),
                    deleteRight: Boolean(permissions[pageId]?.delete),
                    excelRight: Boolean(permissions[pageId]?.excel)
                }))
                : undefined;

            await branchService.saveUserBranchRights(selectedUserId, selectedBranchId, {
                grantAccess: Boolean(grantAccess),
                isDefault: Boolean(isDefaultBranch),
                branchGroupId: branchGroupId ? Number(branchGroupId) : null,
                ...(rightsArray ? { rights: rightsArray } : {})
            });

            showAlert({
                type: 'success',
                title: 'Branch Rights Saved',
                message: grantAccess
                    ? 'Branch access, role override, and custom menu permissions saved.'
                    : 'Branch access revoked for this user.'
            });
            await loadBranchMatrix(selectedUserId, selectedBranchId);
        } catch (err) {
            showAlert({
                type: 'error',
                title: 'Save Failed',
                message: err?.message || 'Could not save branch permissions.'
            });
        } finally {
            setSaving(false);
        }
    };

    const handleResetBranchRights = async () => {
        if (!selectedUserId || !selectedBranchId) return;
        setSaving(true);
        try {
            await branchService.resetUserBranchRights(selectedUserId, selectedBranchId);
            showAlert({
                type: 'success',
                title: 'Overrides Reset',
                message: 'Custom branch overrides cleared. Restored inherited role permissions.'
            });
            await loadBranchMatrix(selectedUserId, selectedBranchId);
        } catch (err) {
            showAlert({
                type: 'error',
                title: 'Reset Failed',
                message: err?.message || 'Could not reset branch overrides.'
            });
        } finally {
            setSaving(false);
        }
    };

    const handleCopyFromBranch = async () => {
        if (!selectedUserId || !selectedBranchId || !copySourceBranchId) return;
        setSaving(true);
        try {
            await branchService.copyUserBranchRights(selectedUserId, selectedBranchId, copySourceBranchId);
            showAlert({
                type: 'success',
                title: 'Permissions Copied',
                message: 'Copied role and custom permissions from source branch.'
            });
            await loadBranchMatrix(selectedUserId, selectedBranchId);
        } catch (err) {
            showAlert({
                type: 'error',
                title: 'Copy Failed',
                message: err?.message || 'Could not copy permissions from selected branch.'
            });
        } finally {
            setSaving(false);
        }
    };

    const flatDisplayRows = useMemo(() => {
        const rows = [];
        let sNoCounter = 1;

        const traverse = (items, level = 0) => {
            items.forEach((item) => {
                const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                const isExpanded = expandedNodeIds.has(String(item.id));
                rows.push({
                    sNo: sNoCounter++,
                    id: item.id,
                    pageId: item.pageId,
                    name: item.menuName || item.menuLabel || 'Unnamed Page',
                    code: item.menuCode || '',
                    level,
                    hasChildren,
                    isExpanded,
                    source: sourceByPageId[String(item.pageId)] || 'NONE'
                });
                if (hasChildren && isExpanded) {
                    traverse(item.children, level + 1);
                }
            });
        };

        traverse(menuTree);
        return rows;
    }, [menuTree, expandedNodeIds, sourceByPageId]);

    const branchOptions = useMemo(() => {
        const metaMap = new Map();
        userBranchMeta.forEach((b) => metaMap.set(Number(b.branchId), b));
        return branches.map((b) => {
            const meta = metaMap.get(Number(b.id));
            const suffix = meta?.isDefault ? ' • Default' : (meta?.assigned ? ' • Assigned' : '');
            return {
                value: String(b.id),
                label: `${b.branchName || b.name}${b.isMainBranch ? ' (HQ)' : ''}${suffix}`
            };
        });
    }, [branches, userBranchMeta]);

    const copyBranchOptions = useMemo(() => {
        return branches
            .filter((b) => String(b.id) !== String(selectedBranchId))
            .map((b) => ({
                value: String(b.id),
                label: `${b.branchName || b.name} (${b.branchCode || b.id})`
            }));
    }, [branches, selectedBranchId]);

    return {
        users,
        groups,
        branches,
        branchOptions,
        copyBranchOptions,
        selectedUserId,
        setSelectedUserId,
        selectedBranchId,
        setSelectedBranchId,
        copySourceBranchId,
        setCopySourceBranchId,
        selectedUserInfo,
        grantAccess,
        setGrantAccess,
        isDefaultBranch,
        setIsDefaultBranch,
        branchGroupId,
        setBranchGroupId,
        permissions,
        flatDisplayRows,
        loading,
        saving,
        hasUnsavedChanges,
        toggleExpand,
        handleRightChange,
        isColumnAllSelected,
        handleColumnToggle,
        handleSaveChanges,
        handleResetBranchRights,
        handleCopyFromBranch
    };
};

export default useClientBranchPermissionsLogic;
