<template>
  <pay-shell>
    <pay-result :title="$t('notFoundTitle')" :text="$t('notFoundText')">
      <button type="button" class="button" @click="reload">
        {{ $t("reload") }}
      </button>
    </pay-result>
  </pay-shell>
</template>

<script>
export default {
  methods: {
    reload() {
      window.location.reload();
    },
  },
};
</script>
