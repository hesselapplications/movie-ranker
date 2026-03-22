<template>
  <div>
    <!-- MEDIA GRID -->
    <draggable
      v-if="model.length > 0"
      v-model="model"
      v-bind="draggableOptions"
    >
      <v-col
        xl="1"
        md="2"
        sm="3"
        cols="4"
        class="media-item"
        v-for="(id, index) in model"
        :key="id"
      >
        <media-card
          :id="id"
          :rank="index + 1"
          :draggable="draggable"
          :type="type"
          @click="itemClicked(id)"
        />
      </v-col>
    </draggable>

    <!-- EMPTY STATE -->
    <v-row v-else justify="center" align="center">
      <v-col cols="auto" class="my-16 text-center">
        <v-avatar color="primary" size="150">
          <v-icon dark size="100">{{ emptyIcon }}</v-icon>
        </v-avatar>
        <div class="white--text text-h4 mt-8">{{ emptyText }}</div>
        <div class="white--text text-body-2">Search to add one</div>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import MediaCard from "@/components/MediaCard.vue";
import draggable from "vuedraggable";
import vmodel from "@/mixins/vmodel.js";

export default {
  mixins: [vmodel],
  components: {
    draggable,
    MediaCard,
  },
  props: {
    draggable: Boolean,
    type: {
      type: String,
      default: "movie"
    }
  },
  computed: {
    draggableOptions() {
      return {
        tag: "div",
        class: "row row--dense",
        delay: 100,
        delayOnTouchOnly: true,
        animation: 300,
        disabled: !this.draggable
      };
    },
    emptyIcon() {
      return this.type === "show" ? "mdi-television" : "mdi-video-vintage";
    },
    emptyText() {
      return this.type === "show" ? "No TV shows here" : "No movies here";
    }
  },
  methods: {
    itemClicked(id) {
      this.$root.$emit("item-clicked", { id, type: this.type });
    },
  },
};
</script>
