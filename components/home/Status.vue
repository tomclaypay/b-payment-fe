<template>
  <pay-shell
    v-if="order"
    :amount="order.amount"
    :label="$t('amount')"
    currency="VND"
  >
    <pay-result
      :ok="order.status === 'SUCCEED'"
      :title="
        $t(order.status === 'SUCCEED' ? 'succeedTitle' : 'canceledTitle')
      "
      :text="$t(order.status === 'SUCCEED' ? 'succeedText' : 'expiredText')"
    >
      <template v-if="redirectUrl">
        <a :href="redirectUrl" class="button">{{ $t("goBack") }}</a>
        <p class="mt-3 text-sm text-muted">
          {{ $t("redirectIn", { n: timer }) }}
        </p>
      </template>
    </pay-result>
  </pay-shell>
</template>

<script>
import { safeRedirect } from "~/utils/redirect";
export default {
  props: {
    order: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      timer: 10,
    };
  },
  computed: {
    redirectUrl() {
      return safeRedirect(this.$route.query.redirectURL);
    },
  },
  mounted() {
    if (this.redirectUrl) {
      const interval = setInterval(() => {
        if (this.timer === 0) {
          clearInterval(interval);
          window.location.href = this.redirectUrl;
        } else this.timer -= 1;
      }, 1000);
    }
  },
};
</script>
