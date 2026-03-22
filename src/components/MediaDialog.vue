<template>
  <v-dialog v-model="dialog" max-width="500" :overlay-opacity="0.8">
    <v-card color="secondary" dark>
      <v-img
        v-if="item.backdropUrl"
        :src="item.backdropUrl"
        :aspect-ratio="16 / 9"
      />

      <v-card-title class="text-h5 text-truncate d-block pb-0">
        {{ item.name || item.title }}
      </v-card-title>

      <v-card-text class="text-caption pt-2 pb-4">
        <v-chip
          v-for="({ text, icon, color }, index) in details"
          :key="index"
          label
          outlined
          small
          :color="color"
          class="mr-2"
        >
          <v-icon left>{{ icon }}</v-icon>
          {{ text }}
        </v-chip>
      </v-card-text>

      <v-card-text class="text-body-2">
        {{ item.overview }}
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>

        <v-btn color="white" text @click="close"> Close </v-btn>

        <v-btn
          v-if="isUsersList"
          color="red"
          depressed
          dark
          @click="removeFromList"
        >
          Remove
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import api from "@/api.js";
import { mapGetters } from "vuex";
import moment from "moment";

export default {
  data() {
    return {
      item: {
        genres: [],
        overview: "",
      },
      type: "movie",
      dialog: false,
    };
  },
  computed: {
    ...mapGetters(["isUsersList"]),
    rating() {
      return (this.item["vote_average"] / 2).toFixed(1);
    },
    releaseYear() {
      const date = this.item["first_air_date"] || this.item["release_date"];
      return date ? date.substring(0, 4) : null;
    },
    runtime() {
      if (this.type === "show") {
        const minutes = this.item["episode_run_time"]?.[0];
        if (!minutes) return null;
        const duration = moment.duration(minutes, "minutes");
        return `${duration.get("hours")}h ${duration.get("minutes")}m`;
      } else {
        if (!this.item.runtime) return null;
        const duration = moment.duration(this.item.runtime, "minutes");
        return `${duration.get("hours")}h ${duration.get("minutes")}m`;
      }
    },
    details() {
      const chips = [];
      if (this.item["vote_average"]) {
        chips.push({ text: this.rating, icon: "mdi-star", color: "amber" });
      }
      if (this.releaseYear) {
        chips.push({ text: this.releaseYear, icon: "mdi-calendar" });
      }
      if (this.runtime) {
        chips.push({ text: this.runtime, icon: "mdi-clock-outline" });
      }
      return chips;
    },
  },
  methods: {
    close() {
      this.dialog = false;
    },
    removeFromList() {
      this.$root.$emit("remove-item", { id: this.item.id, type: this.type });
      this.close();
    },
  },
  created() {
    this.$root.$on("item-clicked", async ({ id, type }) => {
      this.type = type;
      this.item = type === "show"
        ? await api.getShow(id)
        : await api.getMovie(id);
      this.dialog = true;
    });
  },
};
</script>
<style>
.v-chip:hover::before {
  opacity: 0 !important;
}
</style>
