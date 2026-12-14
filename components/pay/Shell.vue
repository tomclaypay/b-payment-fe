<template>
  <main class="pay">
    <div class="pay__sum">
      <template v-if="amount != null">
        <p class="text-lg font-medium">{{ label }}</p>
        <p class="pay__amount">
          {{ amount | formatPrice($i18n.locale) }}
          <small v-if="currency">{{ currency }}</small>
        </p>
        <slot name="summary" />
      </template>
    </div>

    <div class="pay__main">
      <div class="mx-auto w-full max-w-[560px] lg:mx-0">
        <slot>
          <p role="status" class="text-lg text-muted">{{ $t("loading") }}</p>
        </slot>
      </div>
    </div>

    <div v-if="$scopedSlots.stand" class="pay__stand">
      <slot name="stand" />
    </div>
  </main>
</template>

<script>
import { formatPrice } from "~/utils/format";

// The blue panel says what is being paid; the white side is where the payer acts.
// Phones get amount, details, then QR: nobody can scan their own screen.
export default {
  filters: { formatPrice },
  props: {
    amount: { type: [Number, String], default: null },
    label: { type: String, default: null },
    currency: { type: String, default: null },
  },
};
</script>

<style lang="scss">
.pay {
  display: grid;
  grid-template: auto 1fr auto / minmax(0, 1fr);
  min-height: 100vh;

  // Blue panel artwork: the logo's flame, blown up and cropped.
  &::before {
    content: "";
    grid-area: 1 / 1;
    background: theme("colors.flame") url("~/assets/images/flame.svg") no-repeat
      right -40px top -60px / auto 420px;
  }

  &__sum {
    grid-area: 1 / 1;
    padding: 88px 20px 28px;
  }

  &__amount {
    margin: 4px 0 12px;
    font-size: clamp(2rem, 1.2rem + 4.6vw, 4rem); // fits billions at 320px
    font-weight: 800;
    line-height: 1.1;
    letter-spacing: -0.03em;

    small {
      font-size: 0.4em;
      font-weight: 700;
      letter-spacing: 0;
    }
  }

  &__main {
    grid-area: 2 / 1;
    padding: 32px 20px 40px;
  }

  &__stand {
    grid-area: 3 / 1;
    padding: 32px 20px 40px;
    background: theme("colors.flame");
  }
}

@media (min-width: 1024px) {
  .pay {
    grid-template: auto 1fr / minmax(420px, 42%) 1fr;

    &::before {
      grid-area: 1 / 1 / 3 / 2;
      background-position: right -190px bottom -110px;
      background-size: auto 900px;
    }

    &__sum {
      padding: 120px 40px 28px;
    }

    &__amount {
      font-size: min(4.4vw, 4rem);
    }

    &__main {
      grid-area: 1 / 2 / 3 / 3;
      padding: 120px 40px 56px 72px;
    }

    &__stand {
      grid-area: 2 / 1;
      padding: 0 40px 56px;
      background: none;
    }
  }
}
</style>
