// stores/blogStore.js
import { create } from "zustand";

const useBlogStore = create((set) => ({
  postId: null,
  setPostId: (id) => set({ postId: id }),
}));

export default useBlogStore;
