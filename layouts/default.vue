<template>
  <div class="relative">
    <header
      class="absolute inset-x-0 top-0 z-10 flex h-16 items-center justify-between px-5 lg:h-24 lg:px-10"
    >
      <div class="flex items-center gap-1">
        <img
          src="~/assets/images/logo.png"
          alt=""
          class="h-9 brightness-0 invert"
        />
        <span class="text-2xl font-extrabold tracking-tight">EPAY</span>
      </div>
      <button
        type="button"
        :lang="otherLocale"
        class="min-h-[44px] rounded-lg px-3 font-semibold underline decoration-2 underline-offset-4 hover:no-underline"
        @click="switchLocale"
      >
        {{ $t("otherLanguage") }}
      </button>
    </header>
    <Nuxt />
  </div>
</template>

<script>
export default {
  head() {
    return { htmlAttrs: { lang: this.$i18n.locale } };
  },
  computed: {
    otherLocale() {
      return this.$i18n.locale === "vi" ? "en" : "vi";
    },
  },
  methods: {
    switchLocale() {
      this.$i18n.locale = this.otherLocale;
      document.cookie = `epay_lang=${this.$i18n.locale}; path=/; max-age=31536000; samesite=lax`;
    },
  },
};
</script>
