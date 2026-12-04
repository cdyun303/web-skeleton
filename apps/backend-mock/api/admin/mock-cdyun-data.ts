import menuData from './menu.json';

export interface UserInfo {
  id: number;
  password: string;
  real_name: string;
  roles: string[];
  status: number;
  username: string;
  home_path?: string;
  dept?: number[];
  summary?: string;
  phone?: string;
  email?: string;
}

export interface RoleInfo {
  id: number;
  pid: number;
  name: string;
  title: string;
  status: number;
  remark: string;
  permissions: string[];
  create_at: string;
  children?: RoleInfo[];
}

export interface DeptInfo {
  id: number;
  pid: number;
  name: string;
  status: number;
  create_at: string;
  children?: DeptInfo[];
}
function toDeptTree(data: DeptInfo[], result: DeptInfo[]): DeptInfo[] {
  // 克隆节点，避免污染原始的 MOCK_ROLES 数据
  const nodeMap = new Map<number, DeptInfo>();
  data.forEach((item) => {
    nodeMap.set(item.id, { ...item, children: [] });
  });

  // 借助 Map 支持 O(1) 查找，任意深度的节点都能正确挂载到父节点
  nodeMap.forEach((node) => {
    const parent = nodeMap.get(node.pid);
    if (parent && parent !== node) {
      (parent.children ??= []).push(node);
    } else {
      // 找不到父节点（pid 为 0 或父节点不存在）时视为根节点
      result.push(node);
    }
  });
  return result;
}
function toRoleTree(data: RoleInfo[], result: RoleInfo[]): RoleInfo[] {
  // 克隆节点，避免污染原始的 MOCK_ROLES 数据
  const nodeMap = new Map<number, RoleInfo>();
  data.forEach((item) => {
    nodeMap.set(item.id, { ...item, children: [] });
  });

  // 借助 Map 支持 O(1) 查找，任意深度的节点都能正确挂载到父节点
  nodeMap.forEach((node) => {
    const parent = nodeMap.get(node.pid);
    if (parent && parent !== node) {
      (parent.children ??= []).push(node);
    } else {
      // 找不到父节点（pid 为 0 或父节点不存在）时视为根节点
      result.push(node);
    }
  });
  return result;
}
// 角色数据
export const MOCK_ROLES: RoleInfo[] = [
  {
    id: 1,
    pid: 0,
    name: 'super',
    title: '超级管理员',
    status: 1,
    remark: '超级管理员',
    permissions: ['*'],
    create_at: '2021-01-01 01:10:00',
  },
  {
    id: 2,
    pid: 1,
    name: 'admin',
    title: '管理员',
    status: 1,
    remark: '管理员',
    permissions: [],
    create_at: '2022-01-06 05:20:00',
  },
  {
    id: 3,
    pid: 1,
    name: 'user',
    title: '普通用户',
    status: 1,
    remark: '普通用户',
    permissions: [],
    create_at: '2022-05-11 04:30:00',
  },
  {
    id: 4,
    pid: 3,
    name: 'test',
    title: '测试用户',
    status: 0,
    remark: 'Test用户',
    permissions: [],
    create_at: '2022-07-11 04:10:00',
  },
  {
    id: 5,
    pid: 3,
    name: 'demo',
    title: 'Demo用户',
    status: 0,
    remark: 'Demo用户',
    permissions: [],
    create_at: '2022-06-16 02:50:00',
  },
];
// 角色数据树形结构
export const MOCK_ROLES_TREE: RoleInfo[] = toRoleTree(MOCK_ROLES, []);

