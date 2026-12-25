const toQuery = ({ page, limit }) => ({ limit, offset: (page - 1) * limit });

const sendPage = (res, { rows, count, nextCursor }, { page, limit }) => {
  if (count !== undefined) {
    res.set({ "X-Total-Count": count, "X-Total-Pages": Math.ceil(count / limit), "X-Page": page, "X-Limit": limit });
  }
  if (nextCursor) res.set("X-Next-Cursor", nextCursor);
  res.json(rows);
};

const PAGE_HEADERS = ["X-Total-Count", "X-Total-Pages", "X-Page", "X-Limit", "X-Next-Cursor"];

module.exports = { toQuery, sendPage, PAGE_HEADERS };
