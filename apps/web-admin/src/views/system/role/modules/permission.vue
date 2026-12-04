<script lang="ts" setup>
import type { DataNode } from 'antdv-next/dist/tree';

import type { Recordable } from '@vben/types';

import type { SystemType } from '#/api';

import { computed, nextTick, ref } from 'vue';

import { Tree, useVbenDrawer } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, message, Spin } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { getSystemRoleRulesApi, setSystemPermissionsApi } from '#/api';
import { $t } from '#/locales';

import { usePermissionsSchema } from '../data';

const emits = defineEmits(['success']);

const formData = ref<SystemType.RolePermissions>();

const [Form, formApi] = useVbenForm({
  schema: usePermissionsSchema(),
  showDefaultActions: false,
});

const permissions = ref<DataNode[]>([]);
const loadingPermissions = ref(false);

const id = ref();
const [Drawer, drawerApi] = useVbenDrawer<null | SystemType.RolePermissions>({
  class: 'w-[800px]',
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    const values = await formApi.getValues();
    drawerApi.lock();
    setSystemPermissionsApi({ id: id.value, ...values })
      .then(() => {
        message.success($t('ui.actionMessage.operationSuccess'));
        emits('success');
        drawerApi.close();
      })
      .catch(() => {
        drawerApi.unlock();
      });
  },

  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData();
      formApi.reset();

      if (data) {
        formData.value = data;
        id.value = data.id;
      } else {
        formData.value = undefined;
        id.value = undefined;
      }

      if (permissions.value.length === 0) {
        await loadPermissions();
      }
      // Wait for Vue to flush DOM updates (form fields mounted)
      await nextTick();
      if (data) {
        formApi.setValues(data);
      }
    }
  },
});

defineExpose({ drawerApi });

async function loadPermissions() {
  loadingPermissions.value = true;
  try {
    let res = await getSystemRoleRulesApi(formData.value?.parent_id);
    permissions.value = res as unknown as DataNode[];
  } finally {
    loadingPermissions.value = false;
  }
}

const getDrawerTitle = computed(() => {
  return '权限管理';
});

function getNodeClass(node: Recordable<any>) {
  const classes: string[] = [];
  if (node.value?.type === 'button') {
    classes.push('inline-flex');
  }

  return classes.join(' ');
}

/** 递归收集节点自身及所有后代的 id */
function collectNodeIds(node: Recordable<any>): (number | string)[] {
  const ids: (number | string)[] = [node.id];
  const walk = (item: Recordable<any>) => {
    if (Array.isArray(item.children)) {
      for (const child of item.children) {
        ids.push(child.id);
        walk(child);
      }
    }
  };
  walk(node);
  return ids;
}

function getSelectedIds(slotProps: Recordable<any>): Set<number | string> {
  const value = slotProps.modelValue;
  return new Set(Array.isArray(value) ? value : []);
}

/** 该目录下子节点是否已全部选中 */
function isAllChildrenSelected(
  node: Recordable<any>,
  slotProps: Recordable<any>,
): boolean {
  const ids = collectNodeIds(node);
  if (ids.length <= 1) return false;
  const selected = getSelectedIds(slotProps);
  return ids.every((id) => selected.has(id));
}

/** 全选/取消全选当前目录及所有子节点 */
function onToggleChildren(
  node: Recordable<any>,
  slotProps: Recordable<any>,
): void {
  const ids = collectNodeIds(node);
  if (ids.length <= 1) return;

  const selected = getSelectedIds(slotProps);
  const allSelected = ids.every((id) => selected.has(id));
  if (allSelected) {
    ids.forEach((id) => selected.delete(id));
  } else {
    ids.forEach((id) => selected.add(id));
  }
  slotProps.componentProps?.['onUpdate:modelValue']?.([...selected]);
}
</script>
<template>
  <Drawer :title="getDrawerTitle">
    <Form>
      <template #permissions="slotProps">
        <Spin :spinning="loadingPermissions" :classes="{ root: 'w-full' }">
          <Tree
            :tree-data="permissions"
            bordered
            multiple
            :check-strictly="true"
            :default-expanded-level="2"
            :get-node-class="getNodeClass"
            v-bind="slotProps.componentProps"
            value-field="id"
            label-field="meta.title"
            icon-field="meta.icon"
          >
            <template #node="{ value }">
              <IconifyIcon v-if="value.meta.icon" :icon="value.meta.icon" />
              {{ $t(value.meta.title) }}
              <Button
                v-if="value.type === 'catalog'"
                type="link"
                size="small"
                class="px-2"
                @click.stop="onToggleChildren(value, slotProps)"
              >
                {{
                  isAllChildrenSelected(value, slotProps)
                    ? `[${$t('page.common.cancel')}]`
                    : `[${$t('page.common.selectAll')}]`
                }}
              </Button>
            </template>
          </Tree>
        </Spin>
      </template>
    </Form>
  </Drawer>
</template>
<style lang="css" scoped></style>