// 部门数据
export const MOCK_DEPT: DeptInfo[] = [
  {
    id: 1,
    pid: 0,
    name: 'XXX公司',
    status: 1,
    create_at: '2021-01-01 01:10:00',
  },
  {
    id: 2,
    pid: 1,
    name: '行政部',
    status: 1,
    create_at: '2022-01-06 05:20:00',
  },
  {
    id: 3,
    pid: 1,
    name: '财务部',
    status: 1,
    create_at: '2022-05-11 04:30:00',
  },
  {
    id: 4,
    pid: 1,
    name: '运营部',
    status: 1,
    create_at: '2022-07-11 04:10:00',
  },
  {
    id: 5,
    pid: 1,
    name: '后勤部',
    status: 1,
    create_at: '2022-06-16 02:50:00',
  },
];
// 部门数据树形结构
export const MOCK_DEPT_TREE: DeptInfo[] = toDeptTree(MOCK_DEPT, []);
// 用户数据
export const MOCK_USERS: UserInfo[] = [
  {
    id: 1,
    password: '123456',
    real_name: 'Vben',
    status: 1,
    roles: ['1', '2'],
    username: 'vben',
    dept: [1],
    summary: 'Vben 是一个基于 Vue 3.0 的开箱即用的中后台管理系统',
  },
  {
    id: 2,
    password: '123456',
    real_name: 'Admin',
    status: 1,
    roles: ['1'],
    username: 'admin',
    home_path: '/workspace',
    dept: [2, 3],
    summary: 'admin 是一个基于 Vue 3.0 的开箱即用的中后台管理系统',
    phone: '13800138000',
    email: '<EMAIL>',
  },
  {
    id: 3,
    password: '123456',
    real_name: 'Demo',
    status: 2,
    roles: ['3'],
    username: 'demo',
    home_path: '/analytics',
    dept: [2],
    summary: 'demo 是一个基于 Vue 3.0 的开箱即用的中后台管理系统',
  },
  {
    id: 4,
    password: '123456',
    real_name: 'Test',
    status: 3,
    roles: ['3'],
    username: 'test',
    home_path: '/analytics',
    dept: [1],
    summary: 'test 是一个基于 Vue 3.0 的开箱即用的中后台管理系统',
  },
];

// 根据用户角色预处理菜单数据
function traverse(menuList: any[], result: any[], roles: string[]) {
  menuList.forEach((item) => {
    const isAuth = item.meta.authority
      ? item.meta.authority.some((role: string) => roles.includes(role))
      : true;
    if (isAuth && (item.type === 'catalog' || item.type === 'menu')) {
      const newItem: any = {
        name: item.name,
        path: item.path,
        meta: item.meta,
      };
      if (item.redirect) {
        newItem.redirect = item.redirect;
      }
      if (item.component) {
        newItem.component = item.component;
      }
      if (item.children && item.children.length > 0) {
        newItem.children = [];
        traverse(item.children, newItem.children, roles);
      }
      result.push(newItem);
    }
  });
  return result;
}
// 创建模拟用户菜单数据
const createDemosMenus = (user: string) => {
  const roles = MOCK_USERS.find((item) => item.username === user)?.roles || [];
  const roleName = getRoleNameByIds(roles);
  return traverse(menuData, [], roleName);
};

// MOCK_MENUS 用于模拟菜单数据
export const MOCK_MENUS = [
  {
    menus: [...createDemosMenus('vben')],
    username: 'vben',
  },
  {
    menus: [...createDemosMenus('admin')],
    username: 'admin',
  },
  {
    menus: [...createDemosMenus('demo')],
    username: 'demo',
  },
];

function getAuthCodes(menuList: any[], result: string[]) {
  menuList.forEach((item) => {
    if (item.authCode) {
      const code = item.authCode.toLowerCase();
      const parts = code.split(':');
      parts.unshift('admin');
      const lastEle = parts.at(-1);
      if (['create', 'delete', 'edit', 'perm', 'safe'].includes(lastEle)) {
        parts.push('post');
      } else {
        parts.push('get');
      }
      result.push(parts.join(':'));
    }

    if (item.children && item.children.length > 0) {
      getAuthCodes(item.children, result);
    }
  });
  return result;
}
// 权限数据
export const MOCK_CODES = [
  // super
  {
    codes: ['AC_100100', 'AC_100110', 'AC_100120', 'AC_100010'],
    username: 'vben',
  },
  {
    // admin
    codes: getAuthCodes(menuData, []),
    username: 'admin',
  },
  {
    // user
    codes: ['AC_1000001', 'AC_1000002'],
    username: 'demo',
  },
];

export const MOCK_MENU_LIST = menuData;

export function getMenuIds(menus: any[]) {
  const ids: number[] = [];
  menus.forEach((item) => {
    ids.push(item.id);
    if (item.children && item.children.length > 0) {
      ids.push(...getMenuIds(item.children));
    }
  });
  return ids;
}

export function getRoleNameByIds(ids: string[]) {
  if (!Array.isArray(ids)) {
    return [];
  }

  // 预先构建 Map 优化查找性能
  const roleMap = new Map(
    MOCK_ROLES.map((item) => [String(item.id), item.name]),
  );

  // 使用 map 和 filter 提高可读性，同时避免重复查找
  return ids.map((id) => roleMap.get(id)).filter((name) => name !== undefined);
}
