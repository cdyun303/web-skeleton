import coreData from './auth_code/core.json';
import profileData from './auth_code/profile.json';
import safeguardData from './auth_code/safeguard.json';
import systemData from './auth_code/system.json';

type CodeType = {
  code: string;
  name: string;
};
type ModuleType = Record<string, CodeMapType | string>;

type CodeMapType = Record<string, CodeType | string>;

type CodeSelectType = {
  children?: CodeType[];
  name: string;
};
interface TreeNode {
  [key: string]: any;
  children?: TreeNode[];
  code?: string;
  disabled?: boolean;
  name: string;
}

/**
 * 获取所有代码数据
 * @returns 包含系统数据的对象
 * 自行根据项目完善数据,参考system.json，只支持2层结构
 */
function getAllCode(): Record<string, ModuleType> {
  return {
    system: systemData,
    profile: profileData,
    safeguard: safeguardData,
    core: coreData,
  };
}
/**
 * 将树形数据进行转换处理成antdv树形组件的结构
 * @param treeData - 树节点数组，需要被转换的原始树形数据
 * @returns 转换后的树节点数组，每个节点都经过了特定的处理
 */
function toTreeData(treeData: TreeNode[]): TreeNode[] {
  return treeData.map((item) => {
    const children = item.children || [];
    return {
      ...item,
      children: children.length > 0 ? toTreeData(children) : [],
      disabled: children.length > 0,
      code: item.code ?? item.name,
    };
  });
}

export function useCode() {
  /**
   * 构造数据结构
   * 按模块分组并提取每个模块的标题和子代码值
   * @returns 返回格式化的代码选择数据数组，每个元素包含模块名称和子项列表
   */
  function constructCode() {
    const data = getAllCode();
    const result: CodeSelectType[] = [];

    Object.keys(data).forEach((key) => {
      const moduleGroup = data[key];
      if (moduleGroup && typeof moduleGroup === 'object') {
        // 遍历每个模块（如 user, role 等）
        Object.keys(moduleGroup).forEach((moduleKey) => {
          const module = moduleGroup[moduleKey];
          // 确保模块是一个对象且包含 title 属性
          if (module && typeof module === 'object' && 'title' in module) {
            result.push({
              name: (module as { title: string }).title,
              children: getCodeValues(module),
            });
          }
        });
      }
    });

    return result;
  }
  /**
   * 获取选择器所需的权限码数据结构
   * @returns 权限码选择器数据
   * 只支持2层结构
   */
  function getSelectCode() {
    const data = constructCode();
    return toTreeData(data);
  }

  /**
   * 将权限码对象转换为数组格式
   * @param codes 权限码对象
   * @returns 权限码数组
   */
  function getCodeValues(codes: CodeMapType): CodeType[] {
    const result: CodeType[] = [];
    Object.keys(codes).forEach((key) => {
      if (codes[key] && typeof codes[key] === 'object') {
        result.push(codes[key]);
      }
    });
    return result;
  }
  /**
   * 根据点分格式的路径字符串查找对应的代码类型
   * @param code - 点分格式的路径字符串，例如 "module.operation"
   * @returns 返回string
   */
  function $code(code: string): string {
    // 将点分格式的路径分割为路径片段
    const parts = code.split('.');

    // 至少需要模块和操作两部分
    if (parts.length < 2) {
      return '';
    }

    // 使用 for...of 循环遍历路径片段，获取嵌套属性值
    let current: any = getAllCode();
    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = current[part];
      } else {
        return '';
      }
    }

    // 确保返回的是 CodeType 对象（包含 code 和 name 属性）
    if (
      current &&
      typeof current === 'object' &&
      'code' in current &&
      'name' in current
    ) {
      return current.code;
    }

    return '';
  }
  return { getSelectCode, $code };
}
