import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    user: null,
    list: null
  },
  mutations: {
    setUser(state, user) {
      state.user = user;
    },
    setList(state, list) {
      state.list = list;
    }
  },
  getters: {
    isUsersList: state => {
      return state.user && state.list && state.list.userId == state.user.uid;
    }
  }
})
