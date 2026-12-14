export const reflectionQuestions = [
  'In your own words, what is a budget?',
  'Why couldn’t you pay for everything?',
  'Name one trade-off you made. Who felt it?',
  'Describe a trade-off you have made with your own money or time.'
];

export const roundPrompts = [
  'What did you want but could not afford?',
  'What might someone else give up to make a different choice?',
  'Who has to wait because of your choice?'
];

const items = entries => entries.map(text => `<li>${text}</li>`).join('');
const print = '<button type="button" class="button primary no-print" data-action="print">Print this page</button>';

export function teacherGuide() {
  return `<article class="wrap panel flow-panel print-sheet guide">
    <h1 tabindex="-1">Teacher guide</h1>
    <p class="deck">Help students explain a budget, a limit and a trade-off.</p>
    <div class="guide-grid">
      <section>
        <h2>Before the lesson</h2>
        <p>Ask students to open the game in their own browser. Offer a <a href="#mat" data-view="mat">paper coin mat</a> and 10 counters if helpful.</p>
        <h2>60-minute lesson</h2>
        <dl class="lesson-times">
          <div><dt>5 min</dt><dd>Pocket-money practice and three key words.</dd></div>
          <div><dt>35 min</dt><dd>Five rounds, about seven minutes each.</dd></div>
          <div><dt>8 min</dt><dd>Read the final newspaper and compare choices with a classmate.</dd></div>
          <div><dt>12 min</dt><dd>Discuss the model and collect exit tickets.</dd></div>
        </dl>
        <p>For a shorter period, pause after a round and resume in the same browser.</p>
      </section>
      <section>
        <h2>Run each round</h2>
        <ol>${items([
          'Give students time to read and plan. Each round adds 10 coins. Spending more automatically uses reserves.',
          'Ask students to tell a partner who gets help and what others give up.',
          'In round three, pause for the surprise repair bill. Use savings first, then reduce the plan if needed.',
          'Read all three result cards before opening the budget. Ask who got help and what each family gave up.'
        ])}</ol>
        <h2>Pause after each round</h2>
        <ul>${items(roundPrompts)}</ul>
      </section>
    </div>
    <section>
      <h2>Individual exit ticket</h2>
      <ol>${items(reflectionQuestions)}</ol>
      <p><strong>Look for</strong> where money comes in, what goes out, why the coins are limited and what the student gave up. Savings and wellbeing levels do not count as grades.</p>
    </section>
    <div class="action-row no-print">${print}<a class="button secondary" href="#mat" data-view="mat">Open the coin mat</a></div>
  </article>`;
}

export function coinMat() {
  return `<article class="wrap panel flow-panel print-sheet guide mat">
    <h1 tabindex="-1">My coin mat</h1>
    <p class="deck">Name ___________________________ &nbsp;&nbsp; Round ______</p>
    <h2>10 new coins plus your reserves</h2>
    <p>Use these coins first. If you spend more, subtract the extra coins from your reserves.</p>
    <div class="mat-coins" aria-hidden="true">${'<span></span>'.repeat(10)}</div>
    <div class="mat-grid">
      ${['Health', 'Jobs', 'Families'].map(name => `<section><h2>${name}</h2>
        <p>□ No extra help &nbsp; 0</p><p>□ Some help &nbsp; 3</p><p>□ Full help &nbsp; 6</p></section>`).join('')}
      <section><h2>Save for later</h2><p>Opening reserves ______</p><p>+ 10 − spending − repairs = ______ left</p></section>
    </div>
    <p class="mat-sentence">I’m choosing _____________________________________________________</p>
    <p class="mat-sentence">so I’m giving up __________________________________________________</p>
    <p class="mat-sentence">because _____________________________________________________________</p>
    <div class="action-row no-print">${print}<a class="button secondary" href="#guide" data-view="guide">Back to the teacher guide</a></div>
  </article>`;
}
