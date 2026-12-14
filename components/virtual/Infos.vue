<template>
  <pay-transfer
    v-if="transaction"
    :key="current"
    :total="order.amount"
    :total-label="$t('depositTotal')"
    :title="paid ? $t('transferDone', { n: current + 1 }) : null"
    :amount="transaction.amount"
    :bank="transaction.bankName"
    :account-name="transaction.bankAccountName"
    :account-number="transaction.bankAccountNo"
    :qr="transaction.status === 'INITIAL' ? transaction.qrUrl : null"
  >
    <template #before>
      <p id="transfers" class="font-bold">{{ $t("transfersInDeposit") }}</p>
      <ul aria-labelledby="transfers" class="mb-10 mt-3 space-y-2">
        <li v-for="(item, index) in virtualTransactions" :key="index">
          <button
            type="button"
            :aria-pressed="String(index === current)"
            class="flex min-h-[56px] w-full flex-wrap items-center gap-x-4 rounded-lg border-2 px-4 py-2 text-left"
            :class="
              index === current
                ? 'border-ink bg-mist'
                : 'border-ink/15 hover:border-ink/40'
            "
            @click="current = index"
          >
            <span class="w-28">{{ $t("transferNumber", { n: index + 1 }) }}</span>
            <span class="flex-1 font-semibold">
              {{ item.amount | formatPrice($i18n.locale) }}
            </span>
            <span
              v-if="item.status === 'SUCCEED'"
              class="text-sm font-semibold text-paid"
              >{{ $t("received") }}</span
            >
            <span
              v-else-if="item.status === 'INITIAL'"
              class="text-sm text-muted"
              >{{ $t("pending") }}</span
            >
          </button>
        </li>
      </ul>
    </template>

    <template v-if="paid" #stand>
      <svg viewBox="0 0 64 64" class="mx-auto h-16 w-16 text-paid" aria-hidden="true">
        <circle cx="32" cy="32" r="32" fill="currentColor" />
        <path
          d="M19 33l9 9 17-19"
          fill="none"
          stroke="#fff"
          stroke-width="5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <p class="mt-3 font-semibold">
        {{ $t("transferDone", { n: current + 1 }) }}
      </p>
    </template>
  </pay-transfer>
</template>

<script>
import { formatPrice } from "~/utils/format";
export default {
  filters: { formatPrice },
  props: {
    virtualTransactions: {
      type: Array,
      default: null,
    },
    order: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      current: 0,
    };
  },
  computed: {
    transaction() {
      return this.virtualTransactions?.[this.current];
    },
    paid() {
      return this.transaction.status === "SUCCEED";
    },
  },
};
</script>
