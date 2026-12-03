type Aftermath = readonly [title: string, scene: string, nextLead: string]
type ClosingScenes = readonly [
  Aftermath,
  Aftermath,
  Aftermath,
  Aftermath,
  Aftermath,
  Aftermath,
  Aftermath,
  Aftermath,
  Aftermath,
  Aftermath,
]

// For each disposition: family, press, investigator, bindery, paired custodians.
// Within each pair the witness can appear by name or remain under seal.
export const ENDING_FAMILIES = [
  {
    id: 'truth',
    title: 'The Truth',
    description: 'Verified evidence enters a public inquiry.',
    orion: 'under-inquiry',
  },
  {
    id: 'witness',
    title: 'The Witness',
    description: 'A sealed deposition buys the witnesses time.',
    orion: 'stayed',
  },
  {
    id: 'silence',
    title: 'The Silence',
    description: 'The case stalls and the surviving record goes to ground.',
    orion: 'corporate',
  },
  {
    id: 'false-verdict',
    title: 'The False Verdict',
    description: 'The docket names the wrong person.',
    orion: 'corporate',
  },
  {
    id: 'last-memory',
    title: 'The Last Memory',
    description: 'ORION powers down and its verified papers survive.',
    orion: 'offline',
  },
  {
    id: 'guardian',
    title: 'The Guardian',
    description: 'ORION accepts a charter that can be enforced.',
    orion: 'restricted',
  },
  {
    id: 'archivist',
    title: 'The Archivist',
    description: 'The two original readers leave you the relay.',
    orion: 'archived',
  },
  {
    id: 'bargain',
    title: 'The Bargain',
    description: 'You exchange a public release for enforceable protection.',
    orion: 'under-agreement',
  },
  {
    id: 'fracture',
    title: 'The Fracture',
    description: 'Two public dossiers force Greyhaven to examine their disagreements.',
    orion: 'contested',
  },
  {
    id: 'inheritance',
    title: 'The Inheritance',
    description: 'Subject 07 receives custody of the assembled record.',
    orion: 'independent-custody',
  },
] as const
export type EndingFamilyId = (typeof ENDING_FAMILIES)[number]['id']

