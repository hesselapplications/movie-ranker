<template>
  <v-combobox
    v-model="selectedItem"
    :placeholder="placeholder"
    :search-input.sync="query"
    :loading="loading"
    :items="items"
    :item-text="getItemText"
    prepend-inner-icon="mdi-magnify"
    @update:search-input="search"
    no-filter
    hide-no-data
    hide-selected
    hide-details
    return-object
    solo
    light
    flat
    dense
    @input="itemSelected"
  >
    <template v-slot:append>
      <span><!-- Dummy content so nothing shows --></span>
    </template>
  </v-combobox>
</template>

<script>
import _ from "lodash";
import api from "@/api.js";

export default {
  props: {
    excludedIds: Set,
    type: {
      type: String,
      default: "movie"
    }
  },
  data() {
    return {
      selectedItem: null,
      query: null,
      loading: false,
      items: [],
    };
  },
  computed: {
    placeholder() {
      return this.type === "show" ? "Search TV shows..." : "Search movies...";
    }
  },
  methods: {
    getItemText(item) {
      return item.name || item.title || "";
    },
    search: _.debounce(async function () {
      if (!this.query) return;
      const selectedName = this.selectedItem?.name || this.selectedItem?.title;
      if (this.query === selectedName) return;

      const today = new Date().toISOString().slice(0, 10);
      const dateField = this.type === "show" ? "first_air_date" : "release_date";

      this.loading = true;
      const searchFn = this.type === "show" ? api.searchShows : api.searchMovies;
      const { results } = await searchFn.call(api, this.query.toLowerCase());
      this.items = results
        .filter((result) => !this.excludedIds.has(result.id))
        .filter((result) => result["poster_path"] != null)
        .filter((result) => result[dateField] <= today);
      this.loading = false;
    }, 300),

    itemSelected(item) {
      if (!item || typeof item != "object") return;
      this.$root.$emit("item-selected", { id: item.id, type: this.type });
      this.$nextTick(() => {
        this.query = null;
        this.selectedItem = null;
        this.items = [];
      });
    },
  },
};
</script>

<style>
.v-select.v-select--is-menu-active .v-input__icon--append .v-icon {
  transform: none !important;
}
</style>
