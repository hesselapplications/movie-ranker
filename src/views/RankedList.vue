<template>
  <div>
    <!-- NAVIGATION -->
    <navigation>
      <!-- SEARCH -->
      <v-fade-transition>
        <media-search
          v-if="isUsersList && list"
          class="mr-4"
          :type="activeTab === 'shows' ? 'show' : 'movie'"
          :excluded-ids="activeExcludedIds"
        />
      </v-fade-transition>
      <!-- TABS -->
      <template v-slot:extension>
        <v-tabs v-model="tabIndex" fixed-tabs>
          <v-tabs-slider color="primary"></v-tabs-slider>
          <v-tab>Movies</v-tab>
          <v-tab>TV Shows</v-tab>
        </v-tabs>
      </template>
    </navigation>

    <v-container v-if="list">
      <v-row justify="center" class="px-2">
        <v-col>

          <!-- LOADING -->
          <div v-if="loading" class="d-flex align-center justify-center py-16">
            <v-progress-circular
              indeterminate
              color="primary"
            ></v-progress-circular>
          </div>

          <!-- MEDIA GRID -->
          <media-grid
            v-else
            class="mt-2 mb-16"
            v-model="activeIds"
            :draggable="draggable"
            :type="activeTab === 'shows' ? 'show' : 'movie'"
          />

          <!-- MEDIA DIALOG -->
          <media-dialog />
        </v-col>
      </v-row>
    </v-container>

    <!-- ATTRIBUTION -->
    <attribution class="mt-4" />
  </div>
</template>

<script>
import MediaGrid from "@/components/MediaGrid.vue";
import MediaSearch from "@/components/MediaSearch.vue";
import Attribution from "@/components/Attribution.vue";
import MediaDialog from "@/components/MediaDialog.vue";
import api from "@/api.js";
import { mapGetters } from "vuex";
import Navigation from "@/components/Navigation.vue";

export default {
  components: {
    MediaGrid,
    MediaSearch,
    Attribution,
    MediaDialog,
    Navigation,
  },
  props: {
    listId: String,
  },
  data() {
    return {
      list: null,
      loading: true,
      tabIndex: 0,
    };
  },
  watch: {
    list: {
      deep: true,
      handler(newList, oldList) {
        if (newList && oldList) {
          api.updateList(newList);
        }
      },
    },
  },
  computed: {
    ...mapGetters(["isUsersList"]),
    activeTab() {
      return this.tabIndex === 1 ? "shows" : "movies";
    },
    activeIds: {
      get() {
        if (!this.list) return [];
        return this.activeTab === "shows"
          ? this.list.showIds
          : this.list.movieIds;
      },
      set(ids) {
        if (!this.list) return;
        if (this.activeTab === "shows") {
          this.list.showIds = ids;
        } else {
          this.list.movieIds = ids;
        }
      }
    },
    activeExcludedIds() {
      if (!this.list) return new Set();
      return this.activeTab === "shows"
        ? new Set(this.list.showIds)
        : new Set(this.list.movieIds);
    },
    draggable() {
      if (this.list) {
        const ids = this.activeTab === "shows"
          ? this.list.showIds
          : this.list.movieIds;
        return ids.length > 1 && this.isUsersList;
      } else {
        return false;
      }
    },
  },
  async created() {
    this.$root.$on("item-selected", ({ id, type }) => {
      if (type === "show") {
        this.list.showIds.unshift(id);
      } else {
        this.list.movieIds.unshift(id);
      }
    });

    this.$root.$on("remove-item", ({ id, type }) => {
      const arr = type === "show" ? this.list.showIds : this.list.movieIds;
      const index = arr.indexOf(id);
      arr.splice(index, 1);
    });

    const list = await api.getList(this.listId);
    if (list) {
      this.list = list;
      this.$store.commit("setList", list);
      this.loading = false;
    } else {
      this.$router.push("/lists/not-found");
    }
  },
};
</script>
