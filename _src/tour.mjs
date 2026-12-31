// The long tour on a product's page (Alex, 31 Dec 2026: "a very good page, very explanatory, with screens like a tutorial, an example
// so that they understand what it does, and a before & after"). It takes the place of the short How it works (how.mjs) for a product
// that has one here. Pictures in img/t/, 16:10: <key>-panel.webp (1600x1000), <key>-ba<n>a and b (1200x750, before and after),
// <key>-<n>a and b (1000x625, what you press and what you get). Screens are the app's own; a drawn result uses numbers its own code gave.
export const TOUR = {
  edit: {
    panel: 'EditPanel in three moments: the report of a sync, the whole panel, the report of the B-roll',
    ba: [['The timeline', 'Drag the line. The same clips, before the panel and after it.', 'Nine takes in a row and raw B-roll, then one multicam in sync with the song and only the good B-roll'],
      ['The colour', 'Match picture brings the second camera to the look of the first.', 'A shot from a second camera, first flat and blue, then in the same light as the graded shot']],
    job: ['One job, start to finish', 'A music video: one song of two minutes, three cameras, nine takes and a folder of B-roll. Each step is one button: first what you press, then what you get.'],
    steps: [
      ['Set up the project', 'Pick a preset and point the panel at the folder of the job. It sets the size and the frame rate, brings in every clip, puts them into bins and gives each setup its own colour. RoughCut 01 is ready to open.', '35 shots in three setups, sorted and coloured'],
      ['Sync every camera to the song', 'Select the takes and the song, press Sync Multicam. The panel listens to the sound of each camera, finds its place in the song and builds one multicam from all of them.', 'Nine takes, each one on its own second of the song'],
      ['Cut on the beat', 'The panel finds the tempo and the bars by itself. Choose every 1, 2 or 4 bars on the round button. The cuts are there, and you choose the angle for each piece.', '24 cuts on the bars, the sound untouched'],
      ['Keep only the good B-roll', 'It looks at two pictures of every second and leaves out what is out of focus, shaken, too bright or black. What stays goes on a new timeline, and your B-roll timeline stays as it was.', 'From 32 seconds to the 18 you can use'],
      ['Grade one shot, the rest follow', 'Grade a shot, leave the playhead on it and press Match by clip color. Every shot of that setup takes the grade. With Match picture on in Settings, as here, the panel measures each shot and brings it to the same light.', 'Two cameras, one look'],
      ['Find the small mistakes', 'A clip of two frames or a hole in the picture is easy to miss and hard to forgive. The panel puts a marker on each one. It deletes nothing.', 'A red marker for a flash frame, a yellow one for a gap'],
      ['Make the vertical version', 'One press makes a 9:16 copy of the timeline, with every shot reframed by Resolve’s Smart Reframe. The original stays as it is.', 'The same cut, ready for a phone'],
      ['Send everything out', 'Tick the versions you need. The panel finds the timeline of each one, sets size and quality and puts them all in the Render Queue. Then you press Render All.', 'Three deliveries, waiting in the queue'],
    ],
    swap: ['EditPanel', [
      ['A new project', 'Set the size, make the bins, import and drag the clips in', 'Pick a preset, press Set up project'],
      ['Three cameras, one song', 'Line up the sound of each take', 'Select them all, press Sync Multicam'],
      ['A folder of B-roll', 'Watch all of it to find the good parts', 'Start from the sharp, steady parts'],
      ['The same look on a setup', 'Copy the grade shot by shot', 'Grade one, press Match by clip color'],
      ['Six versions to deliver', 'Fill in the settings for each one', 'Tick them, press Add to Render Queue'],
      ['A press you regret', 'Look for the old version of the timeline', 'Press Undo, up to five steps back']]],
    fine: 'The screens are the panel’s own, with a demo project. The offsets, the cuts, the B-roll choices and the colour match were worked out by EditPanel’s own code. The timelines are drawn so that they read easily on a phone.',
  },
}
