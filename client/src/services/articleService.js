import { api } from "@/lib/api";

export const likeArticle = (articleId) => api.post(`/${articleId}/like`);
export const unlikeArticle = (articleId) => api.delete(`/${articleId}/like`);
export const bookmarkArticle = (articleId) => api.post(`/${articleId}/bookmark`);
export const unbookmarkArticle = (articleId) => api.delete(`/${articleId}/bookmark`);

export const addComment = (articleId, comment) => api.post(`/${articleId}/comment`, comment);
export const deleteComment = (commentId) => api.delete(`/comment/${commentId}`);

export const createDraft = (article) => api.post("/article/drafts", article);
export const updateArticle = (articleId, article) => api.put(`/article/${articleId}`, article);
export const publishDraft = (articleId) => api.post(`/article/${articleId}/publish`);
export const deleteArticle = (articleId) => api.delete(`/article/${articleId}`);

export const followUser = (userId) => api.post(`/follow/${userId}/follow`);
export const unfollowUser = (userId) => api.delete(`/follow/${userId}/unfollow`);
export const blockUser = (userId) => api.post(`/user/${userId}/block`);
export const unblockUser = (userId) => api.delete(`/user/${userId}/block`);

// type: "article", "comment" or "user"
export const sendReport = (type, id, reason) => api.post("/report", { type, id, reason });
