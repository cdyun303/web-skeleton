<script lang="ts" setup>
import type { TabsProps } from 'antdv-next';

import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { computed, nextTick, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useDbTable } from '@cdyun/hooks';
import { Plus, Trash } from '@cdyun/icons';
import {
  Button,
  Checkbox,
  Input,
  InputNumber,
  message,
  Select,
  Space,
  Tabs,
} from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { addDbTableApi, getDbTableSchemaApi, updateDbTableApi } from '#/api';
import { $t } from '#/locales';

import {
  defaultFieldTableData,
  useFormSchema,
  useKeysColumns,
  useSchemaColumns,
} from '../data';

const emit = defineEmits(['success']);
const { getTableTypeSelect, getTableKeyTypeSelect } = useDbTable();

const table = ref<string>();
const formData = ref<SafeguardType.DbTableRowLower>();
// 字段选中项
const selectFieldsRow = ref<Array<SafeguardType.DbTableSchemaColumn>>([]);
// 字段表格数据
const fieldsData = ref<Array<SafeguardType.DbTableSchemaColumn>>(
  defaultFieldTableData,
);
// 字段属性表格
const [FieldsGrid, fieldsGridApi] =
  useVbenVxeGrid<SafeguardType.DbTableSchemaColumn>({
    gridEvents: {
      checkboxChange: () => {
        getFieldsSelectEvent();
      },
      checkboxAll: () => {
        getFieldsSelectEvent();
      },
    },
    gridOptions: {
      columns: useSchemaColumns(),
      data: fieldsData.value,
      height: 'auto',
      rowConfig: {
        keyField: 'field',
      },
      editConfig: {
        mode: 'cell',
        trigger: 'click',
      },
      pagerConfig: {
        enabled: false,
      },
    } as VxeTableGridOptions<SafeguardType.DbTableSchemaColumn>,
  });

/**
 * 获取字段表格选中数据
 */
function getFieldsSelectEvent() {
  if (fieldsGridApi.grid) {
    selectFieldsRow.value = fieldsGridApi.grid.getCheckboxRecords();
  }
}

// 字段表格新增
const onFieldsCreate = async () => {
  if (fieldsGridApi.grid) {
    const record = {};
    const newRow = await fieldsGridApi.grid.createRow(record);
    fieldsData.value = [newRow, ...fieldsData.value];
    fieldsGridApi.setGridOptions({
      data: fieldsData.value,
    });
  }
};

// 字段表格删除
const onFieldsDelete = () => {
  fieldsData.value = fieldsData.value.filter(
    (item) => !selectFieldsRow.value.some((row) => row.field === item.field),
  );
  fieldsGridApi.setGridOptions({
    data: fieldsData.value,
  });
  selectFieldsRow.value = [];
};

// 索引选中项
const selectKeysRow = ref<Array<SafeguardType.DbTableSchemaKey>>([]);
// 索引表格数据
const keysData = ref<Array<SafeguardType.DbTableSchemaKey>>([]);
// 索引属性表格
const [KeysGrid, keysGridApi] = useVbenVxeGrid<SafeguardType.DbTableSchemaKey>({
  gridEvents: {
    checkboxChange: () => {
      getKeysSelectEvent();
    },
    checkboxAll: () => {
      getKeysSelectEvent();
    },
  },
  gridOptions: {
    columns: useKeysColumns(),
    data: keysData.value,
    height: 'auto',
    rowConfig: {
      keyField: 'name',
    },
    editConfig: {
      mode: 'cell',
      trigger: 'click',
    },
    pagerConfig: {
      enabled: false,
    },
  } as VxeTableGridOptions<SafeguardType.DbTableSchemaKey>,
});

/**
 * 获取索引表格选中数据
 */
function getKeysSelectEvent() {
  if (keysGridApi.grid) {
    selectKeysRow.value = keysGridApi.grid.getCheckboxRecords();
  }
}
// 索引表格新增
const onKeysCreate = async () => {
  if (keysGridApi.grid) {
    const record = {};
    const newRow = await keysGridApi.grid.createRow(record);
    keysData.value = [newRow, ...keysData.value];
    keysGridApi.setGridOptions({
      data: keysData.value,
    });
  }
};

// 索引表格删除
const onKeysDelete = () => {
  keysData.value = keysData.value.filter(
    (item) => !selectKeysRow.value.some((row) => row.name === item.name),
  );
  keysGridApi.setGridOptions({
    data: keysData.value,
  });
  selectKeysRow.value = [];
};

// 默认表单
const [Form, formApi] = useVbenForm({
  schema: useFormSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
});

