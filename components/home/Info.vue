<template>
  <pay-transfer
    v-if="bankObject"
    :total="order.amount"
    :amount="order.amount"
    :code="order.code"
    :bank="bankObject.bankFullname || bankObject.bankName"
    :account-name="bankObject.bankAccountName"
    :account-number="bankObject.bankAccount"
    :qr="`https://img.vietqr.io/image/${bankPopularName}-${bankObject.bankAccount}-compact2.jpg?addInfo=${order.code}&amount=${order.amount}`"
  >
    <template v-if="options.length > 1" #bank>
      <label for="bank" class="mt-6 block text-sm text-muted">
        {{ $t("chooseBank") }}
      </label>
      <select
        id="bank"
        v-model="bank"
        class="mt-1 block h-14 w-full rounded-lg border border-ink/40 bg-white px-4 font-semibold capitalize"
      >
        <option v-for="(item, i) in options" :key="i" :value="item.bankName">
          {{ item.bankName }}
        </option>
      </select>
    </template>
  </pay-transfer>
</template>

<script>
import find from "lodash/find";
export default {
  props: {
    order: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      bank: null,
      bankObject: null,
      options: [],
    };
  },
  computed: {
    bankPopularName() {
      return this.bank.charAt(0).toUpperCase() + this.bank.slice(1);
    },
  },

  watch: {
    bank(val) {
      this.bankObject = find(this.options, (e) => {
        return e.bankName === val;
      });
    },
  },
  mounted() {
    this.options = this.order.banks;
    this.bank = this.order.banks[0].bankName;
    this.bankObject = this.order.banks[0];
  },
};
</script>
