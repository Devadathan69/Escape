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
    description: 'Two public dossiers force Mazhakkunnu to examine their disagreements.',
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
      'Anu carries the print to the ward office in a rice bag. Bindu signs beside the original household entry. The clerk reopens eleven claims, beginning with No. 17. By evening Nikhil has sent a wet photograph of the lane from inside the gate.',
      'Anu receives a thank-you card written in the other child’s handwriting.',
    ],
    [
      'A Name in the Envelope',
      'The clerk keeps W-03’s name under seal. Anu reads the signed time aloud and the hearing accepts the paper carbon. No. 17 goes back into the register while your mother is still sitting in the queue.',
      'A second protected witness asks Anu to identify an unsigned photograph.',
    ],
    [
      'Stop the Press',
      'Fathima watches Bindu point out the wrong four seconds on the evening edition’s screen. She stops the dispatch and publishes the correction beside the untouched material. Tomorrow’s front page begins with the original record.',
      'Fathima finds a previous edition with the same four seconds removed.',
    ],
    [
      'The Anonymous Byline',
      'Varsha Records prints a list of likely sources. Fathima gives the court the numbered sleeve, and W-03’s testimony goes into the published index under seal. Three people on the list ask to testify of their own accord.',
      'A source leaves a folded newsroom pass at the public evidence desk.',
    ],
    [
      'The Clerk’s Chair',
      'You unlock the folio in front of a room that has been waiting all morning. Bindu sits in the clerk’s spare chair and explains the receipt before anyone can call it an itinerary. You hand over the original with a public release attached.',
      'The clerk returns a receipt stamped with a case number already closed.',
    ],
    [
      'Quiet Publication',
      'You release the floor plan and the approved extracts at six. The attribution key stays in your desk. The resulting inquiry starts by inviting anyone whose photograph was altered to check the catalogue in person.',
      'A petition arrives with the same name written in four different hands.',
    ],
    [
      'Counterfoil 20',
      'Jaya sets counterfoil 20 on the reading-room desk. Bindu proves where Nikhil signed and the clerk reopens the claims along the erased lane. Anu calls you when the number 17 appears on the portal beside a human signature.',
      'June finds counterfoil 20 inside a sealed packet numbered 19.',
    ],
    [
      'A Redacted Ledger',
      'The bindery opens its reading room on Saturday. The public can check dates and custody marks while W-03’s name stays in a locked drawer. By noon the original record has outlasted two rebuttals.',
      'Someone brings a ledger whose redactions leave a new pattern.',
    ],
    [
      'Both Keys',
      'The two custodians slide their pages together. Bindu signs across the joint, and the inquiry reproduces the seam as part of its public record. Each custodian keeps an authenticated half after the hearing.',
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
      'Anu brings one chair in from the veranda. Bindu gives her statement behind the closed shutters of Janatha Reading Room. Nikhil calls when his protection order comes through and asks whether anybody still has the key.',
      'Bindu returns to the waiting room after closing and finds a second visitor slip.',
    ],
    [
      'A Door Held Open',
      'W-03’s witness sleeve stays sealed. Anu receives the original and shares only the ward number. The lane waits for its hearing. One night the upstairs light comes on while all three of you are sitting downstairs.',
      'Anu’s next appointment has two locations and one time.',
    ],
    [
      'Embargo',
      'Fathima moves the press proofs into a cabinet after Bindu finishes the deposition. She pins its accepted receipt to the door so staff can see the story has a destination. The proofs have instructions for when the witness consents to release.',
      'The printer delivers a proof with tomorrow’s embargo time already crossed out.',
    ],
    [
      'Blank Name Field',
      'A delivery arrives in Fathima’s office with the signature field covered. She reads the consent aloud and stores the deposition under W-03’s number. A source reads the follow-up in an empty booth across town.',
      'A second consent form uses the same witness number.',
    ],
    [
      'Counter Signature',
      'Bindu takes your chair while you draft the transfer record. She signs each page and asks for the carbon. You reserve your finding for an independent hearing and she takes the carbon home in a brown envelope.',
      'A clerk asks for the carbon specifically, before seeing the finding.',
    ],
    [
      'The Key Stays Here',
      'You lock the attribution key in the folio and deliver the approved pages to the hearing officer. Acknowledgement comes back as a single ding. You can date the silence by the clock that still runs.',
      'The follow-up request specifically asks for the physical folio.',
    ],
    [
      'Night Deposit',
      'Bindu walks June through the sequence one more time after the bindery closes. The municipal officer seals the testimony and enters Bindu only on the receipt. There is a regular opening hour for the truth now.',
      'An overnight deposit in the same drop box contains a living witness’s corrections.',
    ],
    [
      'Reader by Appointment',
      'June registers W-03 behind the bindery counter under a false-facing sleeve with a real tally number. The testimony can be opened by an independent hearing with consent. The outer tag says only “Held.”',
      'An appointment request quotes a phrase only the sealed reader should know.',
    ],
    [
      'Half the Testimony',
      'One reader holds Bindu’s signed statement and the other holds its attachments. Bindu visits them both, and both acknowledgements reach the clerk on time. Each custodian independently records the other’s consent terms.',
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
      'Varsha Records closes the appeal as an address error. Anu puts the physical print back over the cooker clock. The portal still returns a blank. The landline begins to ring every time the power fails.',
      'Anu receives a notice that the album has been indexed under a new surname.',
    ],
    [
      'Family Correspondence',
      'Anu turns off the computer when a second document arrives asking the missing households to prove they existed. W-03 keeps a carbon. At five the bus drives past the lane without slowing down.',
      'The next envelope from the panchayat has the correct date written on the back.',
    ],
    [
      'Second Edition',
      'Fathima’s headline reaches the corner newsstand. The lawsuit letter catches up with it before lunch. Bindu signs a final note, which Fathima files next to a marked copy of the morning paper.',
      'An independent newsstand retains a first edition with a longer quotation.',
    ],
    [
      'A Blank Frame',
      'Varsha Records disputes the packet. Fathima removes the disputed page and runs an empty rectangle in the paper under the words “Pending authentication.” The sealed interview still has time to reach another editor.',
      'A reader mails a photograph of what the missing rectangle once held.',
    ],
    [
      'Returned to Sender',
      'You find the original packet in your own inbox with the distribution sheet folded inward. Bindu’s signature still shows where the fold cuts the paper. Varsha Records’s copy sits in the publishable file and yours sits on your desk.',
      'The returned wrapper arrives bearing a handwritten signature from an unknown clerk.',
    ],
    [
      'The Dark Desk',
      'The public index drops the case number. The folio retains the attribution under seal and the raw time marks outside it. One desk lamp remains on at the records office after everybody leaves.',
      'Your copy of the case receives a new service stamp while the office is closed.',
    ],
    [
      'Deposit Without a Hearing',
      'June seals the reading room deposit and witnesses Bindu’s addition to the register. An official letter declines to reopen the case. June files it in the same slot as the signed evidence and marks both with the same date.',
      'A municipal examiner requests a case Varsha Records announced as destroyed.',
    ],
    [
      'A Return Date',
      'The city issues a receipt without setting a hearing. June slides it under the packet with W-03’s name still covered. The independent registry keeps an annual reminder to review the refusal.',
      'The first review reminder is delivered eleven months early.',
    ],
    [
      'Receipts in Separate Cities',
      'Varsha Records wins its initial challenge. Bindu’s signature survives in one location, the source ledger in another. One custodian refuses a buyout offer and forwards its counterfoil to the other.',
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
      'The report names Biju, and his photograph appears beside the district notice. At the kitchen table Bindu shows Anu the duplicate with the time he was helping Nikhil. They put it back in the file that will be needed for his appeal.',
      'Anu asks you to meet a person who still has a key to Biju’s office.',
    ],
    [
      'A Family Correction',
      'The witness code stays locked in Anu’s sleeve. The contractor’s summary travels from phone to phone with Biju’s name in the preview. The first door he knocks on that night has a light on and nobody answers.',
      'A letter addressed to Biju is forwarded through Anu’s mailbox.',
    ],
    [
      'The Retraction',
      'Fathima reads Bindu’s named rebuttal under the same photograph that carried the allegation. The newsroom publishes the correction by evening, and the printed docket still names him. You can follow the difference by walking between two street corners.',
      'Biju leaves Fathima the first evidence that somebody anticipated the accusation.',
    ],
    [
      'A Source in Shadow',
      'Fathima keeps W-03 anonymous while the panchayat asks for a named witness to reopen the charge. The published correction cites the parts readers can check. At the station the official docket stays on screen.',
      'A colleague offers a second independent account if given the original carbon.',
    ],
    [
      'A Docket Returned',
      'The clerk brings your allegation back to the desk after Bindu signs an objection. You can date the false routing against the authentic record while looking at both in the same tray. The original accusation already has a seal.',
      'A blank withdrawal form carries your desk number in the witness field.',
    ],
    [
      'Objection Under Seal',
      'You lodge the time card under seal after discovering your mistake. The first case stays visible and your objection receives a new number. The recipient of the accusation requests access to your closing report.',
      'An advocate asks you to reconstruct who first carried the flawed file.',
    ],
    [
      'The Counterfoil’s Objection',
      'June joins Bindu’s signed carbon to a distribution receipt and files it as independent evidence. The evidence registry gives everyone a way to trace the error. By then Biju’s belongings are waiting at another door.',
      'A courier brings June a parcel dispatched under Biju’s name after his badge was closed.',
    ],
    [
      'Two Dockets at Noon',
      'The bindery issues a protected correction signed by its clerk. The court lists the correction and the accusation side by side. Varsha Records chooses to display only one in its directory.',
      'A court duplicate shows the accusation was entered twice from separate desks.',
    ],
    [
      'The Second Half',
      'One custodian shows where Biju signed for the archive. Bindu’s statement puts the false account on the other half. The two readers sign a challenge and send it to the people who already saw the headline.',
      'The first signatory on their reply is the person you named.',
    ],
    [
      'The Red Thread',
      'Two custodian numbers appear under a joint challenge, followed by W-03. One number has been typed over with Biju’s personnel code. The signed halves make the substitution legible again.',
      'Someone matching the overwritten number requests a meeting with both readers.',
    ],
  ],
  'last-memory': [
    [
      'The Unplugged Clock',
      'Anu takes the original back. Bindu reads the last bus departure from paper while the ORION console shuts down. A neighbour knocks for a copy of her mother’s statement. You can give her a page with the corrections still on it.',
      'A handwritten photograph request arrives after the patient register is closed.',
    ],
    [
      'Sleeve Reverse',
      'You pull the last connection. Anu writes W-03 on the unused copy and brings it home. When she opens the album again, the caption stays where she left it. In the photo the upstairs light is on.',
      'Anu finds a photograph in the album enrolled under an unnamed contributor.',
    ],
    [
      'End of Transmission',
      'Fathima broadcasts Bindu’s description of the last image over the station’s closing tone. The image is an unretouched print. She saves the original in a separate cabinet as the reconstruction reader shuts down.',
      'An old broadcaster asks Fathima to identify a voice omitted from the shutdown tape.',
    ],
    [
      'No Replay Scheduled',
      'The newsroom publishes a public record of the shutdown. Fathima keeps W-03’s private account on its original reel. Viewers ask for a replay that evening, and the station shows the paper register.',
      'A listener sends a tape that was cut from a different evening edition.',
    ],
    [
      'Manual Close',
      'Bindu witnesses your press of the power switch. The output stops halfway through a sentence while the verified archive stays open. You write the final time on the sleeve with a pencil.',
      'A request for a final correction arrives marked one minute after the switch was thrown.',
    ],
    [
      'A Paper Original',
      'You place the verified papers in the folio and lock the attribution key in a second compartment. ORION leaves a cursor after its last word. The patient record is empty there until the owner chooses to write.',
      'A patient requests removal of an entry written after the recorded shutdown.',
    ],
    [
      'Municipal Switchboard',
      'June receives the physical register and Bindu signs the delivery docket. The last machine tone travels through an unused line in the bindery. The switchboard log receives one handwritten line before the wires cool.',
      'The retired switchboard’s ledger shows an additional unscheduled call.',
    ],
    [
      'The Cold Stack',
      'The verified memories move to a drawer in the municipal archive. The witness key stays sealed separately. A child opens one drawer and asks for a copy of a picture, exactly as the drawer holds it.',
      'A new reader asks for a page whose reading slip is stamped before it was written.',
    ],
    [
      'Each Half a Goodbye',
      'The two custodians witness the shutdown with Bindu. Each keeps part of the consent register on paper. Together they send its owners instructions for recovering their own histories.',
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
      'The ward adopts a rule that any generated line must show where it came from. Bindu uses the new desk to correct her own record. Anu puts the old paper beside the screen when she brings Nikhil in to read the result.',
      'The family receives a notice of consent filed for an earlier edition of the archive.',
    ],
    [
      'The Quiet Charter',
      'ORION leaves a blank beside W-03 while Anu watches. The new charter keeps the address out of the export. Next door, three families wait for their claims to be read with the paper in the room.',
      'Anu finds an access request written in the project’s old consent language.',
    ],
    [
      'Public Ledger',
      'Fathima publishes the signed audit alongside Bindu’s testimony. Residents can open the source receipt behind every new caption. The first challenge takes four minutes to reach the oversight desk.',
      'Fathima’s first audit query points to a project missing from the charter.',
    ],
    [
      'Wrapped Sources',
      'The paper prints the new audit rules with the witness fields covered. ORION names sources by number and the clerk retains consent in sealed custody. Someone writes to W-03 through the oversight desk without learning a name.',
      'A redaction challenge asks whether a sealed duplicate can serve as its own witness.',
    ],
    [
      'The Refusal',
      'At your desk, Bindu asks ORION the question it used to answer with confidence. It returns four words: “I cannot establish that.” She signs the test and you post its underlying observations beside it.',
      'ORION leaves a refusal addressed personally to the investigator.',
    ],
    [
      'Closed Hearing',
      'You submit the audit under seal. The charter makes space for a protected objection and leaves a blank until a source consents to be heard. The first person to use that space recognizes the old print.',
      'An anonymous hand passes a dissenting audio reel through the desk window.',
    ],
    [
      'Civic Control',
      'Jaya lets the independent desk keep the carbon. Bindu reads the original while the supervised console corrects the Ward Five register. ORION leaves the line about where Nikhil went blank.',
      'June flags a consent form Varsha Records filed after losing custody.',
    ],
    [
      'The Municipal Lock',
      'June retains the key to W-03’s identity in the paper index. ORION is allowed to flag a contradiction and open an independent review request. The municipal chair signs the first request by hand.',
      'The review request cites a previous charter with the same registry number.',
    ],
    [
      'Two-Reader Charter',
      'Both readers must approve a reconstructed memory for publication. Bindu signs the first trial, then withdraws her approval and watches the system move the draft back to private review. The withdrawal stays on both records.',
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
      'Anu brings the earlier print into the reading room. Bindu lets you read the bus tally signed on the back. Nikhil wrote the questions, and Biju kept the route to the answers. Their last deposit contains a cassette neither of them catalogued.',
      'Anu opens a print sleeve with a fresh relay margin inside.',
    ],
    [
      'Please Keep Both',
      'Anu supplies the half of the stamp that matches W-03’s sealed slip. The two readers leave you the duplicated originals. Under a label dated 2004, the tape has a voice you recognise as your own.',
      'A family snapshot arrives with a signature belonging to the Archivist relay.',
    ],
    [
      'Beyond the Bylines',
      'Fathima follows the routing mark to Biju and reads Nikhil’s first instruction from the opposite page. Bindu confirms the path. The next case reaches her desk with its custody already separated from the byline.',
      'The newsroom receives an old spool with the relay’s paired marks.',
    ],
    [
      'Source Register',
      'Fathima files both relay marks under W-03’s coded testimony. Two readers can authenticate a story before the editor sees the names. She builds the first edition from their agreed excerpts.',
      'A witness leaves one relay mark and asks for a particular second reader.',
    ],
    [
      'The Third Signature',
      'Bindu enters the first two signatures as Nikhil and Biju. She leaves a third line for the person who reconstructed the case. You write the date and find a fresh case number when you turn the page.',
      'Your third line is cited on a record you have never opened.',
    ],
    [
      'Margin Key',
      'You arrange the twelve marks in their original order. The attribution stays sealed, and the names of the relay’s two makers appear beside their actual routing instructions. A drawer opens with an unclaimed record inside.',
      'The unclaimed record requests a second reader by your old desk number.',
    ],
    [
      'Register of Readers',
      'June records Nikhil and Biju as two custodians of the relay. Bindu signs the routing chain across the paper joint. The city files a new blank register in the same drawer for the next case.',
      'June finds a register with a matching title and an earlier filing date.',
    ],
    [
      'An Unlisted Shelf',
      'The bindery covers W-03’s name on the public register and keeps the two makers’ signatures visible. The relay asks the people of Mazhakkunnu for things they have kept away from the official history.',
      'Someone makes the first unlisted deposit without writing down a name.',
    ],
    [
      'Right of Reply',
      'The paired readers compare Nikhil’s instructions to Biju’s receipts. Bindu confirms each half separately, and two independent copies establish who kept the relay open. Both readers reserve a space for a dissenting annotation.',
      'A dissent arrives whose writer has access to only one half of the original.',
    ],
    [
      'Unsigned Relay',
      'The sealed witness slip opens the paired readers’ deposit. Nikhil wrote the questions and Biju assembled the relay. A cassette with a 2004 accession is sitting underneath their papers. Your voice is on it.',
      'The tape’s label gives a second house number that the Ward Five index has never listed.',
    ],
  ],
  bargain: [
    [
      'One Evening’s Terms',
      'Anu signs for the print before the meeting. Bindu keeps her name on the protection order. Nikhil calls from the gate, and you wait while Anu checks who else has come up the lane.',
      'The first scheduled review is announced under an unfamiliar negotiator’s name.',
    ],
    [
      'Consent Before Dawn',
      'W-03 submits a sealed statement. Anu signs for a stay on the release and a right for the affected families to inspect the paper. By the time the protection order arrives, the office lights have gone out.',
      'The protected contact requests an interview hours before curfew.',
    ],
    [
      'Embargo in Writing',
      'Fathima reads Bindu the terms before filing the packet. She obtains a witness protection receipt and sets the amended publication date in type. Varsha Records sends a denial that sounds remarkably like the agreement.',
      'A revoked clause surfaces on an earlier marked-up copy of the embargo.',
    ],
    [
      'Last Copy at the Newsdesk',
      'Fathima hands over the approved packet and keeps a copy of the consent receipt. W-03 moves under the court’s protection that night. The edition that was due out at eight carries one small statement on page two.',
      'A source claims the other side is already circulating a longer edition.',
    ],
    [
      'Signed in the Hall',
      'Bindu signs just outside the hearing room. You hold the record for the agreed period and obtain a written protection order in return. Before leaving, she asks you to check that every copy includes the same expiration.',
      'A second order arrives bearing the expiration date but no issuing desk.',
    ],
    [
      'Safe Address',
      'A clerk confirms receipt by reading a protected witness number. You keep the identity and the originals in separate compartments of your folio. The agreement only buys enough time to send the witness somewhere safer.',
      'The destination writes asking for an explanation of a second transport request.',
    ],
    [
      'Municipal Escrow',
      'June witnesses Bindu’s safe passage order and accepts the sealed extracts into municipal escrow. The agreed release date is indelible. People can see when the escrow is due to open from the public receipt.',
      'A party to the agreement asks June to register an extension signed by only one side.',
    ],
    [
      'An Enforceable Seal',
      'June prepares a public receipt that names no witnesses. The extracts remain in the binder’s drawer while the panchayat verifies the protected transfer. One stamp adds a consequence for a missed delivery.',
      'The appointed reviewer receives a sealed challenge to the agreement before opening day.',
    ],
    [
      'Two Sign-Offs',
      'The two readers hold different approved extracts. Bindu checks her safe passage order with each and calls from the destination. The embargo starts the moment both receipts are in the hearing record.',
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
      'The ward website prints two versions. Anu’s copy has the survey date and Bindu’s original times. The contractor’s copy still says the lane was empty. People lay old electricity bills across the counter until there is no space to stamp anything.',
      'A family member identifies a third copy that uses a different calendar.',
    ],
    [
      'A Room for Two Copies',
      'W-03’s times run in one column and the copied export in another. Anu brings the print to the public reading. A clerk starts a third list for the people who recognise their house in both accounts.',
      'Someone arrives holding a copy whose caption had never appeared in either dossier.',
    ],
    [
      'Morning and Evening',
      'Fathima puts one docket in the morning edition and the reply in the evening edition. Bindu gives an interview that both editions carry word for word. The editorial office receives two groups of readers who believe they saw different witnesses.',
      'An early copy of the evening edition attributes the reply to a different desk.',
    ],
    [
      'Two Desks',
      'The printed report and the source book sell out on the same morning. Fathima protects W-03 while readers start making charts of the differences. At the following session the same printed sentence is read with opposite emphasis.',
      'A reader spots a common punctuation error in both printed accounts.',
    ],
    [
      'The Parallel Record',
      'You publish two documents that share an index. Bindu’s testimony appears in both, and anyone can ask which conclusion travels beyond what the testimony establishes. The case stays open because the panchayat wants both read aloud.',
      'An unmatched entry appears in only one copy of the shared index.',
    ],
    [
      'Rival Dockets',
      'The public panel posts a paired docket. Your copy keeps the witness attribution under seal, visible to neither faction. The provenance column becomes the only column both factions cite without corrections.',
      'A disputed name appears in a printed docket that should contain only witness numbers.',
    ],
    [
      'The Paired Register',
      'June shelves one dossier with the counterfoil and the other with its disputed reproduction. Bindu stands at the bench while both accounts are checked. The clerk adds a correction that belongs to the comparison record itself.',
      'One archive catalogue lists a comparison record filed before either deposit.',
    ],
    [
      'A Corridor of Readers',
      'The city racks two bound agendas in the municipal hall. W-03 uses the shared line number to address both. The witnesses remain protected while the panels argue over how to acknowledge a source they share.',
      'The hall schedule assigns the same evidence number to two different hearings.',
    ],
    [
      'Each Side’s Key',
      'The two custodians release rival readings and the source marks needed to compare them. Bindu signs across both records. Nobody at the first hearing gets to introduce a claim without saying which version it came from.',
      'A third distributor claims its version predates the paired opening.',
    ],
    [
      'Crossed Wires',
      'Each reader publishes a lawful extract and challenges a different statement in the same official account. They keep W-03 out of both public books. The empty attribution fields direct Mazhakkunnu to the shared evidence instead.',
      'A simultaneous correction from both repositories contains different timestamps.',
    ],
  ],
  inheritance: [
    [
      'Permission Line',
      'Anu hands the original to the independent trust holding Subject 07’s corrected statements. Bindu attests that each of the three voice owners can take back their own copy. The first correction restores a neighbour’s application that had been signed by someone who never existed.',
      'Subject 07 asks Anu who should authorize a photograph with two claimants.',
    ],
    [
      'The Contributors’ Album',
      'The trust seals the witness number and corrects the synthetic statement in the ward file. Anu waits while each donor chooses what can stay. Subject 07’s final voice note leaves three separate signatures.',
      'A contributor asks Subject 07 to take back a sentence already used in a public exhibit.',
    ],
    [
      'Byline 07',
      'Fathima records 07’s name above an explanation of how the column was assembled. Bindu gives her own signed account beside it. The first letter to the editor asks who can correct the assembled speaker.',
      'Fathima receives a reply signed with the composite’s name and a contributor’s hand.',
    ],
    [
      'A Voice With Footnotes',
      'Fathima releases 07’s first approved audio clip and the slips that describe who supplied each part. W-03 stays behind a witness number. The assembled speaker pauses before the only line it has permission to call its own.',
      'An audio editor challenges a credit attached to the first second of the recording.',
    ],
    [
      'Named Sources',
      'You transfer the record by naming its contributors one at a time. Bindu signs last. Subject 07 asks for a separate field for what it inferred from them. The first exhibit has two blank lines for future corrections.',
      'One speaker requests a correction to an exhibit that the composite never published.',
    ],
    [
      'The Right to Amend',
      'You leave the witness key sealed and give Subject 07 custody with explicit correction rights. The first thing it chooses to publish is a record of what it is unsure of. It asks for someone outside the archive to check it.',
      'Subject 07 leaves an appeal in your inbox from a person absent from the contributor register.',
    ],
    [
      'Certificate of Custody',
      'June records Subject 07 as the steward of its assembled record. Bindu certifies the timeline on paper. A municipal reader can verify the handover and can see where 07 recorded its first separate choice.',
      'A ceramicist asks June why the register carries two different transfer certificates.',
    ],
    [
      'An Account by Consent',
      'The bindery files the approved fragments under their contributors. The witness key stays sealed. Subject 07 can use the archive to describe itself and sends any contested part back to its owner for review.',
      'A consent slip is returned marked “shared use,” although the archived slip says “single use.”',
    ],
    [
      'One Voice, Two Receipts',
      'The two custodians confirm a transfer to Subject 07 in separate ink. Bindu introduces herself as a witness while 07 reads the assembly record. The first disagreement goes on the page alongside the statement that prompted it.',
      'The paired custodians see matching corrections from two people who have never met.',
    ],
    [
      'The Unclaimed Pronoun',
      'The paired readers keep the hidden witness’s key and grant 07 custody of the consented pieces. It writes “I” on a fresh page and leaves a second line where the contributors can answer.',
      'Subject 07 receives a signed message from someone who recognizes the voice as their own.',
    ],
  ],
}
