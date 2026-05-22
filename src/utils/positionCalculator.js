const calculatePositions = (results) => {
  // Sort results by averageScore descending
  const sortedResults = [...results].sort((a, b) => b.averageScore - a.averageScore);

  let currentPosition = 1;
  for (let i = 0; i < sortedResults.length; i++) {
    // If it's not the first student and they have the same average as the previous student, they get the same position
    if (i > 0 && sortedResults[i].averageScore === sortedResults[i - 1].averageScore) {
      sortedResults[i].position = sortedResults[i - 1].position;
    } else {
      sortedResults[i].position = i + 1;
    }
  }

  return sortedResults;
};

module.exports = {
  calculatePositions,
};
