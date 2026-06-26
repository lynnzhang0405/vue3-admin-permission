<template>
  <div class="editor-wrap">
    <div class="editor-toolbar">
      <el-button-group>
        <el-button size="small" @click="exec('bold')">B</el-button>
        <el-button size="small" @click="exec('italic')">I</el-button>
        <el-button size="small" @click="exec('underline')">U</el-button>
        <el-button size="small" @click="exec('insertUnorderedList')">• 列表</el-button>
      </el-button-group>
    </div>
    <div ref="editorRef" class="editor-body" contenteditable="true" @input="sync" @blur="sync"></div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'

const props = defineProps({ modelValue: { type: String, default: '' } })
const emit = defineEmits(['update:modelValue'])
const editorRef = ref()

const sync = () => emit('update:modelValue', editorRef.value.innerHTML)
const exec = (command) => {
  document.execCommand(command, false, null)
  sync()
}

onMounted(() => {
  editorRef.value.innerHTML = props.modelValue
})

watch(
  () => props.modelValue,
  (value) => {
    if (editorRef.value && editorRef.value.innerHTML !== value) editorRef.value.innerHTML = value
  }
)
</script>

<style scoped>
.editor-wrap { border: 1px solid var(--app-border); border-radius: 10px; overflow: hidden; background: var(--app-panel); }
.editor-toolbar { padding: 8px; border-bottom: 1px solid var(--app-border); background: var(--app-panel-soft); }
.editor-body { min-height: 220px; padding: 12px; outline: none; line-height: 1.7; }
</style>
