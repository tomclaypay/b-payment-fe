<template>
  <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
    <dt>{{ $t("reference") }}</dt>
    <dd class="break-words font-semibold">{{ order.ref }}</dd>
    <dt>{{ $t("description") }}</dt>
    <dd class="break-words font-semibold">{{ order.code }}</dd>
  </dl>
</template>

<script>
export default {
  props: {
    order: {
      type: Object,
      required: true,
    },
  },
};
</script>
