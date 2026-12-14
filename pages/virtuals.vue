<template>
  <pay-shell v-if="!order" />
  <virtual-infos
    v-else-if="active === 1"
    :virtualTransactions="order.vitualTx"
    :order="order"
  />
  <home-status v-else :order="order" />
</template>

<script>
export default {
  auth: false,
  data() {
    return {
      id: null,
      active: 1,
      order: null,
      interval: null,
    };
  },
  mounted() {
    this.loadData();
    this.interval = setInterval(() => {
      this.loadData();
    }, 10000);
  },
  methods: {
    async loadData() {
      try {
        const { data } = await this.$axios.post(
          "/virtual/deposits/load-order-info",
          {
            data: encodeURIComponent(this.$route.query.order),
          }
        );
        if (data) {
          if (data.status === "CANCELED" || data.status === "SUCCEED") {
            this.active = 2;
            clearInterval(this.interval);
            if (data.returnUrl) {
              // window.open(data.redirectUrl, "_blank", "noreferrer");
              window.location = data.returnUrl;
            }
          }

          this.order = data;
        }
      } catch (e) {
        return this.$nuxt.error({ statusCode: 404 });
      }
    },
  },
};
</script>
