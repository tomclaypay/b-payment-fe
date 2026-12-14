<template>
  <pay-result
    v-if="result.status === 'SUCCEED'"
    ok
    :title="$t('succeedTitle')"
    :text="$t('succeedText')"
  />
  <pay-result
    v-else-if="result.status === 'CANCELED'"
    :title="$t('canceledTitle')"
    :text="$t('canceledText')"
  />
  <pay-result
    v-else-if="result.status === 'ERROR'"
    :title="$t('failedTitle')"
    :text="result.error"
  >
    <button type="button" class="button" @click="reload">
      {{ $t("reload") }}
    </button>
  </pay-result>
</template>

<script>
export default {
  name: "Final",
  props: {
    result: {
      type: Object,
      required: true,
    },
  },
  methods: {
    reload() {
      window.location.reload();
    },
  },
};
</script>
