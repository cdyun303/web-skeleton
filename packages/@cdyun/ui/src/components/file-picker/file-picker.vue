<script setup lang="ts">
import type { VxeTableGridOptions } from '@vben/plugins/vxe-table';

import type { FilePickerProps, FilePickerRow } from './types';

import { computed, ref, watch } from 'vue';

import { useVbenVxeGrid } from '@vben/plugins/vxe-table';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Input,
  VisuallyHidden,
} from '@vben-core/shadcn-ui';

import { Paperclip, Search, Trash } from '@cdyun/icons';

import { isImageType, tableColumns, transformData } from './data';

const props = withDefaults(defineProps<FilePickerProps>(), {
  btnText: '',
  cardClass: '',
  clearOnHidden: false,
  data: () => [],
  disabled: false,
  api: undefined,
  gridHeight: 480,
  modalTitle: '',
  modelValueProp: 'modelValue',
  params: () => ({}),
  placeholder: '',
  rowKey: 'id',
  type: 'input',
  valueField: 'url',
  uploadComponent: undefined,
});

const emit = defineEmits<{
  change: [string];
}>();

const modelValue = defineModel<string>({ default: '', type: String });

const visible = ref(false);
const loading = ref(false);
const keyword = ref('');
const currentSelect = ref('');
const buttonText = computed(() => props.btnText || '选择附件');
const modalTitle = computed(() => props.modalTitle || '选择附件');

const searchField = computed(() => {
  return props.fieldNames?.name || 'name';
});

const [Grid, gridApi] = useVbenVxeGrid<FilePickerRow>({
  gridOptions: {
    border: true,
    columns: tableColumns(),
    height: props.gridHeight,
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }) => {
          if (!props.api) return [];
          let obj = {
            page: page.currentPage,
            limit: page.pageSize,
            ...props.params,
          };
          if (keyword.value) {
            obj = { ...obj, [searchField.value]: keyword.value };
          }
          const res = await props.api(obj);
          res.items = transformData(res.items, props.fieldNames);
          return res;
        },
      },
    },
    size: 'medium',
  } as VxeTableGridOptions<FilePickerRow>,
});

function onCheckRow(row: FilePickerRow) {
  if (props.disabled) return;
  if (!row.url) return;
  currentSelect.value = row.url as string;
  modelValue.value = currentSelect.value;
  emit('change', currentSelect.value);
  close();
}

watch(
  () => modelValue.value,
  (value = '') => {
    if (currentSelect.value !== value) {
      currentSelect.value = value;
    }
  },
  { immediate: true },
);

watch(currentSelect, (value) => {
  if (modelValue.value === value) return;
  modelValue.value = value;
  emit('change', value);
});

watch(loading, (value) => {
  gridApi.setLoading(value);
});

watch(visible, (value) => {
  if (!value) {
    keyword.value = '';
  }
});

function onSearchBtn() {
  gridApi.query();
}

function onRefresh() {
  gridApi.query();
}
function removeFile() {
  if (props.disabled) return;
  currentSelect.value = '';
  modelValue.value = '';
  emit('change', '');
}

function open() {
  if (props.disabled) return;
  visible.value = true;
}

function close() {
  visible.value = false;
}

defineExpose({ close, open });
</script>
<template>
  <div class="w-full">
    <div class="flex items-center w-full gap-2">
      <div
        class="size-16 border rounded-lg overflow-hidden"
        :class="cardClass"
        v-if="type === 'card'"
      >
        <div class="w-full h-full group hover:relative" v-if="currentSelect">
          <img
            class="aspect-square size-full"
            :src="currentSelect"
            alt=""
            v-if="isImageType(currentSelect)"
          />
          <div
            class="aspect-square size-full flex justify-center items-center bg-gray-200"
            v-else
          >
            <Paperclip :size="30" />
          </div>

          <div
            class="group-hover:flex justify-center items-center hidden absolute bottom-0 left-0 size-0 group-hover:size-16 bg-black/50 transition-all duration-300"
          >
            <Trash
              :size="20"
              class="text-white cursor-pointer"
              @click="removeFile"
            />
          </div>
        </div>
      </div>
      <Input
        v-model="currentSelect"
        :disabled="disabled"
        class="h-8 w-full"
        v-else
      />
      <Button
        :disabled="disabled"
        class="h-8 shrink-0 border-1 rounded-lg hover:bg-inherit hover:text-primary hover:border-primary"
        variant="ghost"
        @click="open"
      >
        {{ buttonText }}
      </Button>
      <Input
        v-model="currentSelect"
        :disabled="disabled"
        class="h-8 w-full"
        hidden
        v-if="type === 'card'"
      />
    </div>

    <Dialog v-model:open="visible" :modal="false">
      <DialogContent
        :modal="true"
        :open="visible"
        animation-type="scale"
        class="inset-x-0 top-[10vh] mx-auto max-h-[80dvh] w-full max-w-5xl overflow-auto p-0"
        @close="close"
      >
        <VisuallyHidden>
          <DialogTitle />
          <DialogDescription />
        </VisuallyHidden>
        <div class="px-5 py-4 font-semibold">{{ modalTitle }}</div>
        <div class="flex flex-col px-3 pb-5">
          <div class="flex items-center justify-between gap-2 px-2">
            <div class="flex gap-2">
              <Input
                v-model="keyword"
                :placeholder="placeholder"
                class="h-8 w-60"
              />
              <Button
                :disabled="loading"
                class="h-8 shrink-0 px-2"
                variant="default"
                @click="onSearchBtn"
              >
                <Search :size="20" />
              </Button>
            </div>
            <div class="flex gap-2">
              <component v-if="props.uploadComponent" :is="uploadComponent" />
              <Button
                :disabled="loading"
                class="h-8 shrink-0"
                variant="outline"
                @click="onRefresh"
              >
                刷新
              </Button>
            </div>
          </div>

          <Grid>
            <template #rowActions="{ row }">
              <Button variant="link" @click="onCheckRow(row)"> 选择 </Button>
            </template>
          </Grid>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
