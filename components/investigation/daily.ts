export type DailyRecord = { id: string; title: string; source: string; body: string }
export type DailyStage = {
  title: string
  question: string
  choices: string[]
  answer: string
  proof: string[]
  hint: string
  finding: string
}
export type DailyCase = {
  slug: string
  title: string
  site: string
  brief: string
  records: DailyRecord[]
  stages: DailyStage[]
  epilogue: string
}

function random(seed: string) {
  let state = 2166136261
  for (const code of seed) state = Math.imul(state ^ code.charCodeAt(0), 16777619) >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}
const clock = (n: number) =>
  `${String(Math.floor(((n + 1440) % 1440) / 60)).padStart(2, '0')}:${String((n + 1440) % 60).padStart(2, '0')}`
export const todaySeed = () => new Date().toISOString().slice(0, 10)
export const cleanSeed = (input: string) =>
  input
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 48) || todaySeed()
export function challengeUrl(seed: string) {
  if (typeof window === 'undefined') return ''
  const url = new URL(window.location.href)
  url.hash = ''
  url.search = ''
  url.searchParams.set('daily', cleanSeed(seed))
  return url.toString()
}

export function dailyCase(raw: string): DailyCase {
  const seed = cleanSeed(raw)
  const rand = random(seed)
  const pick = <T>(items: T[]) => items[Math.floor(rand() * items.length)]
  function reorder<T>(items: T[]) {
    const out = [...items]
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[out[i], out[j]] = [out[j], out[i]]
    }
    return out
  }
  const template = Math.floor(rand() * 4)
  const minute = pick([7, 11, 14, 18, 23])
  const delta = pick([3, 4, 6, 7])
  const [first, second, third] = reorder(['Iva Moss', 'Paz Orme', 'Wen Lark'])
  const [mark, other, thirdMark] = reorder(['heron', 'reed', 'crescent'])
  const [a, b, c] = reorder(['Cedar', 'Juniper', 'Larch'])
  let file: DailyCase
  if (template === 0) {
    const t = 18 * 60 + minute
    file = {
      slug: 'lantern',
      title: 'The Lantern Transfer',
      site: 'Mazhakkunnu ferry archive',
      brief:
        'Three crates reached the river platform. The manifest sends all three inland, but a hand-painted lantern has turned up on the island. Reconstruct its crossing before the ferryman closes his ledger.',
      records: [
        {
          id: 'bell',
          title: 'The half-hour bell',
          source: 'Dockmaster’s carbon copy',
          body: `I struck the quay bell at 18:00 by the tide-office clock. ${first} signed next to the same bell in the camera log. Tide-office time is how we enter departures.`,
        },
        {
          id: 'camera',
          title: 'South camera slate',
          source: 'Frame transcript',
          body: `The bell striker touches the brass at ${clock(18 * 60 + delta)} on the camera. Later, at camera time ${clock(t + delta)}, a porter in a checked coat rolls a crate marked with a ${mark} onto a gangway. Neither clip contains a boat name.`,
        },
        {
          id: 'sailings',
          title: 'Departures · river time',
          source: 'Ferry clerk',
          body: `Gangways close at departure. At ${clock(t - 3)} the ${a} departed, at ${clock(t + 1)} the ${b} departed, and at ${clock(t + 9)} the ${c} departed. One boat uses the gangway at a time, from two minutes before departure until departure.`,
        },
        {
          id: 'manifest',
          title: 'First receipt book',
          source: 'Quay weighing office',
          body: `Painted lantern — packing stamp ${mark}. Books — stamp ${other}. China dishes — stamp ${thirdMark}. The destination column was copied from a previous sailing and struck through in the original.`,
        },
        {
          id: 'proof',
          title: 'Island unloading receipt',
          source: 'Independent island tally',
          body: `The receipt for ${b} lists one crate stamped ${mark}, signed on arrival by ${second}. The weigh clerk printed no list for the other boats. A later press sheet calls every crate “inland freight.”`,
        },
      ],
      stages: [
        {
          title: 'Correct the clock',
          question: 'When did the marked crate reach the gangway in river time? Cite both clock records.',
          choices: [clock(t), clock(t + delta), clock(t + delta * 2)],
          answer: clock(t),
          proof: ['bell', 'camera'],
          hint: 'Match the same bell in the two records and subtract the camera’s lead.',
          finding: `The camera ran ${delta} minutes fast. The crate reached the gangway at ${clock(t)}.`,
        },
        {
          title: 'Identify the boat',
          question:
            'Which boat was boarding during the corrected sighting? Cite the footage and sailing schedule.',
          choices: [a, b, c],
          answer: b,
          proof: ['camera', 'sailings'],
          hint: 'Only one two-minute boarding interval includes the corrected time.',
          finding: `The ${b} was boarding between ${clock(t - 1)} and ${clock(t + 1)}.`,
        },
        {
          title: 'Verify the cargo',
          question: 'What reached the island? Cite independent records from both ends of the crossing.',
          choices: ['The painted lantern', 'The book crate', 'The china dishes'],
          answer: 'The painted lantern',
          proof: ['manifest', 'proof'],
          hint: `Compare the ${mark} stamp at packing and unloading.`,
          finding: 'The packing stamp links the item on the quay to the island receipt.',
        },
      ],
      epilogue: 'The ferryman restores a line to the ledger. A lantern burns on the island pier again.',
    }
  } else if (template === 1) {
    const t = 9 * 60 + minute
    file = {
      slug: 'negative',
      title: 'The Unprinted Morning',
      site: 'Rook Street photographic archive',
      brief:
        'An exhibition label says a street protest was photographed after the morning shutters rose. The image exists in three editions. The museum needs a defensible caption.',
      records: [
        {
          id: 'contact',
          title: 'Contact strip 4',
          source: 'Original negative sleeve',
          body: `Frames on this strip share a ${mark} edge notch made during loading. Frame 4A shows dark shop windows; 4B first light; 4C a raised shutter. The clock face in 4B reads ${clock(t + delta)}.`,
        },
        {
          id: 'notice',
          title: 'Clock repair docket',
          source: 'Independent horologist',
          body: `Rook Street’s clock ran ${delta} minutes fast that morning. The repair took place at noon. Printed captions use actual local time.`,
        },
        {
          id: 'sheet',
          title: 'Three enlargements',
          source: 'Print room inspection',
          body: `Edition ${a} has a ${other} notch and a silver reflection over the kerb. Edition ${b} retains the ${mark} notch; the shop door is still closed and the windows have the first line of sunlight. Edition ${c} bears a ${thirdMark} notch and shows a raised shutter.`,
        },
        {
          id: 'clerk',
          title: 'Opening register',
          source: 'Shop steward’s signed original',
          body: `Everyone was outside before the shutters rose at ${clock(t + 5)}. The first light reached my window roughly five minutes before opening. I cannot identify the demonstrators.`,
        },
        {
          id: 'wire',
          title: 'Wire bulletin',
          source: 'Exhibition clipping',
          body: `The bulletin is a transcription of the exhibition label, which describes a crowd inside an open shop. No reporter or contemporaneous witness is credited.`,
        },
      ],
      stages: [
        {
          title: 'Find the matching print',
          question: 'Which edition can be traced to frame 4B? Cite the original strip and the print inspection.',
          choices: [a, b, c],
          answer: b,
          proof: ['contact', 'sheet'],
          hint: 'Use both the physical edge notch and the stage of the sunlight.',
          finding: `Edition ${b} matches the notch and first-light image.`,
        },
        {
          title: 'Set the exposure time',
          question: 'What local time should accompany 4B? Cite the pictured clock and its correction.',
          choices: [clock(t), clock(t + delta), clock(t + delta * 2)],
          answer: clock(t),
          proof: ['contact', 'notice'],
          hint: 'A clock running fast must be set back to local time.',
          finding: `The corrected exposure time is ${clock(t)}.`,
        },
        {
          title: 'Write the caption',
          question:
            'Which caption follows from the exposure and an independent witness? Cite their two original records.',
          choices: [
            'A crowd outside before opening',
            'A crowd inside after opening',
            'The protesters’ identities are confirmed',
          ],
          answer: 'A crowd outside before opening',
          proof: ['contact', 'clerk'],
          hint: 'The shop register establishes where the crowd was before opening. Compare it with the pictured shutter.',
          finding:
            'The original frame and the opening register agree on a closed shop. Neither identifies individuals.',
        },
      ],
      epilogue:
        'The museum prints the corrected caption. The archive keeps the earlier label so visitors can see how the mistake travelled.',
    }
  } else if (template === 2) {
    const t = 20 * 60 + minute
    file = {
      slug: 'courier',
      title: 'The Third Envelope',
      site: 'West Yard dispatch counter',
      brief:
        'A sheet of music was delivered without a name. Three couriers worked the rain shift. Follow custody marks through a queue ticket, a blotter and a carbon receipt.',
      records: [
        {
          id: 'maker',
          title: 'Packing bench entry',
          source: 'Composer’s own notebook',
          body: `I sealed the manuscript with a ${mark} stamp. The two copy scores were sealed with ${other} and ${thirdMark}. Under the actual score I wrote the words “leave one bar empty.”`,
        },
        {
          id: 'queue',
          title: 'Dispatch counter queue',
          source: 'Ticket dispenser roll',
          body: `The ${other} envelope left first at ${clock(t - 4)}; the ${mark} envelope was collected at ${clock(t)}; the ${thirdMark} followed at ${clock(t + 4)}. Couriers handed in one ticket each.`,
        },
        {
          id: 'watch',
          title: 'Couriers’ punch slips',
          source: 'Independent staff clock',
          body: `The staff clock was set to the ticket clock this shift. ${first} punched out at ${clock(t + 4)}, ${second} at ${clock(t - 4)}, ${third} at ${clock(t)}. A courier punches out at the collection desk when taking an envelope.`,
        },
        {
          id: 'receipt',
          title: 'Three receiving slips',
          source: 'Night porter',
          body: `Ward ${a} signed for a ${thirdMark} seal; Ward ${b} for a ${other} seal; Ward ${c} for a ${mark} seal. None of the receivers opened their envelope at the door.`,
        },
        {
          id: 'desk',
          title: 'Ward desk blotter',
          source: 'Morning examination',
          body: `Ward ${c}’s blotter has a reversed impression. Read in a mirror it says “leave one bar empty.” The wrapper was already open by morning. The other two blotters show no legible words.`,
        },
      ],
      stages: [
        {
          title: 'Locate the dispatch',
          question: 'When did the original manuscript leave? Cite the packer’s mark and the queue ticket.',
          choices: [clock(t - 4), clock(t), clock(t + 4)],
          answer: clock(t),
          proof: ['maker', 'queue'],
          hint: 'The original’s wax mark is also printed beside one collection time.',
          finding: `The original left at ${clock(t)}.`,
        },
        {
          title: 'Name the courier',
          question: 'Which courier collected the envelope at that time? Cite both independent time records.',
          choices: [first, second, third],
          answer: third,
          proof: ['queue', 'watch'],
          hint: 'Match the collection minute to the clock-punch slip.',
          finding: `${third} clocked out while collecting the original.`,
        },
        {
          title: 'Locate the original',
          question:
            'Which ward shows the wrapper and the contents arrived together? Cite the receiving slip and physical trace.',
          choices: [a, b, c],
          answer: c,
          proof: ['receipt', 'desk'],
          hint: 'The seal alone traces a wrapper. Look for the score’s identifying phrase on a desk.',
          finding: `Ward ${c} has both the seal receipt and an impression from the score.`,
        },
      ],
      epilogue:
        'The score comes home with its empty bar intact. The composer leaves the pause in the performance.',
    }
  } else {
    const t = 6 * 60 + minute
    file = {
      slug: 'signal',
      title: 'A Voice Before Dawn',
      site: 'Mazhakkunnu community radio',
      brief:
        'A producer logged three dawn broadcasts. One was a field recording, another a studio rehearsal, and the third a rebroadcast. The local station wants the first genuine harbour report.',
      records: [
        {
          id: 'tender',
          title: 'Bridge tender’s book',
          source: 'Harbour duty log',
          body: `The bridge sounded one long bell at ${clock(t)} local time. Our field operator sent the live opening cue the instant it rang. The tender whistled twice just afterwards. The rehearsal bell at the studio makes three equal chimes.`,
        },
        {
          id: 'reels',
          title: 'Three reel transcripts',
          source: 'Station transcription desk',
          body: `Reel ${a}: three equal chimes, no whistle. Reel ${b}: one long bell followed by two short whistles; the box carries an unbroken ${mark} field seal. Reel ${c}: the same bell and whistles followed by a station sign-off, box stamped COPY.`,
        },
        {
          id: 'console',
          title: 'On-air cue sheet',
          source: 'Broadcast operator',
          body: `Live opening cue, recorded on reel ${b}: console clock ${clock(t + delta)}. Reel ${c} begins ${delta + 10} console minutes after reel ${b}. Console time stayed consistently fast throughout the shift.`,
        },
        {
          id: 'cart',
          title: 'Transfer drawer stub',
          source: 'Studio archive clerk',
          body: `Master field boxes have a ${mark} seal written into the ledger when returned. Any COPY box was dubbed from a returned reel, including the master’s recorded background sound.`,
        },
        {
          id: 'note',
          title: 'Listener’s postcard',
          source: 'Station postbag',
          body: `“I heard the same two whistles twice.” The postcard supplies no clock time. It arrived the following week.`,
        },
      ],
      stages: [
        {
          title: 'Trace the master',
          question: 'Which reel holds the original field report? Cite the reel inspection and the seal ledger.',
          choices: [a, b, c],
          answer: b,
          proof: ['reels', 'cart'],
          hint: 'The original requires both the expected sound and an intact master seal.',
          finding: `Reel ${b} is the sealed original.`,
        },
        {
          title: 'Normalize the clocks',
          question:
            'How far ahead was the console clock during the live bell? Cite the harbour clock and the on-air cue.',
          choices: [`${delta} minutes`, `${delta + 10} minutes`, `${delta + 20} minutes`],
          answer: `${delta} minutes`,
          proof: ['tender', 'console'],
          hint: 'Subtract the time of the harbour bell from the console cue for the original.',
          finding: `The console ran ${delta} minutes ahead.`,
        },
        {
          title: 'Account for the echo',
          question:
            'Why does the second recording contain identical whistles? Cite the sound record and production evidence.',
          choices: [
            'It was a dub of the master',
            'A second bridge opened',
            'A witness recorded a second performance',
          ],
          answer: 'It was a dub of the master',
          proof: ['reels', 'cart'],
          hint: 'A COPY box and station sign-off explain which sounds were carried over.',
          finding: 'The rebroadcast copied the original background. Two hearings are one source.',
        },
      ],
      epilogue:
        'The station labels the master and rebroadcast separately. Dawn returns to the listening room once.',
    }
  }
  return {
    ...file,
    records: reorder(file.records),
    stages: file.stages.map((stage) => ({ ...stage, choices: reorder(stage.choices) })),
  }
}
