import { CalendarDays, Compass, Link2 } from 'lucide-react';

export const releaseVersion = '2.9.1';

export const releaseAnnouncement = {
  subject: `IIUC Cover Page ${releaseVersion} — Share a cover with your class`,
  title: 'One cover link for your whole class',
  badge: `Version ${releaseVersion} · 10 December 2026`,
  body: `Dear students,

When everyone has the same assignment or lab report, one classmate can now prepare the cover and share it with the rest of the class.

Class cover links
Enter the course, teacher and submission details, then choose “Share with class.” Send the short link to your classmates so each person can add their own name and student ID before downloading. In apps that support link previews, the course and submission date appear alongside the link.

Day-first dates
Cover previews and PDF downloads now use DD/MM/YYYY. For example, 10/12/2026 means 10 December 2026.

A short tour after sign-in
A three-step tour starts each time you sign in. It shows you the dashboard, cover editor and feedback page. You can skip it or open “Student tour” from your dashboard whenever you need it.

Feedback and release notes
Use Feedback to report a problem or suggest a change. You’ll see a confirmation when your report is saved. If sending is interrupted, your text stays in the form so you can retry. Open the notification bell to see the latest changes in the redesigned release panel.

Student email announcements
You may also receive website updates by email. Some announcements go to all students, while others go to a particular department or a selected group.

IIUC Cover Page Team`,
  ctaText: 'Create a cover',
  ctaUrl: 'https://iiuccoverpage.vercel.app/create',
};

export const feedbackUpdate = {
  title: 'Know when your report arrives',
  detail: 'Send a bug report or suggestion from the feedback page. You’ll see a confirmation once your report is saved. If delivery is interrupted, your text stays in the form so you can try again.',
};

export const recentUpdates = [
  { icon: Link2, title: 'Class cover links', detail: 'Share an assignment or lab cover. Classmates can fill in their own details.' },
  { icon: CalendarDays, title: 'Day-first dates', detail: 'Previews and PDF downloads show cover dates as DD/MM/YYYY.' },
  { icon: Compass, title: 'Student tour', detail: 'Each time you sign in, take a short tour of the dashboard, cover editor, and feedback page.' },
];