// 弹窗
const [Drawer, drawerApi] = useVbenDrawer<null | SafeguardType.DbTableRow>({
  destroyOnClose: true,
  class: 'w-4/5',
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    const values = await formApi.getValues();
    drawerApi.lock();

    try {
      await (table.value
        ? updateDbTableApi(table.value, {
            form: values,
            keys: keysData.value,
            columns: fieldsData.value,
          })
        : addDbTableApi({
            form: values,
            keys: keysData.value,
            columns: fieldsData.value,
          }));

      message.success($t('ui.actionMessage.operationSuccess'));
      drawerApi.close();
      emit('success');
    } finally {
      drawerApi.unlock();
    }
  },
  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData();
      formApi.reset();

      if (data) {
        table.value = data.TABLE_NAME;
        const schema = await getDbTableSchemaApi(data.TABLE_NAME);
        formData.value = schema.table || undefined;
        fieldsData.value = schema.columns || [];
        keysData.value = schema.keys || [];

        // Wait for Vue to flush DOM updates (form fields mounted)
        await nextTick();
        await formApi.setValues(schema.table);
        keysGridApi.setGridOptions({
          data: keysData.value || [],
        });
        fieldsGridApi.setGridOptions({
          data: fieldsData.value || [],
        });
      }
    }
  },
});

const getFieldcolumns = () => {
  let data: any[] = [];
  fieldsData.value.forEach((element) => {
    data = [
      ...data,
      {
        name: element.field,
        value: element.field,
      },
    ];
  });
  return data;
};

// 弹窗标题
const getDrawerTitle = computed(() =>
  formData.value?.table_name
    ? $t('ui.actionTitle.edit', [$t('safeguard.database.sectionTitle')])
    : $t('ui.actionTitle.create', [$t('safeguard.database.sectionTitle')]),
);
defineExpose({ drawerApi });

const activeTabKey = ref('fields');

const tabsItems: TabsProps['items'] = [
  {
    key: 'fields',
    label: $t('safeguard.database.fieldProperty'),
  },
  {
    key: 'keys',
    label: $t('safeguard.database.keyProperty'),
  },
];

const tabsStyles: TabsProps['styles'] = {
  body: { height: '100%' },
  content: { height: '100%' },
};
</script>
<template>
  <Drawer :title="getDrawerTitle">
    <div class="flex h-full min-h-0 flex-col">
      <Form class="p-2" />
      <Tabs
        centered
        v-model:active-key="activeTabKey"
        class="min-h-0 flex-1"
        :items="tabsItems"
        :styles="tabsStyles"
      >
        <template #contentRender="{ item }">
          <div class="h-full min-h-0">
            <FieldsGrid v-if="item.key === 'fields'">
              <template #toolbar-tools>
                <Space>
                  <Button type="primary" @click="onFieldsCreate">
                    <Plus class="size-5" />
                    {{ $t('common.create') }}
                  </Button>
                  <Button
                    danger
                    :disabled="selectFieldsRow.length === 0"
                    type="default"
                    @click="onFieldsDelete"
                  >
                    <Trash class="size-3" />
                    {{ $t('common.delete') }}
                  </Button>
                </Space>
              </template>
              <template #fieldRow="{ row }">
                <Input v-model:value="row.field" />
              </template>
              <template #commentRow="{ row }">
                <Input v-model:value="row.comment" />
              </template>
              <template #lenRow="{ row }">
                <InputNumber class="w-full" v-model:value="row.len" />
              </template>
              <template #defaultRow="{ row }">
                <Input v-model:value="row.default" />
              </template>
              <template #typeRow="{ row }">
                <Select
                  class="w-full"
                  v-model:value="row.type"
                  :options="getTableTypeSelect()"
                />
              </template>
              <template #pkRow="{ row }">
                <Checkbox v-model:checked="row.primary_key" />
              </template>
              <template #incrementRow="{ row }">
                <Checkbox v-model:checked="row.auto_increment" />
              </template>
              <template #nullableRow="{ row }">
                <Checkbox v-model:checked="row.nullable" />
              </template>
            </FieldsGrid>
            <KeysGrid v-else-if="item.key === 'keys'">
              <template #toolbar-tools>
                <Space>
                  <Button type="primary" @click="onKeysCreate">
                    <Plus class="size-5" />
                    {{ $t('common.create') }}
                  </Button>
                  <Button
                    danger
                    :disabled="selectKeysRow.length === 0"
                    type="default"
                    @click="onKeysDelete"
                  >
                    <Trash class="size-3" />
                    {{ $t('common.delete') }}
                  </Button>
                </Space>
              </template>
              <template #nameRow="{ row }">
                <Input v-model:value="row.name" />
              </template>
              <template #columnsRow="{ row }">
                <Select
                  class="w-full"
                  v-model:value="row.columns"
                  mode="multiple"
                  :options="getFieldcolumns()"
                />
              </template>
              <template #typeRow="{ row }">
                <Select
                  class="w-full"
                  v-model:value="row.type"
                  :options="getTableKeyTypeSelect()"
                />
              </template>
            </KeysGrid>
          </div>
        </template>
      </Tabs>
    </div>
  </Drawer>
</template>
