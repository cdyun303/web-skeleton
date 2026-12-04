import divisionData from './division-data.json';

export interface DivisionType {
  children?: DivisionType[];
  code: string;
  name: string;
}

export function useDivision() {
  // 获取省市区三级
  function getProvCityArea(): DivisionType[] {
    return divisionData;
  }

  // 获取省市二级
  function getProvCity(): DivisionType[] {
    return divisionData.map((prov) => {
      const newProv: DivisionType = {
        code: prov.code,
        name: prov.name,
        children: [],
      };

      if (prov.children) {
        newProv.children = prov.children.map((city) => ({
          code: city.code,
          name: city.name,
        }));
      }
      return newProv;
    });
  }

  // 获取省一级
  function getProv(): DivisionType[] {
    return divisionData.map((prov) => ({
      code: prov.code,
      name: prov.name,
    }));
  }

  /**
   * 根据 code 查找对应的区域信息
   * @param code 区域编码
   * @param data 数据源，默认为全量数据
   * @returns 查找到的区域信息，未找到时返回 null
   */
  function findDivisionByCode(
    code: string,
    data: DivisionType[] = divisionData,
  ): DivisionType | null {
    for (const item of data) {
      if (item.code === code) {
        return item;
      }
      if (item.children) {
        const result = findDivisionByCode(code, item.children);
        if (result) {
          return result;
        }
      }
    }
    return null;
  }

  return { getProvCityArea, getProvCity, getProv, findDivisionByCode };
}
