import { eligibleStudents, profileDepartment, firstDepartment } from './studentProfileQuery.js';

export async function readAdminAnalytics(db) {
  const User = db.collection('users');
  const Cover = db.collection('covers');
  const Course = db.collection('courses');
  const Teacher = db.collection('teachers');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const firstDayOfWeek = new Date();
  firstDayOfWeek.setDate(firstDayOfWeek.getDate() - firstDayOfWeek.getDay());
  firstDayOfWeek.setHours(0, 0, 0, 0);

  const [
    totalStudents,
    activeStudents,
    suspendedStudents,
    totalTeachers,
    totalCourses,
    totalCovers,
    todayCovers,
    weekCovers,
    monthCovers,
    departments,
    coversByType,
    coversByDept,
    mostUsedTemplateAgg,
    dailyTrendAgg,
  ] = await Promise.all([
    User.countDocuments({ role: { $in: ['STUDENT', null] } }),
    User.countDocuments(eligibleStudents),
    User.countDocuments({ role: { $in: ['STUDENT', null] }, accountStatus: 'SUSPENDED' }),
    Teacher.countDocuments({ status: 'ACTIVE' }),
    Course.countDocuments(),
    Cover.countDocuments(),
    Cover.countDocuments({ createdAt: { $gte: today } }),
    Cover.countDocuments({ createdAt: { $gte: firstDayOfWeek } }),
    Cover.countDocuments({ createdAt: { $gte: firstDayOfMonth } }),
    User.aggregate([{ $match: { role: { $in: ['STUDENT', null] } } }, { $group: { _id: profileDepartment } }]).toArray(),
    Cover.aggregate([
      { $group: { _id: '$coverType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]).toArray(),
    Cover.aggregate([
      { $match: { userId: { $ne: null } } },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $project: { department: firstDepartment('$user.academicProfile.department', firstDepartment('$user.academicInfo.department', '$user.department')) } },
      { $match: { department: { $type: 'string', $ne: '' } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]).toArray(),
    Cover.aggregate([
      { $group: { _id: '$coverType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]).toArray(),
    // 30-Day Daily Cover Generation Trend
    Cover.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          covers: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]).toArray(),
  ]);

  const validDepartments = departments.filter(item => item._id);
  const mostUsedTemplate = mostUsedTemplateAgg[0]?._id || null;
  const mostActiveDept = coversByDept[0]?._id || null;

  // Fill missing 30-day dates with 0 for clean continuous LineChart
  const trendMap = new Map(dailyTrendAgg.map((item) => [item._id, item.covers]));
  const dailyTrend = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const displayDate = d.toLocaleDateString('en-GB', { month: 'short', day: '2-digit' });
    dailyTrend.push({
      date: dateStr,
      displayDate,
      covers: trendMap.get(dateStr) || 0,
    });
  }

  const overview = {
    totalStudents,
    activeStudents,
    suspendedStudents,
    totalTeachers,
    totalCourses,
    totalCovers,
    todayCovers,
    weekCovers,
    monthCovers,
    totalDepartments: validDepartments.length,
    mostUsedTemplate,
    mostActiveDept,
  };

  return {
    overview,
    kpi: overview,
    dailyTrend,
    coversByType,
    coversByDept,
    teachersByDept: await Teacher.aggregate([
      { $match: { status: 'ACTIVE' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]).toArray(),
    teachersByFaculty: await Teacher.aggregate([
      { $group: { _id: { $ifNull: ['$faculty', 'FSE'] }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]).toArray(),
  };
}
