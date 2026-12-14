<template>
  <pay-shell
    :amount="total"
    :label="totalLabel || $t('amountDue')"
    currency="VND"
  >
    <template #summary>
      <p class="flex items-center gap-3">
        <span class="waiting-dot" aria-hidden="true"></span>
        {{ $t("waiting") }}
      </p>
    </template>

    <slot name="before" />

    <h1 class="text-2xl font-bold lg:text-3xl">
      {{ title || $t("transferTitle") }}
    </h1>

    <slot name="bank" />

    <dl class="mt-2">
      <pay-field v-if="bank" :label="$t('bank')" :value="bank" />
      <pay-field
        :label="$t('accountNumber')"
        :value="accountNumber"
        :copy="accountNumber"
        digits
      />
      <pay-field
        :label="$t('accountName')"
        :value="accountName"
        :copy="accountName"
      />
      <pay-field
        :label="$t('amount')"
        :value="`${price} VND`"
        :copy="amount"
      />
      <pay-field
        v-if="code"
        :label="$t('transferContent')"
        :value="code"
        :copy="code"
        :hint="$t('contentHint')"
        mark
      />
    </dl>

    <h2 class="mt-8 font-bold">{{ $t("noticeTitle") }}</h2>
    <ul class="mt-2 list-disc space-y-2 pl-5 text-muted marker:text-flame">
      <li>{{ $t("noticeContent") }}</li>
      <li>{{ $t("noticeLiability") }}</li>
      <li>{{ $t("noticeSupport") }}</li>
    </ul>

    <template v-if="qr || $scopedSlots.stand" #stand>
      <div class="mx-auto w-[300px] max-w-full rounded-2xl bg-white p-4 text-center lg:mx-0">
        <slot name="stand">
          <img :src="qr" :alt="$t('qrAlt', { amount: price })" class="w-full" />
          <p class="mt-3 text-sm font-semibold">{{ $t("scan") }}</p>
        </slot>
      </div>
    </template>
  </pay-shell>
</template>

<script>
import { formatPrice } from "~/utils/format";

export default {
  props: {
    total: { type: [Number, String], default: null },
    totalLabel: { type: String, default: null },
    title: { type: String, default: null },
    bank: { type: String, default: null },
    accountName: { type: String, default: null },
    accountNumber: { type: [String, Number], default: null },
    amount: { type: [Number, String], default: null },
    code: { type: String, default: null },
    qr: { type: String, default: null },
  },
  computed: {
    price() {
      return formatPrice(this.amount, this.$i18n.locale);
    },
  },
};
</script>

<style lang="scss">
.waiting-dot {
  position: relative;
  flex: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: theme("colors.ink");

  &::after {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: inherit;
    content: "";
    animation: waiting 2s ease-out infinite;
  }
}

@keyframes waiting {
  to {
    opacity: 0;
    transform: scale(2.6);
  }
}
</style>
