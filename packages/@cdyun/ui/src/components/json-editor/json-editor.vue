<script lang="ts" setup>
import type { Extension } from '@codemirror/state';

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { json } from '@codemirror/lang-json';
import { Compartment, EditorState } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { placeholder as cmPlaceholder, EditorView } from '@codemirror/view';
import { basicSetup } from 'codemirror';

interface JsonEditorProps {
  /** 绑定值，JSON 对象 */
  modelValue?: object;
  /** 是否只读 */
  readonly?: boolean;
  /** 占位文本 */
  placeholder?: string;
  /** 是否启用暗色主题 */
  dark?: boolean;
  /**
   * 格式化配置
   * - true: 自动以 2 空格缩进格式化
   * - false: 不格式化（压缩为单行）
   * - Function: 自定义格式化函数
   */
  format?: ((value: object) => string) | boolean;
  /** 最小高度 */
  minHeight?: string;
  /** 高度 */
  height?: string;
  /** 类名 */
  className?: string;
  /** 工具 */
  tool?: JsonEditorTool;
  /** 是否显示标题栏 */
  showHeader?: boolean;
}

interface JsonEditorTool {
  format?: boolean;
  mode?: boolean;
  preview?: boolean;
}

defineOptions({
  name: 'JsonEditor',
});

const props = withDefaults(defineProps<JsonEditorProps>(), {
  modelValue: () => ({}),
  readonly: false,
  placeholder: '',
  dark: false,
  format: true,
  minHeight: '200px',
  height: '480px',
  className: '',
  tool: () => ({ format: false, mode: false, preview: false }),
  showHeader: true,
});

// 事件
const emit = defineEmits<{
  /** 内容解析成功时触发，返回解析后的对象 */
  (e: 'update:modelValue', value: object): void;
  /** JSON 解析失败时触发，附带失败原因与原始文本 */
  (e: 'error', payload: { error: Error; text: string }): void;
}>();

const rawText = ref('');

const containerRef = ref<HTMLDivElement>();

const isReaderOnly = ref<boolean>(props.readonly);

/** 最近一次解析失败的信息，成功解析后清空 */
const lastError = ref<null | { error: Error; text: string }>(null);

let editorView: EditorView | null = null;

// 可动态切换的配置
const readOnlyCompartment = new Compartment();
const editableCompartment = new Compartment();
const themeCompartment = new Compartment();

/** 同时切换只读与可编辑状态（两者需保持一致） */
function applyReadonly(value: boolean) {
  editorView?.dispatch({
    effects: [
      readOnlyCompartment.reconfigure(EditorState.readOnly.of(value)),
      editableCompartment.reconfigure(EditorView.editable.of(!value)),
    ],
  });
}

const themeExtension = computed<Extension>(() => (props.dark ? oneDark : []));

/** 将对象序列化为编辑器文本 */
function serialize(value: object): string {
  if (typeof props.format === 'function') {
    return props.format(value);
  }
  return props.format
    ? JSON.stringify(value ?? {}, null, 2)
    : JSON.stringify(value ?? {});
}

/** 编辑器文本 -> 对象，失败返回 undefined */
function parse(text: string): object | undefined {
  const trimmed = text.trim();
  if (!trimmed) {
    lastError.value = null;
    return {};
  }
  try {
    const result = JSON.parse(trimmed);
    if (result && typeof result === 'object') {
      lastError.value = null;
      return result;
    }
    const payload = {
      error: new Error('JSON 根节点必须是对象或数组'),
      text: trimmed,
    };
    lastError.value = payload;
    emit('error', payload);
    return undefined;
  } catch (error: any) {
    const payload = {
      error: error instanceof Error ? error : new Error(String(error)),
      text: trimmed,
    };
    lastError.value = payload;
    emit('error', payload);
    return undefined;
  }
}

function createView(): EditorView {
  const extensions: Extension[] = [
    basicSetup,
    json(),
    readOnlyCompartment.of(EditorState.readOnly.of(isReaderOnly.value)),
    editableCompartment.of(EditorView.editable.of(!isReaderOnly.value)),
    themeCompartment.of(themeExtension.value),
    EditorView.lineWrapping,
    EditorView.updateListener.of((update) => {
      if (!update.docChanged || isReaderOnly.value) {
        return;
      }
      const text = update.state.doc.toString();
      const value = parse(text);
      if (value !== undefined) {
        emit('update:modelValue', value);
      }
    }),
  ];

  if (props.placeholder) {
    extensions.push(cmPlaceholder(props.placeholder));
  }

  const state = EditorState.create({
    doc: serialize(props.modelValue ?? {}),
    extensions,
  });

  return new EditorView({
    state,
    parent: containerRef.value,
  });
}

