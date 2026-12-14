<template>
  <pay-transfer
    v-if="order"
    :total="order.amount"
    :amount="order.amount"
    :code="order.code"
    :bank="order.vitualTx?.bankCode"
    :account-name="order.vitualTx?.bankAccountName"
    :account-number="order.vitualTx?.bankAccountNo"
    :qr="order.vitualTx?.qrUrl"
  />
</template>

<script>
export default {
  props: {
    order: {
      type: Object,
      default: null,
    },
  },
};
</script>
