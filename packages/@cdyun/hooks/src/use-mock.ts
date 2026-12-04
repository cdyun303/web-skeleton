import { ref, watch } from 'vue';

export interface PageFetchParams {
  page: number;
  pageSize: number;
}
export interface MockDataType {
  id: number | string;
  [key: string]: any;
}

export function useMock() {
  // 数据
  const listData = ref<MockDataType[]>([]);
  // 模拟异步加载数据状态
  const listDataReady = ref(false);

  // 数据分页
  async function getTableDataByPage(params: PageFetchParams) {
    return new Promise<{ items: any; total: number }>((resolve) => {
      const { page, pageSize } = params;
      const items = listData.value.slice(
        (page - 1) * pageSize,
        page * pageSize,
      );
      setTimeout(() => {
        resolve({
          total: listData.value.length,
          items,
        });
      }, 500);
    });
  }

  // 确保 异步模拟数据 已加载
  async function waitDataMock() {
    if (!listDataReady.value) {
      await new Promise<void>((resolve) => {
        const unwatch = watch(listDataReady, (ready) => {
          if (ready) {
            resolve();
            unwatch(); // 停止监听
          }
        });
      });
    }
  }

  // 删除指定id数据
  async function deleteRecord(ids: Array<number | string>) {
    if (ids.length > 0 && listData.value.length > 0) {
      listData.value = listData.value.filter((row: MockDataType) => {
        return !ids.includes(row.id);
      });
    }
  }

  return {
    listData,
    listDataReady,
    getTableDataByPage,
    waitDataMock,
    deleteRecord,
  };
}