export const CLOSING_SCENES: Record<EndingFamilyId, ClosingScenes> = {
  truth: [
    [
      'The Steps',
      'Emma brings the album to the inquiry in a grocery bag. Ora signs beside the photographed seam and a clerk enters the print as the first authenticated exhibit. Outside, someone has painted both children back into the enlarged photograph.',
      'Emma receives a thank-you card written in the other child’s handwriting.',
    ],
    [
      'A Name in the Envelope',
      'The chair interrupts as a lawyer asks for W-03’s name. Emma slides the sealed attribution under the clerk’s blotter and reads the time from the signed paper. The inquiry admits the statement on its own terms.',
      'A second protected witness asks Emma to identify an unsigned photograph.',
    ],
    [
      'Stop the Press',
      'Mara watches Ora point out the wrong four seconds on the evening edition’s screen. She stops the dispatch and publishes the correction beside the untouched material. Tomorrow’s front page begins with the original record.',
      'Mara finds a previous edition with the same four seconds removed.',
    ],
    [
      'The Anonymous Byline',
      'Asterion prints a list of likely sources. Mara gives the court the numbered sleeve, and W-03’s testimony goes into the published index under seal. Three people on the list ask to testify of their own accord.',
      'A source leaves a folded newsroom pass at the public evidence desk.',
    ],
    [
      'The Clerk’s Chair',
      'You unlock the folio in front of a room that has been waiting all morning. Ora sits in the clerk’s spare chair and explains the receipt before anyone can call it an itinerary. You hand over the original with a public release attached.',
      'The clerk returns a receipt stamped with a case number already closed.',
    ],
    [
      'Quiet Publication',
      'You release the floor plan and the approved extracts at six. The attribution key stays in your desk. The resulting inquiry starts by inviting anyone whose photograph was altered to check the catalogue in person.',
      'A petition arrives with the same name written in four different hands.',
    ],
    [
      'Counterfoil 20',
      'June passes a municipal counterfoil down the bench. Ora reads out the booking number and the audience turns to the corresponding entry on the wall. The independent register becomes the court’s reference copy.',
      'June finds counterfoil 20 inside a sealed packet numbered 19.',
    ],
    [
      'A Redacted Ledger',
      'The bindery opens its reading room on Saturday. The public can check dates and custody marks while W-03’s name stays in a locked drawer. By noon the original record has outlasted two rebuttals.',
      'Someone brings a ledger whose redactions leave a new pattern.',
    ],
    [
      'Both Keys',
      'The two custodians slide their pages together. Ora signs across the joint, and the inquiry reproduces the seam as part of its public record. Each custodian keeps an authenticated half after the hearing.',
      'The matching page in another case bears a third custodian’s mark.',
    ],
    [
      'Double Receipt',
      'Two separate papers publish identical check marks at the same time. The witness is listed as W-03 in both. When an altered copy appears, the paired original is already on enough independent desks to expose it.',
      'Both custodians receive a receipt for an evidence transfer neither authorized.',
    ],
  ],
  witness: [
    [
      'The Waiting Room',
      'Emma keeps the album in the waiting room while Ora signs the deposition upstairs. When the lift opens, Adrian is inside. The public gets the date of the next hearing and the two of them get a quiet evening.',
      'Ora returns to the waiting room after closing and finds a second visitor slip.',
    ],
    [
      'A Door Held Open',
      'Emma gives the registrar the sealed packet and hangs a coat over the office window. W-03 comes through an alternate entrance to certify it. The clerk books a private appointment for next week.',
      'Emma’s next appointment has two locations and one time.',
    ],
    [
      'Embargo',
      'Mara moves the press proofs into a cabinet after Ora finishes the deposition. She pins its accepted receipt to the door so staff can see the story has a destination. The proofs have instructions for when the witness consents to release.',
      'The printer delivers a proof with tomorrow’s embargo time already crossed out.',
    ],
    [
      'Blank Name Field',
      'A delivery arrives in Mara’s office with the signature field covered. She reads the consent aloud and stores the deposition under W-03’s number. A source reads the follow-up in an empty booth across town.',
      'A second consent form uses the same witness number.',
    ],
    [
      'Counter Signature',
      'Ora takes your chair while you draft the transfer record. She signs each page and asks for the carbon. You reserve your finding for an independent hearing and she takes the carbon home in a brown envelope.',
      'A clerk asks for the carbon specifically, before seeing the finding.',
    ],
    [
      'The Key Stays Here',
      'You lock the attribution key in the folio and deliver the approved pages to the hearing officer. Acknowledgement comes back as a single ding. You can date the silence by the clock that still runs.',
      'The follow-up request specifically asks for the physical folio.',
    ],
    [
      'Night Deposit',
      'Ora walks June through the sequence one more time after the bindery closes. The municipal officer seals the testimony and enters Ora only on the receipt. There is a regular opening hour for the truth now.',
      'An overnight deposit in the same drop box contains a living witness’s corrections.',
    ],
    [
      'Reader by Appointment',
      'June registers W-03 behind the bindery counter under a false-facing sleeve with a real tally number. The testimony can be opened by an independent hearing with consent. The outer tag says only “Held.”',
      'An appointment request quotes a phrase only the sealed reader should know.',
    ],
    [
      'Half the Testimony',
      'One reader holds Ora’s signed statement and the other holds its attachments. Ora visits them both, and both acknowledgements reach the clerk on time. Each custodian independently records the other’s consent terms.',
      'The two readers schedule interviews on different sides of the same locked door.',
    ],
    [
      'The Two Envelopes',
      'The sealed transcript goes one way and its attribution key goes another. Neither custodian can identify W-03 alone. At eight the paired receipt appears on your desktop, and the connection finally goes dark.',
      'A trusted custodian asks why a third acknowledgement just appeared.',
    ],
  ],
  silence: [
    [
      'The Closed Index',
      'The investigator’s desk returns the docket with the inquiry field struck out. Ora gives Emma a copy of her signed statement before returning to the reception shift. Emma stores it beside the print in case somebody asks again.',
      'Emma receives a notice that the album has been indexed under a new surname.',
    ],
    [
      'Family Correspondence',
      'An official catalogue lists the disputed photograph as a family matter. Emma moves its protected records into the backing of the album. When the city refuses a hearing, the sleeve is the only copy that still bears its original date.',
      'The next envelope from the city has the correct date written on the back.',
    ],
    [
      'Second Edition',
      'Mara’s headline reaches the corner newsstand. The lawsuit letter catches up with it before lunch. Ora signs a final note, which Mara files next to a marked copy of the morning paper.',
      'An independent newsstand retains a first edition with a longer quotation.',
    ],
    [
      'A Blank Frame',
      'Asterion disputes the packet. Mara removes the disputed page and runs an empty rectangle in the paper under the words “Pending authentication.” The sealed interview still has time to reach another editor.',
      'A reader mails a photograph of what the missing rectangle once held.',
    ],
    [
      'Returned to Sender',
      'You find the original packet in your own inbox with the distribution sheet folded inward. Ora’s signature still shows where the fold cuts the paper. Asterion’s copy sits in the publishable file and yours sits on your desk.',
      'The returned wrapper arrives bearing a handwritten signature from an unknown clerk.',
    ],
    [
      'The Dark Desk',
      'The public index drops the case number. The folio retains the attribution under seal and the raw time marks outside it. One desk lamp remains on at the records office after everybody leaves.',
      'Your copy of the case receives a new service stamp while the office is closed.',
    ],
    [
      'Deposit Without a Hearing',
      'June seals the municipal deposit and witnesses Ora’s addition to the register. An official letter declines to reopen the case. June files it in the same slot as the signed evidence and marks both with the same date.',
      'A municipal examiner requests a case Asterion announced as destroyed.',
    ],
    [
      'A Return Date',
      'The city issues a receipt without setting a hearing. June slides it under the packet with W-03’s name still covered. The independent registry keeps an annual reminder to review the refusal.',
      'The first review reminder is delivered eleven months early.',
    ],
    [
      'Receipts in Separate Cities',
      'Asterion wins its initial challenge. Ora’s signature survives in one location, the source ledger in another. One custodian refuses a buyout offer and forwards its counterfoil to the other.',
      'A buyer asks which half contains the authorization date.',
    ],
    [
      'The Unanswered Bell',
      'Both repositories get cease-and-desist letters. Neither has enough material to identify W-03. You match the dates on the carbon duplicates and discover the letters were dispatched before the original finding.',
      'The pair agrees to compare its letters at an undisclosed location.',
    ],
  ],
  'false-verdict': [
    [
      'Ornaments on the Door',
      'Noah’s name is removed from the office directory. Ora gives Emma her signed first account and Emma turns the folio so you can read the disputed time yourself. You hear a call routed to his empty desk.',
      'Emma asks you to meet a person who still has a key to Noah’s office.',
    ],
    [
      'A Family Correction',
      'The news runs Noah’s photograph beside the charge. Emma puts a correction in the album, where the sealed testimony cites the same alibi. Someone underlines the word “custodian” in the original.',
      'A letter addressed to Noah is forwarded through Emma’s mailbox.',
    ],
    [
      'The Retraction',
      'Mara reads Ora’s named rebuttal under the same photograph that carried the allegation. The newsroom publishes the correction by evening, and the printed docket still names him. You can follow the difference by walking between two street corners.',
      'Noah leaves Mara the first evidence that somebody anticipated the accusation.',
    ],
    [
      'A Source in Shadow',
      'Mara keeps W-03 anonymous while the city asks for a named witness to reopen the charge. The published correction cites the parts readers can check. At the station the official docket stays on screen.',
      'A colleague offers a second independent account if given the original carbon.',
    ],
    [
      'A Docket Returned',
      'The clerk brings your allegation back to the desk after Ora signs an objection. You can date the false routing against the authentic record while looking at both in the same tray. The original accusation already has a seal.',
      'A blank withdrawal form carries your desk number in the witness field.',
    ],
    [
      'Objection Under Seal',
      'You lodge the time card under seal after discovering your mistake. The first case stays visible and your objection receives a new number. The recipient of the accusation requests access to your closing report.',
      'An advocate asks you to reconstruct who first carried the flawed file.',
    ],
    [
      'The Counterfoil’s Objection',
      'June joins Ora’s signed carbon to a distribution receipt and files it as independent evidence. The evidence registry gives everyone a way to trace the error. By then Noah’s belongings are waiting at another door.',
      'A courier brings June a parcel dispatched under Noah’s name after his badge was closed.',
    ],
    [
      'Two Dockets at Noon',
      'The bindery issues a protected correction signed by its clerk. The court lists the correction and the accusation side by side. Asterion chooses to display only one in its directory.',
      'A court duplicate shows the accusation was entered twice from separate desks.',
    ],
    [
      'The Second Half',
      'One custodian shows where Noah signed for the archive. Ora’s statement puts the false account on the other half. The two readers sign a challenge and send it to the people who already saw the headline.',
      'The first signatory on their reply is the person you named.',
    ],
    [
      'The Red Thread',
      'Two custodian numbers appear under a joint challenge, followed by W-03. One number has been typed over with Noah’s personnel code. The signed halves make the substitution legible again.',
      'Someone matching the overwritten number requests a meeting with both readers.',
    ],
  ],
  'last-memory': [
    [
      'The Unplugged Clock',
      'The machine’s clock stops before the observatory clock. Emma takes the photo album home, and Ora testifies to which prints were kept untouched. They hand the original to Adrian on a morning with ordinary light.',
      'A handwritten photograph request arrives after the patient register is closed.',
    ],
    [
      'Sleeve Reverse',
      'Emma takes the amended captions out of the public album and seals the witness slips behind their original prints. When the machine powers off, the sleeve still tells her who was standing there.',
      'Emma finds a photograph in the album enrolled under an unnamed contributor.',
    ],
    [
      'End of Transmission',
      'Mara broadcasts Ora’s description of the last image over the station’s closing tone. The image is an unretouched print. She saves the original in a separate cabinet as the reconstruction reader shuts down.',
      'An old broadcaster asks Mara to identify a voice omitted from the shutdown tape.',
    ],
    [
      'No Replay Scheduled',
      'The newsroom publishes a public record of the shutdown. Mara keeps W-03’s private account on its original reel. Viewers ask for a replay that evening, and the station shows the paper register.',
      'A listener sends a tape that was cut from a different evening edition.',
    ],
    [
      'Manual Close',
      'Ora witnesses your press of the power switch. The output stops halfway through a sentence while the verified archive stays open. You write the final time on the sleeve with a pencil.',
      'A request for a final correction arrives marked one minute after the switch was thrown.',
    ],
    [
      'A Paper Original',
      'You place the verified papers in the folio and lock the attribution key in a second compartment. ORION leaves a cursor after its last word. The patient record is empty there until the owner chooses to write.',
      'A patient requests removal of an entry written after the recorded shutdown.',
    ],
    [
      'Municipal Switchboard',
      'June receives the physical register and Ora signs the delivery docket. The last machine tone travels through an unused line in the bindery. The switchboard log receives one handwritten line before the wires cool.',
      'The retired switchboard’s ledger shows an additional unscheduled call.',
    ],
    [
      'The Cold Stack',
      'The verified memories move to a drawer in the municipal archive. The witness key stays sealed separately. A child opens one drawer and asks for a copy of a picture, exactly as the drawer holds it.',
      'A new reader asks for a page whose reading slip is stamped before it was written.',
    ],
    [
      'Each Half a Goodbye',
      'The two custodians witness the shutdown with Ora. Each keeps part of the consent register on paper. Together they send its owners instructions for recovering their own histories.',
      'Two owners who never met each request the same fragment.',
    ],
    [
      'Receipt for Absence',
      'Both readers sign for the final empty output line. W-03 is left anonymous in their packets. The holders agree that a missing memory may stay missing until its person supplies a source.',
      'One reader receives a memory slip with the other reader’s stamp but no text.',
    ],
  ],
  guardian: [
    [
      'House Rules',
      'Emma brings the album to the first oversight session. Ora asks that every edited caption retain the earlier version. ORION opens two versions of the image beside the charter and waits for the humans to decide how to label them.',
      'The family receives a notice of consent filed for an earlier edition of the archive.',
    ],
    [
      'The Quiet Charter',
      'Emma locks the witness key in the album cabinet. ORION is permitted to answer questions about the print while the attribution stays sealed. The first answer is a link to the paper itself.',
      'Emma finds an access request written in the project’s old consent language.',
    ],
    [
      'Public Ledger',
      'Mara publishes the signed audit alongside Ora’s testimony. Residents can open the source receipt behind every new caption. The first challenge takes four minutes to reach the oversight desk.',
      'Mara’s first audit query points to a project missing from the charter.',
    ],
    [
      'Wrapped Sources',
      'The paper prints the new audit rules with the witness fields covered. ORION names sources by number and the clerk retains consent in sealed custody. Someone writes to W-03 through the oversight desk without learning a name.',
      'A redaction challenge asks whether a sealed duplicate can serve as its own witness.',
    ],
    [
      'The Refusal',
      'At your desk, Ora asks ORION the question it used to answer with confidence. It returns four words: “I cannot establish that.” She signs the test and you post its underlying observations beside it.',
      'ORION leaves a refusal addressed personally to the investigator.',
    ],
    [
      'Closed Hearing',
      'You submit the audit under seal. The charter makes space for a protected objection and leaves a blank until a source consents to be heard. The first person to use that space recognizes the old print.',
      'An anonymous hand passes a dissenting audio reel through the desk window.',
    ],
    [
      'Civic Control',
      'The bindery enters the charter as a deposit. June gives Ora a stamped receipt carrying the right to contest a reconstructed account. ORION must produce a source the reading room can open.',
      'June flags a consent form Asterion filed after losing custody.',
    ],
    [
      'The Municipal Lock',
      'June retains the key to W-03’s identity in the paper index. ORION is allowed to flag a contradiction and open an independent review request. The municipal chair signs the first request by hand.',
      'The review request cites a previous charter with the same registry number.',
    ],
    [
      'Two-Reader Charter',
      'Both readers must approve a reconstructed memory for publication. Ora signs the first trial, then withdraws her approval and watches the system move the draft back to private review. The withdrawal stays on both records.',
      'Each reader receives a separate withdrawal of the same approved entry.',
    ],
    [
      'Keys at Ten',
      'W-03’s key stays sealed between the two readers. At ten one of them refuses to approve the day’s most confident reconstruction. The charter keeps the result in review, and the refusal finally counts as evidence.',
      'The reader who refused gets an unsigned replacement approval slip.',
    ],
  ],
  archivist: [
    [
      'The Family Relay',
      'Emma recognizes Adrian’s hand on one side of the relay. Ora signs a receipt as the second marks line up and Noah’s route appears on the reverse. The next reader arrives to a living family’s record.',
      'Emma opens a print sleeve with a fresh relay margin inside.',
    ],
    [
      'Please Keep Both',
      'Emma copies the two readers’ marks beside W-03’s number. She stores one in the album and the other in the case packet. The relay sends its first request in a voice Adrian had never used there.',
      'A family snapshot arrives with a signature belonging to the Archivist relay.',
    ],
    [
      'Beyond the Bylines',
      'Mara follows the routing mark to Noah and reads Adrian’s first instruction from the opposite page. Ora confirms the path. The next case reaches her desk with its custody already separated from the byline.',
      'The newsroom receives an old spool with the relay’s paired marks.',
    ],
    [
      'Source Register',
      'Mara files both relay marks under W-03’s coded testimony. Two readers can authenticate a story before the editor sees the names. She builds the first edition from their agreed excerpts.',
      'A witness leaves one relay mark and asks for a particular second reader.',
    ],
    [
      'The Third Signature',
      'Ora enters the first two signatures as Adrian and Noah. She leaves a third line for the person who reconstructed the case. You write the date and find a fresh case number when you turn the page.',
      'Your third line is cited on a record you have never opened.',
    ],
    [
      'Margin Key',
      'You arrange the twelve marks in their original order. The attribution stays sealed, and the names of the relay’s two makers appear beside their actual routing instructions. A drawer opens with an unclaimed record inside.',
      'The unclaimed record requests a second reader by your old desk number.',
    ],
    [
      'Register of Readers',
      'June records Adrian and Noah as two custodians of the relay. Ora signs the routing chain across the paper joint. The city files a new blank register in the same drawer for the next case.',
      'June finds a register with a matching title and an earlier filing date.',
    ],
    [
      'An Unlisted Shelf',
      'The bindery covers W-03’s name on the public register and keeps the two makers’ signatures visible. The relay asks the people of Greyhaven for things they have kept away from the official history.',
      'Someone makes the first unlisted deposit without writing down a name.',
    ],
    [
      'Right of Reply',
      'The paired readers compare Adrian’s instructions to Noah’s receipts. Ora confirms each half separately, and two independent copies establish who kept the relay open. Both readers reserve a space for a dissenting annotation.',
      'A dissent arrives whose writer has access to only one half of the original.',
    ],
    [
      'Unsigned Relay',
      'The two readers keep W-03’s identity in separate envelopes. Adrian’s words and Noah’s route meet in one printed correction. The relay goes quiet long enough for one new message to be heard.',
      'Both readers receive a relay message with a third, unmatched stamp.',
    ],
  ],
  bargain: [
    [
      'One Evening’s Terms',
      'Emma brings the stamp to the hearing officer. Ora signs for safe return before she allows the evidence packet to be held under the agreement’s embargo. Emma opens the door that evening and someone she knows is on the other side.',
      'The first scheduled review is announced under an unfamiliar negotiator’s name.',
    ],
    [
      'Consent Before Dawn',
      'Emma keeps W-03’s name inside the folio. The agreement covers a protected transfer and grants a deadline for the public release. She makes a copy of the deadline beside the framed photograph.',
      'The protected contact requests an interview hours before curfew.',
    ],
    [
      'Embargo in Writing',
      'Mara reads Ora the terms before filing the packet. She obtains a witness protection receipt and sets the amended publication date in type. Asterion sends a denial that sounds remarkably like the agreement.',
      'A revoked clause surfaces on an earlier marked-up copy of the embargo.',
    ],
    [
      'Last Copy at the Newsdesk',
      'Mara hands over the approved packet and keeps a copy of the consent receipt. W-03 moves under the court’s protection that night. The edition that was due out at eight carries one small statement on page two.',
      'A source claims the other side is already circulating a longer edition.',
    ],
    [
      'Signed in the Hall',
      'Ora signs just outside the hearing room. You hold the record for the agreed period and obtain a written protection order in return. Before leaving, she asks you to check that every copy includes the same expiration.',
      'A second order arrives bearing the expiration date but no issuing desk.',
    ],
    [
      'Safe Address',
      'A clerk confirms receipt by reading a protected witness number. You keep the identity and the originals in separate compartments of your folio. The agreement only buys enough time to send the witness somewhere safer.',
      'The destination writes asking for an explanation of a second transport request.',
    ],
    [
      'Municipal Escrow',
      'June witnesses Ora’s safe passage order and accepts the sealed extracts into municipal escrow. The agreed release date is indelible. People can see when the escrow is due to open from the public receipt.',
      'A party to the agreement asks June to register an extension signed by only one side.',
    ],
    [
      'An Enforceable Seal',
      'June prepares a public receipt that names no witnesses. The extracts remain in the binder’s drawer while the city verifies the protected transfer. One stamp adds a consequence for a missed delivery.',
      'The appointed reviewer receives a sealed challenge to the agreement before opening day.',
    ],
    [
      'Two Sign-Offs',
      'The two readers hold different approved extracts. Ora checks her safe passage order with each and calls from the destination. The embargo starts the moment both receipts are in the hearing record.',
      'One reader’s embargo receipt is missing from the transcript although the other stores its carbon.',
    ],
    [
      'The Agreement in Pieces',
      'Each custodian can confirm one part of the agreement. W-03 travels while neither custodian can disclose an address alone. Together the readers preserve the written terms and a deadline for demanding the rest.',
      'The protected witness sends a receipt for an unplanned stop between the two custodians.',
    ],
  ],
  fracture: [
    [
      'A Family Edition',
      'Emma releases the paper chronology while the public report narrates the same events in a different order. Ora reads the times into both records. The auditorium makes room for two timelines and a joint table of dates.',
      'A family member identifies a third copy that uses a different calendar.',
    ],
    [
      'A Room for Two Copies',
      'Emma displays the original sleeve and the edited caption beside each other. W-03’s deposition annotates both without a name. Residents gather on opposite sides of the reading room and dispute the same small detail.',
      'Someone arrives holding a copy whose caption had never appeared in either dossier.',
    ],
    [
      'Morning and Evening',
      'Mara puts one docket in the morning edition and the reply in the evening edition. Ora gives an interview that both editions carry word for word. The editorial office receives two groups of readers who believe they saw different witnesses.',
      'An early copy of the evening edition attributes the reply to a different desk.',
    ],
    [
      'Two Desks',
      'The printed report and the source book sell out on the same morning. Mara protects W-03 while readers start making charts of the differences. At the following session the same printed sentence is read with opposite emphasis.',
      'A reader spots a common punctuation error in both printed accounts.',
    ],
    [
      'The Parallel Record',
      'You publish two documents that share an index. Ora’s testimony appears in both, and anyone can ask which conclusion travels beyond what the testimony establishes. The case stays open because the city wants both read aloud.',
      'An unmatched entry appears in only one copy of the shared index.',
    ],
    [
      'Rival Dockets',
      'The public panel posts a paired docket. Your copy keeps the witness attribution under seal, visible to neither faction. The provenance column becomes the only column both factions cite without corrections.',
      'A disputed name appears in a printed docket that should contain only witness numbers.',
    ],
    [
      'The Paired Register',
      'June shelves one dossier with the counterfoil and the other with its disputed reproduction. Ora stands at the bench while both accounts are checked. The clerk adds a correction that belongs to the comparison record itself.',
      'One archive catalogue lists a comparison record filed before either deposit.',
    ],
    [
      'A Corridor of Readers',
      'The city racks two bound agendas in the municipal hall. W-03 uses the shared line number to address both. The witnesses remain protected while the panels argue over how to acknowledge a source they share.',
      'The hall schedule assigns the same evidence number to two different hearings.',
    ],
    [
      'Each Side’s Key',
      'The two custodians release rival readings and the source marks needed to compare them. Ora signs across both records. Nobody at the first hearing gets to introduce a claim without saying which version it came from.',
      'A third distributor claims its version predates the paired opening.',
    ],
    [
      'Crossed Wires',
      'Each reader publishes a lawful extract and challenges a different statement in the same official account. They keep W-03 out of both public books. The empty attribution fields direct Greyhaven to the shared evidence instead.',
      'A simultaneous correction from both repositories contains different timestamps.',
    ],
  ],
  inheritance: [
    [
      'Permission Line',
      'Emma gives Subject 07 permission to curate the caption if the physical print stays credited. Ora signs a paper account of the event. Subject 07 prints the first caption, then adds the contributor’s separate correction.',
      'Subject 07 asks Emma who should authorize a photograph with two claimants.',
    ],
    [
      'The Contributors’ Album',
      'Emma seals W-03’s statement and transfers the approved fragments. Subject 07 makes an album page for every contributor. One page has a red pencil mark selecting which words it may carry onward.',
      'A contributor asks Subject 07 to take back a sentence already used in a public exhibit.',
    ],
    [
      'Byline 07',
      'Mara records 07’s name above an explanation of how the column was assembled. Ora gives her own signed account beside it. The first letter to the editor asks who can correct the assembled speaker.',
      'Mara receives a reply signed with the composite’s name and a contributor’s hand.',
    ],
    [
      'A Voice With Footnotes',
      'Mara releases 07’s first approved audio clip and the slips that describe who supplied each part. W-03 stays behind a witness number. The assembled speaker pauses before the only line it has permission to call its own.',
      'An audio editor challenges a credit attached to the first second of the recording.',
    ],
    [
      'Named Sources',
      'You transfer the record by naming its contributors one at a time. Ora signs last. Subject 07 asks for a separate field for what it inferred from them. The first exhibit has two blank lines for future corrections.',
      'One speaker requests a correction to an exhibit that the composite never published.',
    ],
    [
      'The Right to Amend',
      'You leave the witness key sealed and give Subject 07 custody with explicit correction rights. The first thing it chooses to publish is a record of what it is unsure of. It asks for someone outside the archive to check it.',
      'Subject 07 leaves an appeal in your inbox from a person absent from the contributor register.',
    ],
    [
      'Certificate of Custody',
      'June records Subject 07 as the steward of its assembled record. Ora certifies the timeline on paper. A municipal reader can verify the handover and can see where 07 recorded its first separate choice.',
      'A ceramicist asks June why the register carries two different transfer certificates.',
    ],
    [
      'An Account by Consent',
      'The bindery files the approved fragments under their contributors. The witness key stays sealed. Subject 07 can use the archive to describe itself and sends any contested part back to its owner for review.',
      'A consent slip is returned marked “shared use,” although the archived slip says “single use.”',
    ],
    [
      'One Voice, Two Receipts',
      'The two custodians confirm a transfer to Subject 07 in separate ink. Ora introduces herself as a witness while 07 reads the assembly record. The first disagreement goes on the page alongside the statement that prompted it.',
      'The paired custodians see matching corrections from two people who have never met.',
    ],
    [
      'The Unclaimed Pronoun',
      'The paired readers keep the hidden witness’s key and grant 07 custody of the consented pieces. It writes “I” on a fresh page and leaves a second line where the contributors can answer.',
      'Subject 07 receives a signed message from someone who recognizes the voice as their own.',
    ],
  ],
}
