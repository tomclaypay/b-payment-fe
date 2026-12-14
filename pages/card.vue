<template>
  <pay-shell v-if="!order" />
  <pay-shell v-else :amount="order.amount" :label="$t('amount')">
    <template #summary>
      <OrderInfo :order="order" />
    </template>

    <Final v-if="order.status !== 'PENDING'" :result="order" />
    <template v-else>
      <h1 class="text-2xl font-bold lg:text-3xl">{{ $t("cardTitle") }}</h1>
      <p class="mt-2 text-muted">{{ $t("cardIntro") }}</p>

      <el-form
        ref="form"
        :model="form"
        :rules="rules"
        :validate-on-rule-change="false"
        label-position="top"
        hide-required-asterisk
        autocomplete="off"
        class="mt-8"
        @submit.native.prevent="beforeSubmit"
      >
        <fieldset class="mb-6">
          <legend class="mb-2 font-semibold">{{ $t("cardType") }}</legend>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label v-for="method in methods" :key="method.name">
              <input
                v-model="form.paymentMethodCode"
                type="radio"
                name="paymentMethodCode"
                :value="method.name"
                class="peer sr-only"
              />
              <img
                :src="method.logo"
                :alt="method.label"
                class="w-full cursor-pointer rounded-lg border-2 border-ink/15 bg-white py-1 hover:border-ink/40 peer-checked:border-ink peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
              />
            </label>
          </div>
        </fieldset>

        <el-form-item prop="fullname" :label="$t('fullname')">
          <el-input
            id="fullname"
            v-model="form.fullname"
            clearable
            autocomplete="off"
          />
        </el-form-item>
        <el-form-item prop="mobile" :label="$t('mobile')">
          <el-input
            id="mobile"
            v-model="form.mobile"
            type="tel"
            autocomplete="off"
            clearable
          />
        </el-form-item>
        <el-form-item prop="email" :label="$t('email')">
          <el-input
            id="email"
            v-model="form.email"
            type="email"
            autocomplete="off"
            clearable
          />
        </el-form-item>
        <el-form-item prop="address" :label="$t('address')">
          <el-input
            id="address"
            v-model="form.address"
            autocomplete="off"
            clearable
          />
        </el-form-item>
        <button
          v-loading="isLoading"
          type="submit"
          class="button mt-4 w-full"
          :disabled="isLoading"
        >
          {{ $t("pay") }}
        </button>
      </el-form>
    </template>
  </pay-shell>
</template>

<script>
import Final from "~/components/visa/Final";
import OrderInfo from "~/components/visa/OrderInfo";
import { rsaEncrypt } from "~/utils/crypto";
import { methods } from "~/constants";

const patternPhone = /([0-9. -+]{8,15})/;
const patternEmail =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

export default {
  components: { Final, OrderInfo },
  data() {
    return {
      order: null,
      isLoading: false,
      form: {
        fullname: null,
        mobile: null,
        email: null,
        address: null,
        paymentMethodCode: methods[0].name,
      },
    };
  },
  computed: {
    methods() {
      return methods;
    },
    rules() {
      const matches = (pattern, required, invalid) => (rule, value, callback) => {
        if (!value) callback(new Error(required));
        else if (!pattern.test(value)) callback(new Error(invalid));
        else callback();
      };
      return {
        fullname: { required: true, message: this.$t("fullnameRequired") },
        mobile: [
          {
            validator: matches(
              patternPhone,
              this.$t("mobileRequired"),
              this.$t("mobileInvalid")
            ),
            trigger: "blur",
          },
        ],
        email: [
          {
            validator: matches(
              patternEmail,
              this.$t("emailRequired"),
              this.$t("emailInvalid")
            ),
            trigger: "blur",
          },
        ],
        address: { required: true, message: this.$t("addressRequired") },
      };
    },
  },
  watch: {
    // Errors already on screen have to change language too.
    async "$i18n.locale"() {
      await this.$nextTick();
      (this.$refs.form?.fields || [])
        .filter((field) => field.validateState === "error")
        .forEach((field) => field.validate(""));
    },
  },
  mounted() {
    this.loadOrder();
  },
  methods: {
    async loadOrder() {
      try {
        const { data } = await this.$axios.post(
          "/card/deposits/load-order-info",
          {
            data: encodeURIComponent(this.$route.query.order),
          }
        );
        if (data) {
          this.order = data;
          if (data?.cardTx?.checkoutUrl)
            window.location = data?.cardTx?.checkoutUrl;

          if (data?.cardTx?.paymentMethodCode)
            this.form.paymentMethodCode = data.cardTx.paymentMethodCode;
        }
      } catch (e) {
        this.showError(e);
        this.$nuxt.error({ statusCode: 404 });
      }
    },
    showError(e) {
      if (e.response?.data?.message) {
        this.$notify.error({
          title: this.$t("alertTitle"),
          message: e.response.data.message,
          duration: 3000,
        });
      }
    },
    beforeSubmit() {
      if (!this.isLoading) {
        this.$refs.form.validate((valid) => {
          if (valid) {
            this.isLoading = true;
            this.onSubmit();
          } else {
            return false;
          }
        });
      }
    },
    async onSubmit() {
      try {
        const params = {
          data: rsaEncrypt(process.env.publicKey, {
            ...this.form,
            hashId: this.$route.query.order,
          }),
        };
        const { data } = await this.$axios.post(
          "card/deposits/create-order",
          params
        );
        if (data && data.checkoutUrl) {
          window.location = data.checkoutUrl;
        }
        this.isLoading = false;
      } catch (e) {
        this.isLoading = false;
        this.showError(e);
      }
    },
  },
};
</script>
