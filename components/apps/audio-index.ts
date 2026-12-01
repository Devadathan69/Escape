export interface Reel {
  url: string
  duration: number
  wave: number[]
  starts: number[]
  captions: string[]
}
export const recordings: Record<string, Reel> = {
  'line-check': {
    url: '/assets/apps/voice/line-check.mp3',
    duration: 10.11,
    wave: [
      3, 3, 3, 100, 100, 100, 100, 100, 51, 90, 85, 58, 93, 61, 91, 44, 3, 3, 3, 3, 3, 96, 100, 100, 100, 87, 13,
      60, 70, 21, 4, 3, 3, 3, 3, 3, 3, 3, 3, 41, 99, 100, 100, 76, 100, 100, 100, 98, 11, 60, 77, 54, 78, 69, 8,
      58, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 15, 100, 100, 80, 78, 100, 58, 55, 70, 18, 3, 3, 3, 3,
    ],
    starts: [0, 2.2, 4.4, 8.2],
    captions: [
      'Reading room to archive desk.',
      'The rain has stopped.',
      'I am returning the spare key to its hook.',
      'End of line check.',
    ],
  },
  c02a07: {
    url: '/assets/apps/voice/c02a07.mp3',
    duration: 13.59,
    wave: [
      3, 7, 61, 14, 43, 30, 11, 58, 41, 48, 56, 27, 32, 30, 3, 3, 3, 3, 3, 4, 66, 47, 67, 46, 43, 40, 41, 36, 41,
      53, 40, 20, 54, 51, 10, 3, 3, 59, 35, 19, 10, 6, 3, 3, 3, 58, 36, 19, 10, 6, 3, 3, 3, 3, 3, 3, 16, 60, 64,
      30, 33, 44, 35, 30, 48, 27, 26, 46, 33, 15, 8, 57, 11, 58, 38, 46, 28, 30, 36, 44, 10, 3, 3, 3,
    ],
    starts: [0, 3, 6, 9],
    captions: [
      "I've passed under the iron fish.",
      'Four green tiles missing from its tail.',
      '[Two ferry chimes under an awning.]',
      "I'll get back to Eastgate on foot. Don't wait on the platform.",
    ],
  },
  c06a03: {
    url: '/assets/apps/voice/c06a03.mp3',
    duration: 25.13,
    wave: [
      4, 5, 5, 3, 4, 5, 38, 35, 12, 19, 5, 3, 4, 6, 5, 3, 4, 6, 4, 3, 5, 5, 4, 3, 5, 5, 4, 3, 5, 5, 4, 3, 5, 5, 3,
      4, 34, 39, 13, 6, 58, 82, 80, 4, 5, 5, 17, 17, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
      3, 3, 3, 3, 3, 3, 3, 25, 44, 14, 5, 15, 15, 13, 3,
    ],
    starts: [2, 11, 14, 23],
    captions: [
      'First bell. A tray touches wood.',
      'Second bell. Clerk: “Cup received.”',
      'Two taps from the tray. Running water stops.',
      'Third bell. The door opens.',
    ],
  },
  c09a11: {
    url: '/assets/apps/voice/c09a11.mp3',
    duration: 16.84,
    wave: [
      3, 53, 56, 100, 44, 100, 59, 72, 51, 52, 58, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 64, 13, 6, 11, 16, 19, 10, 12, 54,
      41, 33, 30, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 66, 100, 72, 58, 56, 75, 27, 66, 66, 3, 3, 3, 3, 3, 11,
      16, 19, 18, 14, 8, 3, 39, 39, 45, 23, 45, 50, 45, 19, 49, 30, 39, 35, 29, 51, 23, 3, 3,
    ],
    starts: [0, 4, 9, 12],
    captions: [
      'What should the printed copy keep?',
      'Keep the [dropout] in the account.',
      'What comes off the public copy?',
      '[Dropout] comes off. They did not volunteer to be found.',
    ],
  },
  c09a12: {
    url: '/assets/apps/voice/c09a12.mp3',
    duration: 17.66,
    wave: [
      13, 17, 18, 17, 17, 17, 17, 17, 17, 10, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 24, 50, 29, 32, 3, 3, 3, 3, 3,
      3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 12, 16, 18, 17, 13, 9, 14, 18, 15, 3, 3, 3, 3, 3, 3, 43, 49, 46, 36, 5, 3,
      3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 21, 20, 3, 17, 11, 21, 3, 3,
    ],
    starts: [0, 4, 9, 12, 16],
    captions: [
      '[Paper movement.]',
      '… correction …',
      '[Dropout.]',
      'Their address …',
      '[Two people move away from the table.]',
    ],
  },
  c09a18: {
    url: '/assets/apps/voice/c09a18.mp3',
    duration: 20.87,
    wave: [
      3, 52, 38, 24, 32, 41, 32, 39, 18, 33, 27, 40, 35, 50, 29, 3, 3, 3, 56, 51, 72, 40, 49, 23, 44, 44, 45, 61,
      25, 3, 3, 3, 3, 12, 32, 62, 36, 46, 46, 38, 34, 37, 39, 27, 41, 46, 46, 31, 27, 13, 29, 27, 17, 39, 33, 43,
      56, 39, 3, 3, 3, 3, 3, 3, 50, 48, 27, 40, 33, 31, 50, 38, 40, 42, 58, 59, 50, 32, 51, 31, 45, 39, 3, 3,
    ],
    starts: [0, 4.3, 8.2, 15.8],
    captions: [
      'Mara, if this reached you, it is after the withdrawal.',
      'I have a room with a window. I am alive.',
      'The torn card I sent with this cuts through a streetlamp. I kept the piece with the railing.',
      'No address, please. Tell Emma the pencil rolled under the table again.',
    ],
  },
  c10a09: {
    url: '/assets/apps/voice/c10a09.mp3',
    duration: 13.93,
    wave: [
      3, 12, 63, 52, 55, 49, 39, 56, 32, 42, 7, 49, 29, 54, 71, 16, 3, 3, 3, 86, 100, 100, 100, 15, 72, 26, 88, 93,
      78, 91, 62, 3, 94, 84, 58, 67, 82, 100, 97, 95, 85, 52, 63, 63, 72, 3, 3, 3, 3, 3, 3, 3, 3, 42, 44, 65, 59,
      51, 23, 38, 22, 3, 3, 3, 3, 3, 3, 3, 3, 3, 100, 90, 6, 84, 88, 85, 64, 76, 57, 90, 70, 3, 3, 3,
    ],
    starts: [0, 3, 8.7, 11.4],
    captions: [
      'Examiner: What are you hoping to get from today?',
      'Emma: My own description of the day, even the parts Adrian remembers differently.',
      'Examiner: Would you endorse a product?',
      'Emma: No. That is not why I came.',
    ],
  },
  c10a11: {
    url: '/assets/apps/voice/c10a11.mp3',
    duration: 9.67,
    wave: [
      3, 3, 22, 100, 100, 99, 100, 100, 46, 44, 100, 100, 93, 100, 77, 46, 68, 79, 64, 68, 100, 85, 100, 81, 80,
      76, 35, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 53, 69, 100, 100, 98, 22, 81, 100, 100, 76, 10, 89, 100, 93, 98, 83,
      74, 39, 8, 70, 55, 93, 59, 85, 83, 77, 43, 77, 82, 71, 75, 100, 19, 88, 82, 3, 84, 62, 46, 73, 73, 64, 38, 3,
      3, 3, 3,
    ],
    starts: [0, 4.1],
    captions: [
      'The railing was cold enough that I took my hand away.',
      'If you ask me what time we were there, I can tell you the colour of my sleeve, not the hour.',
    ],
  },
  c11a06: {
    url: '/assets/apps/voice/c11a06.mp3',
    duration: 28.81,
    wave: [
      3, 3, 3, 3, 3, 3, 32, 47, 51, 46, 59, 52, 37, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
      3, 49, 35, 59, 44, 57, 33, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 74, 75, 96, 69, 3, 3, 3, 3, 15, 52,
      43, 45, 42, 36, 38, 32, 49, 46, 50, 40, 40, 41, 37, 48, 43, 36, 18, 3,
    ],
    starts: [2, 12, 19, 22],
    captions: [
      'Volunteer: I put the letter in a green envelope.',
      'Playback: I put the letter in a grey envelope.',
      'Hart: Which word should we keep?',
      'Volunteer: Green. I am correcting the machine. Keep the old reading beside it in case someone asks.',
    ],
  },
}
