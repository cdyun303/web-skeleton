import type { VxeTableGridColumns } from '@vben/plugins/vxe-table';

import type { FilePickerRow } from './types';

import { h } from 'vue';

import { Paperclip } from '@cdyun/icons';

export function tableColumns(): VxeTableGridColumns<FilePickerRow> {
  return [
    {
      field: 'url',
      title: '预览',
      width: 100,
      align: 'center',
      slots: {
        default: ({ row }) => {
          const file =
            row.type === 'image'
              ? h('img', {
                  src: row?.url,
                  class: 'h-8 w-8 rounded object-cover',
                })
              : h(Paperclip, { size: 20 });
          return h('div', { class: 'flex justify-center' }, [file]);
        },
      },
    },
    {
      align: 'left',
      field: 'name',
      minWidth: 180,
      showOverflow: true,
      title: '文件名称',
    },
    {
      field: 'type',
      title: '文件类型',
      width: 120,
    },
    {
      field: 'size',
      title: '文件大小',
      width: 110,
    },
    {
      field: 'create_at',
      title: '上传时间',
      width: 170,
    },
    {
      field: 'operation',
      title: '操作',
      align: 'center',
      fixed: 'right',
      width: 160,
      slots: { default: 'rowActions' },
    },
  ];
}

export function isImageType(
  filename: string = '',
  allowedExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'],
) {
  const ext = filename.includes('.')
    ? filename.slice(filename.lastIndexOf('.') + 1).toLowerCase()
    : '';
  return allowedExts.includes(ext);
}

export function transformData(
  data: FilePickerRow[] = [],
  fieldNames?: FilePickerRow,
): FilePickerRow[] {
  if (!fieldNames) {
    return data;
  }

  const mappings = Object.entries(fieldNames).filter(
    (entry): entry is [string, string] =>
      typeof entry[1] === 'string' && entry[1].length > 0,
  );

  if (mappings.length === 0) {
    return [...data];
  }

  return data.map((row) => {
    const item: FilePickerRow = Object.assign({}, row);
    for (const [field, sourceField] of mappings) {
      if (!item[field]) {
        item[field] = row[sourceField] || '';
      }
    }
    return item;
  });
}
