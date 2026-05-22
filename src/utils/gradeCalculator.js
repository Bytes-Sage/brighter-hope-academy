const calculateGrade = (score) => {
  if (score >= 75) return { grade: 'A1', remark: 'Excellent' };
  if (score >= 70) return { grade: 'B2', remark: 'Very Good' };
  if (score >= 65) return { grade: 'B3', remark: 'Good' };
  if (score >= 60) return { grade: 'C4', remark: 'Credit' };
  if (score >= 55) return { grade: 'C5', remark: 'Credit' };
  if (score >= 50) return { grade: 'C6', remark: 'Credit' };
  if (score >= 45) return { grade: 'D7', remark: 'Pass' };
  if (score >= 40) return { grade: 'E8', remark: 'Pass' };
  return { grade: 'F9', remark: 'Fail' };
};

const getTeacherRemark = (average) => {
  if (average >= 85) return "Excellent performance, keep it up";
  if (average >= 70) return "Very good performance";
  if (average >= 55) return "Good performance, room for improvement";
  if (average >= 40) return "Fair performance, needs to work harder";
  return "Poor performance, needs serious attention";
};

const getPrincipalRemark = (average) => {
  if (average >= 85) return "An outstanding result, highly commendable";
  if (average >= 70) return "A very impressive performance, well done";
  if (average >= 55) return "A satisfactory performance, but you can do better";
  if (average >= 40) return "A pass, however more effort is required";
  return "A poor result, you must repeat the class or seek help";
};

module.exports = {
  calculateGrade,
  getTeacherRemark,
  getPrincipalRemark,
};
