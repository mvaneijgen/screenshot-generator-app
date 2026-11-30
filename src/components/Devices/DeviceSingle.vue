<template>
  <li class="item" :data-selected="selected">
    <button
      type="button"
      class="preset-toggle"
      :aria-label="item.deviceName"
      :aria-pressed="selected"
      @click="toggle"
    ></button>
    <div class="inner">
      <h3>{{item.deviceName}}</h3>
      <ul class=" meta">
        <li>{{item.width}} x {{item.height}}</li>
        <li><span>Scale factor:</span> {{item.deviceScaleFactor}}</li>
        <li><span>Touch:</span> <template v-if="item.touch">YES</template><template v-else>NO</template></li>
      </ul>
    </div>
    <IconBase width="30" height="30" icon-name="tablet">
      <IconPhone v-if="item.type === 'phone'" />
      <IconPhoneAlt v-if="item.type === 'phoneAlt'" />
      <IconTablet v-if="item.type === 'tablet'" />
      <IconLaptop v-if="item.type === 'laptop'" />
      <IconDesktop v-if="item.type === 'desktop'" />
    </IconBase>
  </li>
</template>

<script>
import IconBase from "@/components/Icons/IconBase.vue";
import IconPhone from "@/components/Icons/IconPhone.vue";
import IconPhoneAlt from "@/components/Icons/IconPhoneAlt.vue";
import IconTablet from "@/components/Icons/IconTablet.vue";
import IconLaptop from "@/components/Icons/IconLaptop.vue";
import IconDesktop from "@/components/Icons/IconDesktop.vue";

export default {
  props: ["item"],
  name: "Devices",
  components: {
    IconBase,
    IconPhone,
    IconPhoneAlt,
    IconTablet,
    IconLaptop,
    IconDesktop,
  },
  computed: {
    selected() {
      return this.$store.getters.getSelectedDevices.some(device => device.deviceName === this.item.deviceName);
    },
  },
  methods: {
    toggle() {
      this.$store.commit(this.selected ? "REMOVE_SELECTED_DEVICES" : "ADD_SELECTED_DEVICES", this.item);
    },
  },
};
</script>
<style lang="scss" scoped>
@import "@/assets/scss/_variables.scss";
.item {
  position: relative;
  color: $brand-three;
  background-color: $brand-dark;
  box-shadow: 0 0 40px 0 rgba(#000, 0.2);
  padding: $base-margin;
  @include media-breakpoint-up(lg) {
    padding: $base-margin * 2;
  }
  overflow: hidden;
  min-height: 110px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  transition: transform;
  transition-duration: 300ms;
  transition-timing-function: ease;
  svg {
    * {
      fill: $brand-three;
    }
  }
  &[data-selected="true"] {
    background-color: $brand-one;
    color: $brand-light;
    transform: scale(1) !important;
    svg {
      * {
        fill: $brand-light;
      }
    }
  }
  &:focus-within {
    outline: 2px solid $brand-two;
  }
  &:hover {
    transform: scale(1.05);
  }
}

.preset-toggle {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: transparent;
  border: 0;
  transform: none;
}
ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
h3 {
  margin-bottom: 0;
  font-size: 19px;
}
.meta {
  font-size: 16px;
  li {
    span {
      text-transform: uppercase;
      font-size: 0.8em;
    }
  }
}
</style>