onMounted(() => {
  if (containerRef.value) {
    editorView = createView();
    getValue();
    rawText.value = editorView.state.doc.toString();
  }
});

onBeforeUnmount(() => {
  editorView?.destroy();
  editorView = null;
});

// 外部值变化时同步到编辑器（仅在文本差异时替换，避免光标跳动）
watch(
  () => props.modelValue,
  (value) => {
    if (!editorView) {
      return;
    }
    const next = serialize(value ?? {});
    const current = editorView.state.doc.toString();
    if (next !== current) {
      editorView.dispatch({
        changes: {
          from: 0,
          to: editorView.state.doc.length,
          insert: next,
        },
      });
    }
    lastError.value = null;
  },
  { deep: true },
);

// 外部 readonly 变化时同步内部状态
watch(
  () => props.readonly,
  (value) => {
    isReaderOnly.value = value;
    applyReadonly(value);
  },
);

// 主题切换
watch(
  () => props.dark,
  () => {
    editorView?.dispatch({
      effects: themeCompartment.reconfigure(themeExtension.value),
    });
  },
);

/** 手动格式化当前内容 */
function formatCode(): boolean {
  if (!editorView) {
    return false;
  }
  const text = editorView.state.doc.toString();
  const value = parse(text);
  if (value === undefined) {
    return false;
  }
  const formatted = serialize(value);
  if (formatted !== text) {
    editorView.dispatch({
      changes: { from: 0, to: editorView.state.doc.length, insert: formatted },
    });
  }
  return true;
}

/** 获取编辑器原始文本 */
function getRawText(): string {
  if (getValue()) {
    return rawText.value;
  }
  return '{}';
}

/** 获取解析后的对象，解析失败返回 undefined（同时触发 error 事件） */
function getValue(): object | undefined {
  if (editorView) {
    return parse(editorView.state.doc.toString());
  }
  return undefined;
}

/** 切换编辑器状态 */
function changeEditorState(value: boolean) {
  isReaderOnly.value = value;
  applyReadonly(value);
}

defineExpose({
  formatCode,
  getRawText,
  getValue,
  changeEditorState,
  lastError,
  /** 获取 CodeMirror EditorView 实例 */
  getView: () => editorView,
});
</script>

<template>
  <div class="flex w-full flex-col xl:flex-row">
    <div class="flex-1">
      <div
        :class="dark ? 'editor-title-dark' : 'editor-title'"
        class="flex justify-between"
        v-if="showHeader"
      >
        <div class="text-md">{{ !isReaderOnly ? '编辑' : '预览' }}窗口</div>
        <div class="text-md">
          <button @click="formatCode" v-if="tool.format">格式化</button>
          <button
            class="ml-2"
            @click="changeEditorState((isReaderOnly = !isReaderOnly))"
            v-if="tool.mode"
          >
            切换模式
          </button>
        </div>
      </div>
      <div
        ref="containerRef"
        :class="[className, { border: !dark }, { 'pre-dark': dark }]"
        class="json-editor overflow-y-auto"
        :style="{ minHeight, height }"
      ></div>
    </div>
    <div class="flex-1 pt-5 xl:pl-5 xl:pt-0" v-if="tool.preview">
      <div
        :class="dark ? 'editor-title-dark' : 'editor-title'"
        v-if="showHeader"
      >
        <div class="text-md">预览</div>
      </div>
      <div
        :class="[className, { border: !dark }, { 'pre-dark': dark }]"
        class="json-editor py-1 overflow-y-auto"
        :style="{ minHeight, height }"
      >
        <div class="text-red-500 p-5 font-bold" v-if="lastError?.error">
          错误：{{ lastError?.error }}
        </div>
        <pre class="px-5">{{ modelValue }}</pre>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.editor-title {
  padding: 10px;
  font-size: 14px;
  font-weight: 500;
  color: #6c6c6c;
  background-color: #f5f5f5;
  border-top-style: var(--tw-border-style);
  border-top-width: 1px;
  border-right-style: var(--tw-border-style);
  border-right-width: 1px;
  border-left-style: var(--tw-border-style);
  border-left-width: 1px;
}

.editor-title-dark {
  padding: 10px;
  font-size: 14px;
  font-weight: 500;
  color: #f5f5f5;
  background-color: #222;
}

.json-editor {
  width: 100%;

  :deep(.cm-editor) {
    font-size: 14px;

    .cm-scroller {
      font-family: var(
        --font-mono,
        ui-monospace,
        SFMono-Regular,
        Menlo,
        monospace
      );
      line-height: 1.6;
    }
  }
}

.pre-dark {
  color: #f5f5f5;
  background-color: #282c34;
}
</style>
