export const releaseVersion = '3.0';
export const releaseDate = '22 December 2026';

// Closing the release notes stores this key, so each release shows once.
export const releaseSeenKey = `iiuc_release_notes_${releaseVersion}`;
export const RELEASE_SEEN_EVENT = 'release-notes-seen';

export const releaseHeadline = 'A new look, and two new cover designs.';

// What changed in this release, in the order students will notice it.
export const releaseChanges = [
  {
    title: 'Editorial V2 covers',
    detail: 'A second design for Assignment and Lab Report covers, with a side spine, a large course code and the topic set as a headline. Choose it under “Design” on the Create page. Classic V1 is still there.',
    tag: 'Covers',
  },
  {
    title: 'A redesigned website',
    detail: 'New Home, Templates, Create, Features, Feedback and About pages, with a cleaner menu that also works on phones.',
    tag: 'Website',
  },
  {
    title: 'Real template previews',
    detail: 'The Templates page shows a full-size preview of every format. “Use this template” opens it in the editor.',
    tag: 'Templates',
  },
  {
    title: 'A better preview while you type',
    detail: 'Zoom the live preview, open it full size, and on phones use the bottom bar to jump to the preview or download.',
    tag: 'Create',
  },
  {
    title: 'A lighter student dashboard',
    detail: 'Your profile, cover counts, quick-start formats and recent covers on one simple page.',
    tag: 'Dashboard',
  },
  {
    title: 'Short status messages',
    detail: 'Downloads, sign-in and errors now show a short message that drops in at the top of the page.',
    tag: 'Website',
  },
  {
    title: 'Profile fixes and the CCE department',
    detail: 'Computer & Communication Engineering is now in the department list. Profile fields start empty instead of showing sample values, so only your own details fill in on your covers.',
    tag: 'Profile',
  },
];

export const earlierChanges = {
  version: '2.9',
  items: [
    'Share an assignment or lab cover with your class through one link.',
    'Cover dates appear day first, as DD/MM/YYYY.',
    'A short tour after sign-in, and feedback with a saved confirmation.',
  ],
};

// Default content for the admin “Broadcast” email composer.
export const releaseAnnouncement = {
  subject: `IIUC Cover Page ${releaseVersion} — A new look and Editorial V2 covers`,
  title: releaseHeadline,
  badge: `Version ${releaseVersion} · ${releaseDate}`,
  body: `Dear students,

IIUC Cover Page ${releaseVersion} is live.

Editorial V2 covers
Assignment and Lab Report covers now have a second design. It has a side spine, a large course code and the topic set as a headline. Choose “Editorial V2” under Design on the Create page. Classic V1 is still available.

A redesigned website
The Home, Templates, Create, Features, Feedback and About pages have a new, cleaner design that works well on phones. The Templates page shows a full preview of every format.

A lighter dashboard and clearer messages
Your dashboard now shows your profile, cover counts and recent covers on one page. Downloads, sign-in and errors show a short message at the top of the page.

CCE department
Computer & Communication Engineering has been added to the department list on your profile.

IIUC Cover Page Team`,
  ctaText: 'Create a cover',
  ctaUrl: 'https://iiuccoverpage.vercel.app/create',
};
