export const eligibleStudents = { role: { $in: ['STUDENT', null] }, accountStatus: { $in: ['ACTIVE', null] } };

export function firstDepartment(field, fallback) {
  return { $cond: [{ $ne: [{ $ifNull: [field, ''] }, ''] }, field, fallback] };
}
export const profileDepartment = firstDepartment('$academicProfile.department', firstDepartment('$academicInfo.department', '$department'));
