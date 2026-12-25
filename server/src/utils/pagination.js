const toQuery = ({ page, limit }) => ({ limit, offset: (page - 1) * limit });

const sendPage = (res, { rows, count }, { page, limit }) =>
  res
    .set({ "X-Total-Count": count, "X-Total-Pages": Math.ceil(count / limit), "X-Page": page, "X-Limit": limit })
    .json(rows);

const PAGE_HEADERS = ["X-Total-Count", "X-Total-Pages", "X-Page", "X-Limit"];

module.exports = { toQuery, sendPage, PAGE_HEADERS };
