<template>
  <div role="alert">
    <svg
      viewBox="0 0 64 64"
      class="h-20 w-20"
      :class="ok ? 'text-paid' : 'text-failed'"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="32" fill="currentColor" />
      <path
        class="result-mark"
        :d="ok ? 'M19 33l9 9 17-19' : 'M22 22l20 20M42 22L22 42'"
        pathLength="1"
        fill="none"
        stroke="#fff"
        stroke-width="5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <h1 class="mt-6 text-3xl font-bold lg:text-4xl">{{ title }}</h1>
    <p class="mt-3 text-lg text-muted">{{ text }}</p>
    <div class="mt-8"><slot /></div>
  </div>
</template>

<script>
export default {
  props: {
    ok: Boolean,
    title: { type: String, required: true },
    text: { type: String, default: null },
  },
};
</script>

<style lang="scss">
.result-mark {
  stroke-dasharray: 1;
  animation: result-mark 0.5s 0.15s ease-out backwards;
}

@keyframes result-mark {
  from {
    stroke-dashoffset: 1;
  }
}
</style>
