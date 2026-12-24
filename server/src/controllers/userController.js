const { User, Article, Like, Follow } = require("../models");
const { Op } = require("sequelize");
const moment = require("moment");
const getReadTime = require("../utils/getReadTime");
const sendServerError = require("../utils/sendServerError");
const { isListed } = require("../utils/articleVisibility");

exports.getProfile = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id; // use ID from params or current user
    console.log("Fetching profile for user ID:", userId);

    const user = await User.findByPk(userId, {
      attributes: ["id", "username", "name", "bio", "avatar", "location", "joinDate", "createdAt", "website"],
      include: [
      {
        model: Article,
        as: "articles",
        include: [
          {
            model: User,
            as: "likers",
            attributes: ["id"]
          },
          {
            model: User,
            as: "author",
            attributes: ["id", "username", "name", "avatar"],
          },
        ]
      },
      {
        model: User,
        as: "followers",
        attributes: ["id"]
      },
      {
        model: User,
        as: "following",
        attributes: ["id"]
      }
    ]
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    // Other people see only public articles, in the list and in the totals.
    const articles = user.id === req.user.id ? user.articles : user.articles.filter(isListed);

    const userJSON = user.toJSON();

    userJSON.articles = articles.map((article) => article.toJSON());
    userJSON.totalArticles = articles.length;
    userJSON.totalLikes = articles.reduce((sum, article) => sum + article.likers.length, 0); 
    userJSON.followers = user.followers.length;
    userJSON.following = user.following.length;
    userJSON.joinDate = moment(userJSON.joinDate ?? userJSON.createdAt).format("MMMM YYYY");
    userJSON.isFollowed = user.followers.some(follower => follower.id === req.user.id);
    userJSON.articles.forEach(article => {
      article.readTime = getReadTime(article.content);
      delete article.likers;
      delete article.bookmarkers;
    });
    res.json(userJSON);

  } catch (error) {
    sendServerError(res, "Error fetching profile", error);
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const userId = req.user.id; // use ID from params or current user
    console.log("Fetching profile for user ID:", userId);

    const user = await User.findByPk(userId, {
      attributes: ["id", "username", "name", "bio", "avatar", "location", "joinDate", "createdAt", "website"],
      include: [
      {
        model: Article,
        as: "articles",
        include: [
          {
            model: User,
            as: "likers",
            attributes: ["id"]
          },
          {
            model: User,
            as: "author",
            attributes: ["id", "username", "name", "avatar"],
          },
        ]
      },
      {
        model: User,
        as: "followers",
        attributes: ["id"]
      },
      {
        model: User,
        as: "following",
        attributes: ["id"]
      }
    ]
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    const userJSON = user.toJSON();

    userJSON.totalArticles = user.articles.length;
    userJSON.totalLikes = user.articles.reduce((sum, article) => sum + article.likers.length, 0); 
    userJSON.followers = user.followers.length;
    userJSON.following = user.following.length;
    userJSON.joinDate = moment(userJSON.joinDate ?? userJSON.createdAt).format("MMMM YYYY");

    userJSON.articles.forEach(article => {
      article.readTime = getReadTime(article.content);
      delete article.likers;
      delete article.bookmarkers; // remove only if present
    });
    res.json(userJSON);

  } catch (error) {
    sendServerError(res, "Error fetching profile", error);
  }
};


// Update profile
exports.updateProfile = async (req, res) => {
  const { username, name, bio, avatar, location, website } = req.body;
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.username = username ?? user.username;
    user.name = name ?? user.name;
    user.bio = bio ?? user.bio;
    user.avatar = avatar ?? user.avatar;
    user.location = location ?? user.location;
    user.website = website ?? user.website;

    await user.save();
    res.json({ user });
  } catch (err) {
    sendServerError(res, "Update failed", err);
  }
};
