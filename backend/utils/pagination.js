const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Reads page, perPage, filter and status from the query string
const readListQuery = (query) => {
  const page = Math.max(parseInt(query.page) || 1, 1);
  const perPage = Math.min(Math.max(parseInt(query.perPage) || 10, 1), 100);
  return {
    page,
    perPage,
    skip: (page - 1) * perPage,
    search: { $regex: escapeRegex(String(query.filter || "")), $options: "i" },
    status: query.status ? String(query.status) : "",
  };
};

const countPages = (total, perPage) => Math.ceil(total / perPage) || 1;

module.exports = { readListQuery, countPages };
