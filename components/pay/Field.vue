<template>
  <div class="border-b border-ink/10 py-4">
    <dt class="text-sm text-muted">{{ label }}</dt>
    <dd class="flex items-center justify-between gap-4">
      <span
        class="min-w-0 select-all break-words text-lg font-semibold"
        :class="{ 'rounded-sm bg-mark px-2 py-0.5 text-xl font-bold': mark }"
        ><template v-if="digits"
          ><span v-for="(group, i) in groups" :key="i" class="digit-group">{{
            group
          }}</span></template
        ><template v-else>{{ value }}</template></span
      >
      <button
        v-if="copy"
        type="button"
        class="min-h-[44px] w-28 shrink-0 rounded-lg text-sm font-semibold transition-colors"
        :class="copied ? 'bg-paid text-white' : 'bg-mist hover:bg-flame'"
        :aria-label="copied ? null : `${$t('copy')}: ${label}`"
        @click="copyText"
      >
        {{ $t(copied ? "copied" : "copy") }}
      </button>
    </dd>
    <dd v-if="hint" class="mt-1 text-sm text-muted">{{ hint }}</dd>
  </div>
</template>

<script>
export default {
  props: {
    label: { type: String, required: true },
    value: { type: [String, Number], default: "" },
    // Raw text for the clipboard, e.g. 2500000 for a displayed 2.500.000
    copy: { type: [String, Number], default: null },
    hint: { type: String, default: null },
    digits: Boolean,
    mark: Boolean,
  },
  data() {
    return { copied: false };
  },
  computed: {
    // Spaced with CSS only, so selecting the number never picks up spaces.
    groups() {
      return String(this.value || "").match(/.{1,4}/g) || [];
    },
  },
  beforeDestroy() {
    clearTimeout(this.timer);
  },
  methods: {
    async copyText() {
      try {
        await navigator.clipboard.writeText(this.copy);
        this.copied = true;
        clearTimeout(this.timer);
        this.timer = setTimeout(() => (this.copied = false), 2000);
      } catch (e) {
        this.$notify.error({
          title: this.$t("alertTitle"),
          message: this.$t("copyFailed"),
        });
      }
    },
  },
};
</script>

<style lang="scss">
.digit-group + .digit-group {
  margin-left: 0.35em;
}
</style>
