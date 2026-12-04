<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';

import { onMounted, ref, watch } from 'vue';

import { debounce } from '@vben/utils';

import { message, Spin } from 'antdv-next';

import { useVbenForm } from '#/adapter/form';
import { getConfigOptionApi, saveSafeguardSystemConfigApi } from '#/api';
import { $t } from '#/locales';
interface Props {
  configId?: number | string;
}
defineOptions({
  name: 'DictOption',
});

const props = withDefaults(defineProps<Props>(), {
  configId: '',
});
const loading = ref<boolean>(false);
const [BaseForm, formApi] = useVbenForm({
  actionPosition: 'center',
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 120,
  },
  submitButtonOptions: {
    show: false,
  },
  resetButtonOptions: {
    show: false,
  },
  handleSubmit: debounce(onSubmit, 200),
});

// 表单提交
function onSubmit(values: Record<string, any>) {
  loading.value = true;
  saveSafeguardSystemConfigApi(values)
    .then(() => {
      message.success($t('ui.actionMessage.operationSuccess'));
    })
    .finally(() => {
      setTimeout(() => {
        loading.value = false;
      }, 1500);
    });
}

// 设置表单Schema
const setFormState = async (formSchema: VbenFormSchema[]) => {
  await formApi.setState({
    schema: formSchema,
  });
};

// 构建表单Schema
const buildFormSchema = async (configId: number | string) => {
  let formSchema = [];
  const formData: Record<string, any> = {};
  await formApi.reset();
  const data = await getConfigOptionApi({
    config_id: configId,
    format: 'select',
    field: 'order',
    order: 'asc',
  });
  for (const element of data) {
    formData[element.field] = element.value;
    let dependencies;
    if (Number(configId) === 2) {
      dependencies = {
        triggerFields: ['upload_mode'],
        resolve({ values }: { values: Record<string, any> }) {
          // let isShow = false;
          // if (values.upload_mode === 'local') {
          //   isShow = element.field.includes('local_');
          // }
          // if (values.upload_mode === 'oss') {
          //   isShow = element.field.includes('oss_');
          // }
          // if (values.upload_mode === 'cos') {
          //   isShow = element.field.includes('cos_');
          // }
          // if (values.upload_mode === 'qiniu') {
          //   isShow = element.field.includes('qiniu_');
          // }
          // if (values.upload_mode === 'aws') {
          //   isShow = element.field.includes('aws_');
          // }
          // if (element.field.includes('upload_')) {
          //   isShow = true;
          // }

          return {
            show:
              element.field.includes(`${values.upload_mode}_`) ||
              element.field.includes('upload_'),
          };
        },
      };
    }
    if (element.type === 'input') {
      const obj = {
        component: 'Input',
        componentProps: {
          class: 'w-full',
          placeholder: element.remark,
        },
        fieldName: element.field,
        label: element.label,
      };
      formSchema.push(dependencies ? { ...obj, dependencies } : obj);
    }
    if (element.type === 'textarea') {
      const obj = {
        component: 'Textarea',
        componentProps: {
          class: 'w-full',
        },
        fieldName: element.field,
        label: element.label,
      };
      formSchema.push(dependencies ? { ...obj, dependencies } : obj);
    }
    if (element.type === 'select') {
      const obj = {
        component: 'Select',
        componentProps: {
          allowClear: true,
          class: 'w-full',
          options: element.config_options,
        },
        fieldName: element.field,
        label: element.label,
      };
      formSchema.push(dependencies ? { ...obj, dependencies } : obj);
    }
    if (element.type === 'radio') {
      const obj = {
        component: 'RadioGroup',
        componentProps: {
          class: 'w-full',
          options: element.config_options,
        },
        fieldName: element.field,
        label: element.label,
      };
      formSchema.push(dependencies ? { ...obj, dependencies } : obj);
    }
    if (element.type === 'editor') {
      const obj = {
        component: 'RichEditor',
        componentProps: {
          class: 'w-full',
          placeholder: element.remark,
          imageUpload: undefined,
        },
        fieldName: element.field,
        label: element.label,
      };
      formSchema.push(dependencies ? { ...obj, dependencies } : obj);
    }
    if (element.type === 'uploadImage') {
      const obj = {
        component: 'ApiFilePicker',
        componentProps: {
          class: 'w-full',
          type: 'card',
          params: {
            attachment_type: 'image',
          },
        },
        fieldName: element.field,
        label: element.label,
      };
      formSchema.push(dependencies ? { ...obj, dependencies } : obj);
    }
    if (element.type === 'uploadFile') {
      const obj = {
        component: 'ApiFilePicker',
        componentProps: {
          class: 'w-full',
          type: 'card',
        },
        fieldName: element.field,
        label: element.label,
      };
      formSchema.push(dependencies ? { ...obj, dependencies } : obj);
    }
  }

  await setFormState(formSchema);
  await formApi.setValues(formData);
  formApi.setState({
    submitButtonOptions: {
      show: formSchema.length > 0,
    },
  });
};

onMounted(() => {
  buildFormSchema(props.configId);
});

watch(props, (value) => {
  if (!value) {
    return;
  }
  buildFormSchema(props.configId);
});
</script>

<template>
  <Spin :spinning="loading">
    <div class="w-full mx-auto my-0 py-10 px-4 lg:w-10/12">
      <BaseForm />
    </div>
  </Spin>
</template>
