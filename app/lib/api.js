// lib/api.js
const API_BASE = "/api";

async function fetchWithAuth(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.error || `Request failed with status ${response.status}`,
    );
  }
  return response.json();
}

export const api = {
  // Posts
  getFeed: (cursor = null) => {
    const url = cursor ? `/posts?cursor=${cursor}` : "/posts";
    return fetchWithAuth(url);
  },
  createPost: (data) =>
    fetchWithAuth("/posts", { method: "POST", body: JSON.stringify(data) }),
  likePost: (postId) =>
    fetchWithAuth(`/posts/${postId}/like`, { method: "POST" }),
  unlikePost: (postId) =>
    fetchWithAuth(`/posts/${postId}/like`, { method: "DELETE" }),

  // Comments
  getComments: (postId) => fetchWithAuth(`/posts/${postId}/comments`),
  createComment: (postId, content, parentCommentId = null) =>
    fetchWithAuth(`/posts/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify({ content, parentCommentId }),
    }),

  // Saved Posts
  savePost: (postId) =>
    fetchWithAuth("/saved-posts", {
      method: "POST",
      body: JSON.stringify({ postId }),
    }),
  unsavePost: (postId) =>
    fetchWithAuth(`/saved-posts/${postId}`, { method: "DELETE" }),
  getSavedPosts: () => fetchWithAuth("/saved-posts"),

  // Search
  search: (query, filters) => {
    const params = new URLSearchParams({ q: query, ...filters }).toString();
    return fetchWithAuth(`/search?${params}`);
  },

  // User
  getUserProfile: (userId) => fetchWithAuth(`/users/${userId}`),
  updateUserProfile: (userId, data) =>
    fetchWithAuth(`/users/${userId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  followUser: (userId) =>
    fetchWithAuth(`/users/${userId}/follow`, { method: "POST" }),
  unfollowUser: (userId) =>
    fetchWithAuth(`/users/${userId}/follow`, { method: "DELETE" }),
  getFollowers: (userId) => fetchWithAuth(`/users/${userId}/followers`),
  getFollowing: (userId) => fetchWithAuth(`/users/${userId}/following`),

  // Notifications
  getNotifications: (limit = 20, offset = 0, unreadOnly = false) =>
    fetchWithAuth(
      `/notifications?limit=${limit}&offset=${offset}&unread=${unreadOnly}`,
    ),
  markNotificationsRead: (notificationIds = null) =>
    fetchWithAuth("/notifications/mark-read", {
      method: "PUT",
      body: JSON.stringify({ notificationIds }),
    }),

  // Reports
  reportContent: (data) =>
    fetchWithAuth("/reports", { method: "POST", body: JSON.stringify(data) }),

  getComments: (postId) => fetchWithAuth(`/posts/${postId}/comments`),
  createComment: (postId, content, parentCommentId = null) =>
    fetchWithAuth(`/posts/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify({ content, parentCommentId }),
    }),
  deleteComment: (commentId) =>
    fetchWithAuth(`/comments/${commentId}`, { method: "DELETE" }),

  voteQuestion: (postId, vote) =>
    fetchWithAuth(`/posts/${postId}/vote`, {
      method: "POST",
      body: JSON.stringify({ vote }),
    }),
  markQuestionSolved: (postId) =>
    fetchWithAuth(`/posts/${postId}/solved`, {
      method: "POST",
    }),

  votePoll: (postId, optionId) =>
    fetchWithAuth(`/polls/${postId}/vote`, {
      method: "POST",
      body: JSON.stringify({ optionId }),
    }),
  // lib/api.js
  updateUserProfile: (userId, data) =>
    fetchWithAuth(`/users/${userId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  followUser: (userId) =>
    fetchWithAuth(`/users/${userId}/follow`, { method: "POST" }),
  unfollowUser: (userId) =>
    fetchWithAuth(`/users/${userId}/follow`, { method: "DELETE" }),
  getUserPosts: (userId) => fetchWithAuth(`/posts?authorId=${userId}`), // we'll implement this endpoint
  getMe: () => fetchWithAuth("/auth/me"),
  getStats: () => fetchWithAuth("/admin/stats"),
  getReports: () => fetchWithAuth("/admin/reports"),
  getLogs: () => fetchWithAuth("/admin/logs"),
  getUsers: (search = "") => fetchWithAuth(`/admin/users?search=${search}`),
  getHidden: () => fetchWithAuth("/admin/hidden"),
  restoreItem: (targetType, targetId) =>
    fetchWithAuth("/admin/restore", {
      method: "POST",
      body: JSON.stringify({ targetType, targetId }),
    }),
  takeAction: (data) =>
    fetchWithAuth("/admin/actions", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  promoteUser: (userId) =>
    fetchWithAuth(`/admin/users/${userId}/promote`, {
      method: "POST",
    }),
  deletePost: (postId) =>
    fetchWithAuth(`/posts/${postId}`, { method: "DELETE" }),
};
