const getPagination = (page, limit) => {
  const p = page ? +page : 1;
  const l = limit ? +limit : 20;
  const offset = (p - 1) * l;
  return { limit: l, offset };
};

const getPagingData = (data, page, limit) => {
  const { count: total, rows } = data;
  const currentPage = page ? +page : 1;
  const totalPages = Math.ceil(total / limit);

  return { 
    data: rows, 
    pagination: { 
      total, 
      page: currentPage, 
      limit: +limit, 
      totalPages 
    } 
  };
};

module.exports = {
  getPagination,
  getPagingData,
};
