// Per-app content for the plain-language layer of each app page: an everyday
// example, buyer-facing outcomes (who gains what, not a repeat of the features), FAQs and the technical terms the page uses
// (keys of src/content/glossary.js). Claims stay within the platform's docs/apps.
export const appExtras = {
    spc: {
        plain: 'Like the fuel gauge in a car, which warns you before the tank is empty, SPC watches your measurements and warns you when the process starts to drift, before parts go out of tolerance.',
        advantages: [
            { who: 'Quality engineer', title: 'Fewer parts made out of tolerance', text: 'You hear about a drift while the parts are still good, not when the gauge room finds them later.' },
            { who: 'Supervisor', title: 'Less time copying numbers', text: 'Nobody transcribes gauge readings or draws charts at the end of the shift.' },
            { who: 'Customer audit', title: 'Capability you can defend', text: 'Every limit change has a reason and a date, so the Cpk you show can be traced back to its data.' },
        ],
        faqs: [
            { q: 'Do we have to enter measurements by hand?', a: 'No. Measurements from Gorad Vision and machine values from Gorad Connect arrive automatically. Manual entry is there for hand gauges.' },
            { q: 'Which rules does it check?', a: 'Western Electric rules 1–4 and Nelson rules 1–8 on the main chart, plus EWMA and CUSUM charts for small, slow shifts.' },
            { q: 'Can anyone change the control limits?', a: 'No. Quality locks the limits with a reason and by confirming their password. Each lock is a new, recorded revision.' },
            { q: 'We make many part numbers in short runs. Does SPC still work?', a: 'Yes. Short-run charts (DNOM and Z-MR) let different part numbers share one chart against their own nominal values.' },
        ],
        terms: ['SPC', 'Control limits', 'Subgroup', 'Nelson rules', 'Cp / Cpk', 'EWMA / CUSUM'],
    },
    'ncr-capa': {
        plain: 'An NCR is the case file for a problem, like a patient file at a hospital: what happened, how it was contained, what caused it, what was done about it, and proof that the cure worked.',
        advantages: [
            { who: 'Quality engineer', title: 'Problems are not forgotten', text: 'A rising reject rate becomes a case with an owner, instead of an email that gets buried.' },
            { who: 'Plant manager', title: 'Fixes that stay fixed', text: 'You see whether the reject rate really fell after the corrective action, not just that the form was closed.' },
            { who: 'Customer audit', title: 'One file per problem', text: 'Containment, cause, action and proof sit in one record you can hand to an auditor.' },
        ],
        faqs: [
            { q: 'Can NCRs be raised automatically?', a: 'Yes, by rules: a number of rejects, a reject rate above your limit, or an SPC violation. Rules are off until quality switches them on.' },
            { q: 'Do we have to use 8D?', a: '8D is the default template. Templates are versioned, so a new version never changes NCRs that are already open.' },
            { q: 'Can a closed NCR be edited?', a: 'No. Closed NCRs are read-only. Reopening one needs a reason and is counted.' },
            { q: 'Can an NCR change an inspection result?', a: 'No. NCR only reads results. It never changes a verdict or sends anything to a PLC.' },
        ],
        terms: ['NCR', 'CAPA', '8D', 'Containment', 'Disposition', 'Concession'],
    },
    'calibration-msa': {
        plain: 'A gauge is like a kitchen scale: if it is off, every measurement you take is off. Calibration checks the scale against a known weight. MSA checks whether the whole measuring process, gauge and people together, is good enough to trust.',
        advantages: [
            { who: 'Quality engineer', title: 'No surprise findings at audit', text: 'An overdue or failed gauge is caught by the system, not by the auditor.' },
            { who: 'Measurement', title: 'Numbers you can trust', text: 'A Gauge R&R study shows whether a measurement is good enough before decisions are made on it.' },
            { who: 'SPC users', title: 'Charts built on sound gauges', text: 'SPC knows when a gauge is out of use, so a bad gauge cannot quietly feed a chart.' },
        ],
        faqs: [
            { q: 'What happens when a calibration fails?', a: 'The gauge is quarantined. A later passing calibration does not release it by itself; quality must return it to service.' },
            { q: 'Which Gauge R&R methods are used?', a: 'ANOVA and the average-and-range method, following the AIAG MSA reference behaviour.' },
            { q: 'Is the Gauge R&R result a certification?', a: 'No. It is a statistical aid to decide whether a measurement system is good enough.' },
            { q: 'What about a gauge that has never been calibrated?', a: 'It counts as overdue from the day it is registered.' },
        ],
        terms: ['Calibration', 'MSA', 'Gauge R&R', '%GRR', 'ndc', 'Quarantine'],
    },
    'line-performance': {
        plain: 'OEE answers one question: of all the good parts this machine could have made today, how many did it actually make? Line Performance works that out from the machine’s own signals and shows where the rest were lost.',
        advantages: [
            { who: 'Plant manager', title: 'One OEE everyone agrees on', text: 'The number comes from the machines, so meetings start from the same figures.' },
            { who: 'Production engineer', title: 'Know where the time went', text: 'Stops come with reasons, so the biggest losses are clear and can be worked on first.' },
            { who: 'Shift lead', title: 'Less paperwork', text: 'The shift report is ready when the shift ends, without a sheet to fill in.' },
        ],
        faqs: [
            { q: 'Where does the data come from?', a: 'Machine states and counts come from your PLCs through Gorad Connect. Quality comes from good and reject counts, or from Gorad Vision verdicts.' },
            { q: 'What if the readings stop for a while?', a: 'That time is shown as “no data”. It is never counted as running, so OEE is never flattered.' },
            { q: 'What if we don’t know the ideal cycle time?', a: 'The result is marked incomplete instead of showing 0 % or 100 %. You can set ideal cycle times per machine and per part.' },
            { q: 'Does it control the machine?', a: 'No. Line Performance never writes to a PLC.' },
        ],
        terms: ['OEE', 'Availability', 'Performance', 'Andon', 'Ideal cycle time', 'Downtime'],
    },
    maintenance: {
        plain: 'Instead of a phone call and a paper note when a machine breaks down, a work order opens itself the moment the machine stops. And planned maintenance reminds you before parts wear out, not after.',
        advantages: [
            { who: 'Maintenance lead', title: 'Faster response to breakdowns', text: 'The work order exists the moment the machine stops, with the machine and time already filled in.' },
            { who: 'Plant manager', title: 'Fewer surprise breakdowns', text: 'Planned servicing comes due on time, by date, usage or condition, instead of when someone remembers.' },
            { who: 'Technician', title: 'Less running back and forth', text: 'Orders, checklists and spares are on the phone or tablet at the machine, even without network.' },
        ],
        faqs: [
            { q: 'How are breakdown orders created?', a: 'From Line Performance (an Andon call or a recorded stop), or from a machine fault signal through Gorad Connect. Each site picks one source, so one stop never opens two orders.' },
            { q: 'Do we need Line Performance?', a: 'No. Without it, breakdowns can come from a fault signal through Connect, or orders can be opened by hand.' },
            { q: 'Can technicians work without network?', a: 'Yes. The technician page works offline and shows changes as pending until they are sent.' },
            { q: 'What kinds of preventive maintenance are supported?', a: 'Calendar plans, usage plans (for example running hours or strokes) and condition plans, each with a tolerance window.' },
        ],
        terms: ['Work order', 'Preventive maintenance', 'Breakdown', 'MTBF / MTTR', 'Safety-critical asset'],
    },
    'tool-life': {
        plain: 'A press die or a mould can only make so many parts before it needs servicing, like the tyres on a car. Tool Life counts every stroke for the tool actually mounted, warns you before the limit, and shows what each tool costs per part.',
        advantages: [
            { who: 'Toolroom', title: 'Service at the right moment', text: 'Tools are serviced when their count says so, not too early and not after damage is done.' },
            { who: 'Production', title: 'Fewer defects from worn tools', text: 'A die near its limit is flagged before it starts making bad parts.' },
            { who: 'Management', title: 'Real cost of each tool', text: 'You see what each die or mould really costs per part, to compare suppliers and plan buys.' },
        ],
        faqs: [
            { q: 'Where do the counts come from?', a: 'From the machine’s stroke or shot counter, read by Gorad Connect. Bad, stale or reset readings are never counted.' },
            { q: 'What about moulds with several cavities?', a: 'Each stroke is multiplied by the number of cavities, so tool life is counted in parts.' },
            { q: 'Will it stop the press at the limit?', a: 'No. Limits alert people; they do not stop the machine.' },
            { q: 'What if someone forgot to scan a tool when mounting it?', a: 'The mount can be entered afterwards, and it claims the strokes counted while it was missing.' },
        ],
        terms: ['Stroke / shot', 'Cavities', 'Mount', 'Warning and stop limits', 'Cost per part'],
    },
    traceability: {
        plain: 'Traceability is a family tree for your parts: which batches went into which part, which parts into which assembly, which assembly into which shipment. When a batch turns out bad, you follow the tree and find exactly what is affected.',
        advantages: [
            { who: 'Quality manager', title: 'Smaller, faster recalls', text: 'When a lot is bad, you recall the parts it went into, and not a whole week of production.' },
            { who: 'Customer complaint', title: 'An answer in minutes', text: 'For a returned part you can show where it was made, how it was inspected and what the machine was doing.' },
            { who: 'Audit', title: 'A record that holds up', text: 'Records are never deleted, and each one shows how it was captured.' },
        ],
        faqs: [
            { q: 'How is data captured?', a: 'By scanning barcodes, by hand, and automatically from Gorad Vision and Gorad Connect. Every record shows how it was captured.' },
            { q: 'Can records be deleted?', a: 'No. There is no delete. Shipped items stay on record for as long as you need them.' },
            { q: 'Do we need Gorad Vision to use it?', a: 'No. Traceability works on its own. With Vision, each part also links to its inspection images.' },
            { q: 'What does the recall report show?', a: 'Everything upstream and downstream of a flagged item, in PDF and Excel.' },
        ],
        terms: ['Genealogy', 'Lot', 'Recall', 'Upstream / downstream'],
    },
    'label-dispatch': {
        plain: 'Like a cashier checking the price tag before you leave the shop, Label & Dispatch checks every label with a camera before the box ships. A wrong label is caught at packing, not by your customer.',
        advantages: [
            { who: 'Dispatch', title: 'Wrong labels stay in the plant', text: 'A mislabelled box is caught at packing, before it reaches your customer.' },
            { who: 'Customer service', title: 'Fewer complaints and returns', text: 'Fewer wrong shipments means fewer claims, rework and awkward calls.' },
            { who: 'Quality', title: 'Proof for every box', text: 'Each shipped box has a recorded check against what was expected.' },
        ],
        faqs: [
            { q: 'Which label printers work with it?', a: 'Industrial label printers that accept ZPL over the network.' },
            { q: 'Is it GS1 compliant?', a: 'GS1 field types are supported, but GS1 compliance is not claimed. Check your customer’s or sector’s rules.' },
            { q: 'Do we need a Gorad Vision station?', a: 'Yes. The pack check is an inspection, so it runs on a Vision station with all its safety rules.' },
            { q: 'What happens on a mismatch?', a: 'The box is held until the label is right, and the failed check is recorded.' },
        ],
        terms: ['ZPL', 'GS1', 'Pack check', 'Serial number'],
    },
    skills: {
        plain: 'Like a driving licence for each station: before someone starts work, the system checks that they hold the right “licence” for that job, at the right level, and that it has not expired.',
        advantages: [
            { who: 'Supervisor', title: 'The right people at each station', text: 'Assignments follow recorded qualifications, not memory.' },
            { who: 'HR and training', title: 'No lapsed qualifications', text: 'Expiries are flagged in advance, so retraining is planned instead of rushed.' },
            { who: 'Customer audit', title: 'Answers on the spot', text: 'Who was qualified at a station on a given day is a recorded fact, not a search through files.' },
        ],
        faqs: [
            { q: 'What if the server can’t be reached?', a: 'The station keeps the last answer for a set window (12 hours by default), so work continues.' },
            { q: 'Can a supervisor let someone work anyway?', a: 'Yes, for one person at one station for a limited time, with a reason. Supervisors cannot override for themselves, and every override is audited.' },
            { q: 'Does it slow down inspection?', a: 'No. The check runs when a person signs in, never per part.' },
            { q: 'What levels are there?', a: 'In training, supervised, qualified and trainer. Each station rule sets the minimum level.' },
        ],
        terms: ['Skill matrix', 'Qualification level', 'Override', 'Station rule'],
    },
}
