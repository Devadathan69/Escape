export interface Reel {
  url: string
  duration: number
  wave: number[]
  starts: number[]
  captions: string[]
}
export const recordings: Record<string, Reel> = {
  c01a16: {
    url: '/assets/apps/voice/c01a16.mp3',
    duration: 7.13,
    wave: [
      3, 4, 4, 5, 5, 5, 7, 38, 67, 32, 7, 6, 48, 42, 16, 61, 46, 51, 29, 6, 6, 6, 5, 5, 4, 4, 3, 3, 3, 45, 70, 62,
      47, 57, 55, 30, 7, 5, 4, 4, 3, 3, 4, 4, 4, 5, 5, 6, 32, 6, 5, 4, 4, 31, 9, 3, 3, 4, 5, 5, 5, 6, 5, 5, 5, 4,
      4, 3, 3, 3, 4, 4, 5, 5, 6, 6, 6, 5, 5, 4, 3, 3, 3, 3,
    ],
    starts: [0, 2.3, 4.1],
    captions: ['Don’t come home.', 'I’m there.', '[Two taps. Heavy rain.]'],
  },
  c02a20: {
    url: '/assets/apps/voice/c02a20.mp3',
    duration: 13.83,
    wave: [
      3, 4, 58, 100, 100, 86, 100, 85, 48, 90, 28, 8, 5, 3, 3, 4, 5, 6, 5, 5, 100, 35, 98, 92, 100, 56, 48, 54, 33,
      41, 58, 56, 47, 49, 65, 90, 88, 100, 11, 68, 50, 4, 3, 4, 5, 5, 6, 5, 23, 3, 23, 6, 6, 6, 17, 17, 17, 19, 19,
      9, 6, 5, 24, 34, 13, 60, 41, 27, 47, 19, 55, 24, 23, 5, 6, 5, 4, 3, 3, 5, 6, 5, 3, 3,
    ],
    starts: [0, 3, 8, 10.1],
    captions: [
      'Sasi: I know nothing about this.',
      'Sasi: He still owes me for two chayas. The second one was full.',
      '[Two taps on a glass. A chair scrapes.]',
      'Background voice: Chetta, where’s the bus token?',
    ],
  },
  c06a16: {
    url: '/assets/apps/voice/c06a16.mp3',
    duration: 7.56,
    wave: [
      3, 3, 3, 48, 28, 44, 13, 46, 29, 15, 42, 24, 47, 21, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
      23, 45, 24, 38, 67, 9, 61, 39, 32, 62, 77, 62, 54, 34, 32, 35, 64, 31, 31, 45, 32, 48, 34, 40, 44, 16, 40,
      56, 17, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 30, 3, 3, 3, 3, 31, 3, 3, 3, 3, 3,
    ],
    starts: [0, 2.7, 6.6],
    captions: [
      'ORION: Independent witness.',
      'Reconstructed investigator: The paper border still says seventeen.',
      '[Two taps.]',
    ],
  },
  'archivist-cassette': {
    url: '/assets/apps/voice/archivist-cassette.mp3',
    duration: 7.63,
    wave: [
      8, 12, 15, 16, 18, 19, 18, 18, 17, 16, 14, 12, 9, 9, 11, 15, 17, 26, 100, 76, 19, 100, 100, 83, 100, 100,
      100, 99, 18, 17, 17, 17, 19, 17, 17, 16, 12, 10, 8, 10, 13, 16, 17, 16, 18, 19, 18, 96, 100, 100, 97, 76, 29,
      14, 15, 18, 19, 19, 20, 17, 16, 15, 11, 25, 21, 11, 13, 17, 31, 25, 18, 19, 18, 16, 15, 11, 8, 10, 12, 14, 4,
      3, 3, 3,
    ],
    starts: [0, 1.4, 4, 5.8],
    captions: ['[Tape hiss.]', 'Don’t come home.', 'I’m there.', '[Two taps. Tape stops.]'],
  },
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
    duration: 13.87,
    wave: [
      3, 8, 61, 10, 46, 25, 19, 59, 43, 50, 54, 23, 34, 19, 3, 3, 3, 3, 3, 33, 71, 49, 66, 24, 50, 28, 43, 48, 26,
      60, 21, 39, 59, 23, 3, 3, 53, 40, 21, 11, 6, 3, 3, 3, 56, 37, 20, 11, 6, 3, 3, 3, 3, 3, 3, 29, 60, 59, 38,
      16, 50, 19, 31, 57, 55, 43, 37, 42, 48, 17, 4, 51, 22, 47, 51, 48, 23, 34, 31, 47, 14, 3, 3, 3,
    ],
    starts: [0, 3, 6, 9],
    captions: [
      "I've passed under the iron fish.",
      'Four green tiles missing from its tail.',
      '[Two ferry chimes under an awning.]',
      "I'll get back to Lower Junction on foot. Don't wait on the platform.",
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
    duration: 20.91,
    wave: [
      3, 44, 41, 50, 24, 26, 35, 31, 47, 5, 35, 31, 33, 43, 47, 33, 3, 3, 57, 52, 71, 40, 48, 22, 44, 45, 44, 62,
      21, 3, 3, 3, 3, 14, 36, 59, 39, 45, 45, 38, 34, 38, 39, 25, 46, 41, 46, 34, 23, 20, 29, 22, 17, 39, 32, 48,
      55, 34, 3, 3, 3, 3, 3, 3, 56, 46, 20, 47, 23, 32, 46, 43, 38, 37, 57, 64, 48, 37, 36, 28, 45, 37, 3, 3,
    ],
    starts: [0, 4.3, 8.2, 15.8],
    captions: [
      'Fathima, if this reached you, it is after the withdrawal.',
      'I have a room with a window. I am alive.',
      'The torn card I sent with this cuts through a streetlamp. I kept the piece with the railing.',
      'No address, please. Tell Anu the pencil rolled under the table again.',
    ],
  },
  c10a09: {
    url: '/assets/apps/voice/c10a09.mp3',
    duration: 13.93,
    wave: [
      3, 12, 63, 52, 55, 49, 39, 56, 32, 42, 7, 49, 29, 54, 71, 16, 3, 3, 3, 86, 100, 100, 100, 15, 72, 26, 88, 93,
      78, 91, 62, 3, 94, 86, 59, 17, 74, 70, 97, 94, 85, 52, 62, 63, 72, 3, 3, 3, 3, 3, 3, 3, 3, 42, 44, 65, 59,
      51, 23, 38, 22, 3, 3, 3, 3, 3, 3, 3, 3, 3, 100, 90, 6, 84, 88, 85, 64, 76, 57, 90, 70, 3, 3, 3,
    ],
    starts: [0, 3, 8.7, 11.4],
    captions: [
      'Examiner: What are you hoping to get from today?',
      'Anu: My own description of the day, even the parts Nikhil remembers differently.',
      'Examiner: Would you endorse a product?',
      'Anu: No. That is not why I came.',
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
      'Meera: Which word should we keep?',
      'Volunteer: Green. I am correcting the machine. Keep the old reading beside it in case someone asks.',
    ],
  },
}
