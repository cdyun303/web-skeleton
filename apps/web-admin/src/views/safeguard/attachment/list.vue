<script lang="ts" setup>
import type { UploadProps } from 'antdv-next';

import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { ref } from 'vue';

import { useAccess } from '@vben/access';
import { Page, useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { useCode } from '@cdyun/hooks';
import { ArrowLeftRight, CloudUpload, Trash } from '@cdyun/icons';
import { useModalProgress } from '@cdyun/ui';
import { Button, Image, message, Space, Upload } from 'antdv-next';

import { CdyunTableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteAttachmentApi,
  deleteMoreAttachmentApi,
  getAttachmentListApi,
  uploadFileApi,
} from '#/api';

import { useColumns, useGridFormSchema } from './data';
import BatchForm from './modules/batch-form.vue';
import Form from './modules/form.vue';

const [ModalProgress, mpApi] = useModalProgress();

type UploadRequestOption = Parameters<
  NonNullable<UploadProps['customRequest']>
>[0];

const { hasAccessByCodes } = useAccess();

const { $code } = useCode();

const selectRow = ref<string[]>([]);

const [FormModal, modalApi] = useVbenModal({
  connectedComponent: Form,
});

const [Grid, gridApi] = useVbenVxeGrid<SafeguardType.AttachmentRow>({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: false,
    showCollapseButton: false,
    wrapperClass: 'grid-cols-1 md:grid-cols-3 lg:grid-cols-5',
  },
  gridEvents: {
    checkboxChange: () => {
      getSelectEvent();
    },
    checkboxAll: () => {
      getSelectEvent();
    },
  },
  gridOptions: {
    columns: useColumns(),
    border: 'outer',
    size: 'large',
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getAttachmentListApi({
            page: page.currentPage,
            limit: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'id',
    },

    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      'refresh-options': { code: 'query', queryMethod: () => onRefresh() },
      search: true,
      zoom: true,
    },
  } as VxeTableGridOptions<SafeguardType.AttachmentRow>,
});

/**
 * 获取选中数据
 */
function getSelectEvent() {
  if (gridApi.grid) {
    selectRow.value = gridApi.grid.getCheckboxRecords().map((item) => {
      return item.id;
    });
  }
}
/**
 * 编辑
 */
async function onEdit(row: SafeguardType.AttachmentRow) {
  modalApi.setData(row).open();
}

const [BatchUpdateForm, bpApi] = useVbenModal({
  connectedComponent: BatchForm,
});
/**
 * 移动
 */
async function onBatchUpdate() {
  const ids = selectRow.value;
  bpApi.setData(ids).open();
}

/**
 * 删除
 */
async function onDelete(row: SafeguardType.AttachmentRow) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.origin_name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteAttachmentApi(row.id)
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.origin_name]),
        key: 'action_process_msg',
      });
      onRefresh();
    })
    .catch(() => {
      hideLoading();
    });
}

/**
 * 批量删除
 */
async function onDeleteMore() {
  if (selectRow.value.length === 0) {
    await message.warning({
      content: $t('page.common.deleteMoreTip'),
      key: 'action_process_msg',
    });
    return;
  }

  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteMoreAttachmentApi({
    id: selectRow.value,
  })
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess'),
        key: 'action_process_msg',
      });
      onRefresh();
    })
    .catch(() => {
      hideLoading();
    });
}

/**
 * 自定义上传（弹窗进度条）
 */
function uploadRequestAction(options: UploadRequestOption) {
  const { file, onError, onProgress, onSuccess } = options;
  if (!(file instanceof File)) {
    return;
  }
  mpApi.start(file.name);
  void uploadFileApi({
    file,
    onUploadProgress: ({ loaded, total }) => {
      const percent =
        total && total > 0
          ? Math.min(99, Math.round((loaded / total) * 100))
          : 0;
      mpApi.updateProgress(percent);
      onProgress?.({ percent });
    },
    onSuccess: (data) => {
      mpApi.succeed();
      onSuccess?.(data, file);
      message.success($t('page.common.uploadSuccess'));
      onRefresh();
      setTimeout(() => {
        mpApi.close();
      }, 1000);
    },
    onError: (error) => {
      mpApi.fail();
      onError?.(error);
      message.error($t('page.common.uploadError'));
      setTimeout(() => {
        mpApi.close();
      }, 1000);
    },
  });
}

/**
 * 刷新
 */
function onRefresh() {
  gridApi.query();
  selectRow.value = [];
  gridApi.grid.clearCheckboxRow();
}
</script>

<template>
  <Page auto-content-height>
    <ModalProgress />
    <FormModal @success="onRefresh" />
    <BatchUpdateForm @success="onRefresh" />
    <Grid :table-title="$t('safeguard.attachment.listTitle')">
      <template #imageUrl="{ row }">
        <Image
          :src="row.url"
          height="30"
          width="30"
          v-if="row?.mime_type && row?.mime_type.includes('image')"
        />
        <span v-else>-</span>
      </template>
      <template #opAction="{ row }">
        <CdyunTableAction
          color="primary"
          :actions="[
            {
              text: $t('common.edit'),
              onClick: () => onEdit(row),
              ifShow: () => {
                return hasAccessByCodes([$code('safeguard.attachment.update')]);
              },
            },
            {
              text: $t('common.delete'),
              color: 'red',
              alertConfirm: {
                title: $t('page.common.alertConfirmTips'),
                content: $t('ui.actionMessage.deleteConfirm', [
                  row.origin_name,
                ]),
                confirm: () => onDelete(row),
              },
              ifShow: () => {
                return hasAccessByCodes([$code('safeguard.attachment.delete')]);
              },
            },
          ]"
        />
      </template>
      <template #toolbar-tools>
        <Space>
          <Upload
            :show-upload-list="false"
            :custom-request="uploadRequestAction"
            v-if="hasAccessByCodes([$code('core.upload.move')])"
          >
            <Button type="primary">
              <CloudUpload class="size-3" />
              {{ $t('page.common.uploadFile') }}
            </Button>
          </Upload>
          <Button
            danger
            :disabled="selectRow.length === 0"
            type="default"
            @click="onDeleteMore"
            v-if="hasAccessByCodes([$code('safeguard.attachment.delete')])"
          >
            <Trash class="size-3" />
            {{ $t('common.delete') }}
          </Button>
          <Button
            :disabled="selectRow.length === 0"
            type="default"
            @click="onBatchUpdate"
            v-if="hasAccessByCodes([$code('safeguard.attachment.update')])"
          >
            <ArrowLeftRight class="size-3" />
            {{ $t('page.common.move') }}
          </Button>
        </Space>
      </template>
    </Grid>
  </Page>
</template>
