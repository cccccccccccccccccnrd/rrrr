<template>
  <div class="p-2">
    <div class="bg-white text-black font-serif rounded-lg p-3 max-w-[800px]">
      <p class="sans-serif-uppercase">Imprint</p>
      <div class="imprint text-sm" v-html="c.pages.imprint?.text" />
    </div>
  </div>
</template>

<script setup>
const c = useContent()
c.value.current = { title: 'Imprint' }
</script>

<style scoped>
.imprint :deep(h2) {
  margin-top: 1rem;
  font-size: inherit;
  font-family: 'i', sans-serif;
  text-transform: uppercase;
}

.imprint :deep(p + p) {
  margin-top: 0.5rem;
}

.imprint :deep(a) {
  border-bottom: 1px dotted;
}

.imprint :deep(ul) {
  columns: 2;
  list-style-position: inside;
  list-style-type: '– ';
}
</style>
