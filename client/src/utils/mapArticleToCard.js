const mapArticleToCard = (a) => ({
  id: a.id,
  title: a.title,
  excerpt: a.excerpt,
  author: {
    id: a.author.id,
    name: a.author.name,
    username: a.author.username,
    avatar: a.author.avatar,
    isFollowed: a.author.isFollowed,
  },
  publishedAt: a.publishedAt || a.createdAt,
  readTime: a.readTime,
  tags: a.tags || [],
  visibility: a.visibility,
  likes: a.totalLikes,
  comments: a.totalComments,
  image: a.thumbnail,
  isLiked: a.isLiked,
  isBookmarked: a.isBookmarked,
});

export default mapArticleToCard;
