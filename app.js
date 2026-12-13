document.addEventListener('DOMContentLoaded', () => {

  // PWA SERVICE WORKER
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }

  const views = [...document.querySelectorAll('.view')];
  const tabs = [...document.querySelectorAll('.tabs button')];
  const byId = id => document.getElementById(id);

  // BACKGROUND MUSIC
  const bgMusic = byId('bgMusic');
  const musicToggle = byId('musicToggle');
  let musicWanted = true;

  function updateMusicButton(){
    if(!bgMusic || !musicToggle) return;
    musicToggle.textContent = bgMusic.paused ? '🔇 Music Off' : '🔊 Music On';
  }

  async function startMusic(){
    if(!bgMusic || !musicWanted) return;
    try{
      bgMusic.volume = 0.35;
      await bgMusic.play();
    }catch(e){
      // Browsers may block playback until a user gesture.
    }
    updateMusicButton();
  }

  if(musicToggle){
    musicToggle.addEventListener('click', async () => {
      if(bgMusic.paused){
        musicWanted = true;
        await startMusic();
      }else{
        musicWanted = false;
        bgMusic.pause();
        updateMusicButton();
      }
    });
  }

  if(bgMusic){
    bgMusic.addEventListener('play', updateMusicButton);
    bgMusic.addEventListener('pause', updateMusicButton);
  }

  function showView(id){
    views.forEach(v => v.classList.toggle('active', v.id === id));
    tabs.forEach(t => t.classList.toggle('active', t.dataset.view === id));
    window.scrollTo({top:0, behavior:'smooth'});
  }

  tabs.forEach(t => t.addEventListener('click', () => showView(t.dataset.view)));
  byId('startBtn').addEventListener('click', async () => {
    await startMusic();
    showView('sun');
  });

  // SUN
  const sunQuestions = [
    {q:'The Sun is a star.', a:true},
    {q:'The Sun produces its own light and heat.', a:true},
    {q:'The Sun is smaller than Earth.', a:false},
    {q:'The Sun rotates on its own axis.', a:true},
    {q:'The Sun is a solid rocky sphere.', a:false},
    {q:'The Sun is much larger than Earth.', a:true},
    {q:'The Sun is made mostly of hot gases.', a:true},
    {q:'The Sun is a planet.', a:false},
    {q:'The Sun is the main source of light and heat for Earth.', a:true},
    {q:'The Sun does not move at all.', a:false},
    {q:'The Sun is at the center of our Solar System.', a:true},
    {q:'Earth is larger than the Sun.', a:false},
    {q:'The Sun appears to move across the sky because Earth rotates.', a:true},
    {q:'The Sun gives off energy.', a:true},
    {q:'The Sun is the closest star to Earth.', a:true},
    {q:'The Sun is the same size as the Moon.', a:false},
    {q:'Looking directly at the Sun is safe for our eyes.', a:false},
    {q:'The Sun has a spherical shape.', a:true},
    {q:'The Sun is colder than Earth.', a:false},
    {q:'Without the Sun, life on Earth would be very difficult.', a:true}
  ];

  let sunIndex = -1;
  let sunScore = 0;
  let sunAnswered = false;
  let sunStarted = false;

  const sunQuestion = byId('sunQuestion');
  const sunFeedback = byId('sunFeedback');
  const sunNext = byId('sunNext');
  const sunProgress = byId('sunProgress');
  const sunScoreEl = byId('sunScore');
  const sunTotalEl = byId('sunTotal');

  if (sunTotalEl) sunTotalEl.textContent = sunQuestions.length;

  function playTone(kind){
    try{
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if(kind === 'correct'){
        osc.frequency.setValueAtTime(740, ctx.currentTime);
        osc.frequency.setValueAtTime(980, ctx.currentTime + 0.09);
      }else if(kind === 'wrong'){
        osc.frequency.setValueAtTime(260, ctx.currentTime);
        osc.frequency.setValueAtTime(190, ctx.currentTime + 0.12);
      }else{
        osc.frequency.setValueAtTime(520, ctx.currentTime);
        osc.frequency.setValueAtTime(700, ctx.currentTime + 0.08);
        osc.frequency.setValueAtTime(900, ctx.currentTime + 0.16);
      }

      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);

      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }catch(e){}
  }

  function showSunQuestion(){
    sunAnswered = false;
    sunFeedback.textContent = '';
    sunQuestion.textContent = sunQuestions[sunIndex].q;
    sunProgress.textContent = `Question ${sunIndex + 1} of ${sunQuestions.length}`;
    sunNext.textContent = 'Next Question';
    sunNext.disabled = true;
    sunNext.style.opacity = '.55';
  }

  function finishSunGame(){
    sunStarted = false;
    sunAnswered = true;
    sunProgress.textContent = 'Challenge Complete!';
    let result = '';
    if(sunScore >= 18) result = 'Sun Master 🌟';
    else if(sunScore >= 15) result = 'Sun Explorer ☀️';
    else if(sunScore >= 10) result = 'Sun Detective 🔎';
    else result = 'Keep Exploring 🚀';

    sunQuestion.innerHTML = `You scored <strong>${sunScore}/${sunQuestions.length}</strong><br>${result}`;
    sunFeedback.textContent = 'Great job! You completed all 20 questions.';
    sunNext.textContent = 'Play Again';
    sunNext.disabled = false;
    sunNext.style.opacity = '1';
    playTone('finish');
  }

  sunNext.addEventListener('click', () => {
    if(!sunStarted){
      sunStarted = true;
      sunIndex = 0;
      sunScore = 0;
      sunScoreEl.textContent = '0';
      showSunQuestion();
      return;
    }

    if(sunIndex < sunQuestions.length - 1){
      sunIndex++;
      showSunQuestion();
    }else{
      finishSunGame();
    }
  });

  document.querySelectorAll('[data-sun]').forEach(button => {
    button.addEventListener('click', () => {
      if(!sunStarted || sunAnswered) return;

      const selected = button.dataset.sun === 'true';
      const correct = sunQuestions[sunIndex].a;

      if(selected === correct){
        sunScore++;
        sunScoreEl.textContent = sunScore;
        sunFeedback.textContent = 'Correct! ⭐';
        playTone('correct');
      }else{
        sunFeedback.textContent = `Not this time. The correct answer is ${correct ? 'TRUE' : 'FALSE'}.`;
        playTone('wrong');
      }

      sunAnswered = true;
      sunNext.disabled = false;
      sunNext.style.opacity = '1';

      if(sunIndex === sunQuestions.length - 1){
        sunNext.textContent = 'See Result';
      }
    });
  });

  // MOON CODE
  const moonRounds = [
    {
      title:'Round 1 – Getting to Know the Moon',
      legend:[['Red','Natural satellite'],['Yellow','Crater'],['Green','Rotation'],['Blue','Revolution'],['Orange','Reflects sunlight'],['Dark Blue','Moon surface']],
      questions:[
        {clue:'I am the celestial body that moves around Earth.',color:'red'},
        {clue:"I am the name of the many hollow structures found on the Moon's surface.",color:'yellow'},
        {clue:'I am the movement the Moon makes around its own axis.',color:'green'},
        {clue:'I am the movement the Moon makes around Earth.',color:'blue'},
        {clue:'The Moon does not produce its own light. This property makes it visible from Earth.',color:'orange'},
        {clue:'Craters, hollows and elevations are found in this part of the Moon.',color:'darkblue'}
      ]
    },
    {
      title:'Round 2 – Phases of the Moon',
      legend:[['Red','New Moon'],['Yellow','First Quarter'],['Green','Full Moon'],['Blue','Last Quarter'],['Orange','Main phase'],['Dark Blue','Intermediate phase']],
      questions:[
        {clue:'I am the main phase when the Moon is not visible or is barely visible from Earth.',color:'red'},
        {clue:'I am the phase when the right half of the Moon appears illuminated.',color:'yellow'},
        {clue:'I am the phase when the whole illuminated face of the Moon is visible.',color:'green'},
        {clue:'I am the phase when the left half of the Moon appears illuminated.',color:'blue'},
        {clue:'New Moon, First Quarter, Full Moon and Last Quarter belong to this group.',color:'orange'},
        {clue:'Crescent and gibbous phases between the main phases belong to this group.',color:'darkblue'}
      ]
    },
    {
      title:'Round 3 – Moon Knowledge Master',
      legend:[['Red','Earth'],['Yellow','Sun'],['Green','Light'],['Blue','Same face'],['Orange','Movement'],['Dark Blue','Phase']],
      questions:[
        {clue:'What does the Moon revolve around?',color:'red'},
        {clue:'What is the source of the light that makes the Moon visible?',color:'yellow'},
        {clue:'The Moon does not produce its own. What does it reflect?',color:'green'},
        {clue:"Because of the Moon's motion, we continuously see this from Earth.",color:'blue'},
        {clue:'Rotation and revolution are examples of this.',color:'orange'},
        {clue:'The different shapes in which the Moon appears from Earth are called this.',color:'darkblue'}
      ]
    }
  ];

  let roundIndex = 0;
  let questionIndex = 0;
  let roundScore = 0;
  let totalPoints = 0;
  let started = false;
  let answered = false;
  let state = 'ready'; // ready, question, betweenRounds, finished

  const info = byId('moonInfo');
  const clue = byId('moonClue');
  const feedback = byId('moonFeedback');
  const next = byId('moonNext');

  const colorLabel = {
    red:'Red', orange:'Orange', yellow:'Yellow',
    green:'Green', blue:'Blue', darkblue:'Dark Blue'
  };

  function renderQuestion(){
    state = 'question';
    answered = false;
    const round = moonRounds[roundIndex];
    info.innerHTML = `
      <strong>${round.title}</strong><br>
      Question ${questionIndex + 1} of 6 • Round score: ${roundScore}/6 • Total points: ${totalPoints}
      <div style="margin-top:10px">
        ${round.legend.map(x => `<span class="legend-item"><b>${x[0]}:</b> ${x[1]}</span>`).join('')}
      </div>`;
    clue.textContent = round.questions[questionIndex].clue;
    feedback.textContent = '';
    next.textContent = 'Next Question';
    next.disabled = true;
    next.style.opacity = '.55';
  }

  function endRound(){
    if(roundScore === 6) totalPoints++;

    if(roundIndex < moonRounds.length - 1){
      state = 'betweenRounds';
      const nextRound = roundIndex + 2;
      feedback.innerHTML = (roundScore === 6
        ? 'Perfect round! ⭐ You earned 1 point.'
        : `Round completed: ${roundScore}/6 correct.`) +
        `<br><strong>Ready for Round ${nextRound}?</strong>`;
      next.textContent = `Go to Round ${nextRound}`;
      next.disabled = false;
      next.style.opacity = '1';
    } else {
      state = 'finished';
      const title = totalPoints===3 ? 'Moon Master 🌟'
        : totalPoints===2 ? 'Moon Explorer 🚀'
        : totalPoints===1 ? 'Moon Detective 🔎'
        : 'Keep Exploring 🌙';
      feedback.innerHTML = (roundScore === 6
        ? 'Perfect round! ⭐ You earned 1 point.'
        : `Round completed: ${roundScore}/6 correct.`) +
        `<br><strong>Final result: ${totalPoints}/3 – ${title}</strong>`;
      next.textContent = 'Play Again';
      next.disabled = false;
      next.style.opacity = '1';
    }
  }

  document.querySelectorAll('[data-color]').forEach(button => {
    button.addEventListener('click', () => {
      if(!started || state !== 'question' || answered) return;

      const current = moonRounds[roundIndex].questions[questionIndex];
      const chosen = button.dataset.color;

      if(chosen === current.color){
        roundScore++;
        feedback.textContent = `Correct! ${colorLabel[chosen]} is the right brick. 🌙`;
      } else {
        feedback.textContent = `Not this time. Correct brick: ${colorLabel[current.color]}.`;
      }

      answered = true;

      // On question 6, end the round immediately so there is no "stuck" extra step.
      if(questionIndex === 5){
        setTimeout(endRound, 250);
      } else {
        next.disabled = false;
        next.style.opacity = '1';
      }
    });
  });

  next.addEventListener('click', () => {
    if(state === 'ready'){
      started = true;
      roundIndex = 0;
      questionIndex = 0;
      roundScore = 0;
      totalPoints = 0;
      renderQuestion();
      return;
    }

    if(state === 'betweenRounds'){
      roundIndex++;
      questionIndex = 0;
      roundScore = 0;
      renderQuestion();
      return;
    }

    if(state === 'finished'){
      roundIndex = 0;
      questionIndex = 0;
      roundScore = 0;
      totalPoints = 0;
      started = true;
      renderQuestion();
      return;
    }

    if(state === 'question'){
      if(!answered) return;
      if(questionIndex < 5){
        questionIndex++;
        renderQuestion();
      }
    }
  });

  // SAFE INTERNET
  const safeScenarios = [
    {
      text:'A stranger asks you to send a photo of yourself.',
      answer:'blue',
      explanation:'Protect your personal information. Do not send personal photos to strangers.'
    },
    {
      text:'You see shocking news online and someone asks you to share it immediately, but the source is unclear.',
      answer:'yellow',
      explanation:'Check the source and information before sharing.'
    },
    {
      text:'A website asks for your full name, home address and phone number.',
      answer:'blue',
      explanation:'Personal information should be protected and not shared carelessly.'
    },
    {
      text:'A classmate shares another student’s funny photo without permission.',
      answer:'orange',
      explanation:'Be kind and respectful. Ask permission before sharing someone else’s photo.'
    },
    {
      text:'A pop-up says, “You won a prize! Click now!”',
      answer:'red',
      explanation:'Stop before clicking suspicious pop-ups or links.'
    },
    {
      text:'A friend asks you to give them your password.',
      answer:'blue',
      explanation:'Passwords are private and should not be shared.'
    },
    {
      text:'A student mocks or insults another student in an online group.',
      answer:'orange',
      explanation:'Online communication should be kind and respectful.'
    },
    {
      text:'You find information for your homework, but you cannot tell who created the website.',
      answer:'yellow',
      explanation:'Check the source and verify the information before using it.'
    },
    {
      text:'A stranger offers you free game points if you tell them the name of your school.',
      answer:'blue',
      explanation:'School information can be personal information. Do not share it with strangers.'
    },
    {
      text:'You receive a scary message online and you are not sure what to do.',
      answer:'darkblue',
      explanation:'Ask a trusted adult for help when something online makes you worried or unsure.'
    }
  ];

  let safeIndex = -1;
  let safeScore = 0;
  let safeStarted = false;
  let safeAnswered = false;

  const safeScenario = byId('safeScenario');
  const safeFeedback = byId('safeFeedback');
  const safeNext = byId('safeNext');
  const safeProgress = byId('safeProgress');
  const safeScoreEl = byId('safeScore');
  const safeTotalEl = byId('safeTotal');

  if(safeTotalEl) safeTotalEl.textContent = safeScenarios.length;

  const safeBrickName = {
    red:'STOP',
    yellow:'THINK',
    green:'SAFE',
    blue:'PRIVACY',
    orange:'KIND',
    darkblue:'ASK'
  };

  function showSafeScenario(){
    safeAnswered = false;
    const item = safeScenarios[safeIndex];
    safeProgress.textContent = `Scenario ${safeIndex + 1} of ${safeScenarios.length}`;
    safeScenario.textContent = item.text;
    safeFeedback.textContent = '';
    safeNext.textContent = 'Next Scenario';
    safeNext.disabled = true;
    safeNext.style.opacity = '.55';
  }

  function finishSafeGame(){
    safeStarted = false;
    safeAnswered = true;
    safeProgress.textContent = 'Challenge Complete!';

    let result = '';
    if(safeScore === 10) result = 'Digital Safety Master 🛡️';
    else if(safeScore >= 8) result = 'Safe Internet Explorer 🌐';
    else if(safeScore >= 6) result = 'Digital Detective 🔎';
    else result = 'Keep Practising 💡';

    safeScenario.innerHTML = `You scored <strong>${safeScore}/${safeScenarios.length}</strong><br>${result}`;
    safeFeedback.textContent = 'Great job! You completed all 10 online safety scenarios.';
    safeNext.textContent = 'Play Again';
    safeNext.disabled = false;
    safeNext.style.opacity = '1';
    playTone('finish');
  }

  safeNext.addEventListener('click', () => {
    if(!safeStarted){
      safeStarted = true;
      safeIndex = 0;
      safeScore = 0;
      safeScoreEl.textContent = '0';
      showSafeScenario();
      return;
    }

    if(safeIndex < safeScenarios.length - 1){
      safeIndex++;
      showSafeScenario();
    }else{
      finishSafeGame();
    }
  });

  document.querySelectorAll('[data-safe]').forEach(button => {
    button.addEventListener('click', () => {
      if(!safeStarted || safeAnswered) return;

      const item = safeScenarios[safeIndex];
      const chosen = button.dataset.safe;

      if(chosen === item.answer){
        safeScore++;
        safeScoreEl.textContent = safeScore;
        safeFeedback.innerHTML = `Correct! ✅ <strong>${safeBrickName[item.answer]}</strong><br>${item.explanation}`;
        playTone('correct');
      }else{
        safeFeedback.innerHTML = `Not this time. The best brick is <strong>${safeBrickName[item.answer]}</strong>.<br>${item.explanation}`;
        playTone('wrong');
      }

      safeAnswered = true;
      safeNext.disabled = false;
      safeNext.style.opacity = '1';

      if(safeIndex === safeScenarios.length - 1){
        safeNext.textContent = 'See Result';
      }
    });
  });

  // TEAM SPACE
 const TEAM_SPACE_API = "https://script.google.com/macros/s/AKfycbzBzuvYGmZFEU_XKsRqduqpZYpvFT3g1PZOsugczscCxzM8qm5FnuJomTiHDHrnuACY/exec";
let selectedBrickColour = "";

const colourMap = {
  "Red": "#e74c3c",
  "Orange": "#f39c12",
  "Yellow": "#f1c40f",
  "Green": "#2ecc71",
  "Blue": "#5dade2",
  "Dark Blue": "#1f4fa3"
};

const brickButtons = document.querySelectorAll(".brick-btn");
const selectedColourText = document.getElementById("selectedColourText");
const addToBoardBtn = document.getElementById("addToBoardBtn");
const clearBoardBtn = document.getElementById("clearBoardBtn");

brickButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    brickButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedBrickColour = btn.dataset.colour;
    selectedColourText.textContent =
      "Selected colour: " + selectedBrickColour;
  });
});

async function loadTeamEntries() {
  try {
    const response = await fetch(TEAM_SPACE_API);
    const entries = await response.json();
    renderBoards(entries);
  } catch (error) {
    console.error("Could not load Team Space entries:", error);
  }
}

function renderBoards(entries) {
  const boardSun = document.getElementById("boardSun");
  const boardMoon = document.getElementById("boardMoon");
  const boardEarth = document.getElementById("boardEarth");
  const boardOrbit = document.getElementById("boardOrbit");

  boardSun.innerHTML = "";
  boardMoon.innerHTML = "";
  boardEarth.innerHTML = "";
  boardOrbit.innerHTML = "";

  entries.forEach(entry => {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.style.borderLeftColor =
      colourMap[entry.colour] || "#ccc";

    card.innerHTML = `
      <div class="entry-name">${entry.name}</div>
      <div class="entry-meta">
        ${entry.school} • ${entry.country} • ${entry.colour}
      </div>
      <div class="entry-message">${entry.message}</div>
    `;

    if (entry.team === "Sun") boardSun.appendChild(card);
    if (entry.team === "Moon") boardMoon.appendChild(card);
    if (entry.team === "Earth") boardEarth.appendChild(card);
    if (entry.team === "Orbit") boardOrbit.appendChild(card);
  });
}

if (addToBoardBtn) {
  addToBoardBtn.addEventListener("click", async () => {
    const team = document.getElementById("teamSelect").value;
    const name = document.getElementById("studentName").value.trim();
    const school = document.getElementById("studentSchool").value.trim();
    const country = document.getElementById("studentCountry").value.trim();
    const message = document.getElementById("teamMessage").value.trim();

    if (
      !team ||
      !name ||
      !school ||
      !country ||
      !selectedBrickColour ||
      !message
    ) {
      alert("Please fill in all fields and choose a brick colour.");
      return;
    }

    addToBoardBtn.disabled = true;
    addToBoardBtn.textContent = "Saving...";

    const formData = new URLSearchParams();
    formData.append("team", team);
    formData.append("name", name);
    formData.append("school", school);
    formData.append("country", country);
    formData.append("colour", selectedBrickColour);
    formData.append("message", message);

    try {
      await fetch(TEAM_SPACE_API, {
        method: "POST",
        body: formData
      });

      document.getElementById("teamSelect").value = "";
      document.getElementById("studentName").value = "";
      document.getElementById("studentSchool").value = "";
      document.getElementById("studentCountry").value = "";
      document.getElementById("teamMessage").value = "";

      selectedBrickColour = "";
      selectedColourText.textContent = "Selected colour: None";
      brickButtons.forEach(b => b.classList.remove("active"));

      await loadTeamEntries();

      alert("Your contribution has been added to the Team Board! 🌍🧱");
    } catch (error) {
      alert("The contribution could not be saved. Please try again.");
      console.error(error);
    }

    addToBoardBtn.disabled = false;
    addToBoardBtn.textContent = "Add to Team Board";
  });
}

if (clearBoardBtn) {
  clearBoardBtn.style.display = "none";
}

loadTeamEntries();
  // TIMER
  let timerInt = null;
  byId('timerBtn').addEventListener('click', () => {
    clearInterval(timerInt);
    let n = 60;
    byId('timer').textContent = n;
    timerInt = setInterval(() => {
      n--;
      byId('timer').textContent = n;
      if(n <= 0){
        clearInterval(timerInt);
        byId('timer').textContent = 'Time! 🎉';
      }
    },1000);
  });
});
const finalChallenges = [
  {
    icon: "☀️",
    title: "Build the Sun",
    instruction: "Use your Six Bricks to build a model of the Sun."
  },
  {
    icon: "🌍",
    title: "Show the Earth’s Rotation",
    instruction: "Use your Six Bricks to show how the Earth rotates on its axis."
  },
  {
    icon: "🌙",
    title: "Show the Moon Orbiting the Earth",
    instruction: "Build the Earth and Moon and show the Moon moving around the Earth."
  },
  {
    icon: "🌕",
    title: "Build a Full Moon",
    instruction: "Use your Six Bricks to create a model showing a Full Moon."
  },
  {
    icon: "☀️🌍🌙",
    title: "Put Sun–Earth–Moon in Size Order",
    instruction: "Build the Sun, Earth and Moon and arrange them from largest to smallest."
  },
  {
    icon: "🌈",
    title: "Build the Future You Dream Of",
    instruction: "Use your Six Bricks to build something that represents the future you dream of."
  }
];

let currentFinalChallenge = 0;

const challengeNumber = document.getElementById("challengeNumber");
const challengeIcon = document.getElementById("challengeIcon");
const challengeTitle = document.getElementById("challengeTitle");
const challengeInstruction = document.getElementById("challengeInstruction");
const finalProgressBar = document.getElementById("finalProgressBar");
const completeChallengeBtn = document.getElementById("completeChallengeBtn");
const restartFinalBtn = document.getElementById("restartFinalBtn");
const finalCelebration = document.getElementById("finalCelebration");
const challengeBox = document.getElementById("challengeBox");

function showFinalChallenge() {
  const challenge = finalChallenges[currentFinalChallenge];

  challengeNumber.textContent = currentFinalChallenge + 1;
  challengeIcon.textContent = challenge.icon;
  challengeTitle.textContent = challenge.title;
  challengeInstruction.textContent = challenge.instruction;

  finalProgressBar.style.width =
    ((currentFinalChallenge + 1) / finalChallenges.length) * 100 + "%";

  challengeBox.style.display = "block";
  finalCelebration.style.display = "none";

  completeChallengeBtn.textContent =
    currentFinalChallenge === finalChallenges.length - 1
      ? "🏆 Finish Challenge"
      : "✅ Complete Challenge";
}

completeChallengeBtn?.addEventListener("click", () => {
  if (currentFinalChallenge < finalChallenges.length - 1) {
    currentFinalChallenge++;
    showFinalChallenge();

    if (typeof resetTimer === "function") {
      resetTimer();
    }
  } else {
    challengeBox.style.display = "none";
    completeChallengeBtn.style.display = "none";
    finalCelebration.style.display = "block";
    finalProgressBar.style.width = "100%";
  }
});

restartFinalBtn?.addEventListener("click", () => {
  currentFinalChallenge = 0;
  completeChallengeBtn.style.display = "inline-block";
  showFinalChallenge();

  if (typeof resetTimer === "function") {
    resetTimer();
  }
});

showFinalChallenge();
const galleryButtons = document.querySelectorAll(".gallery-category");
const galleryContent = document.getElementById("galleryContent");
const GALLERY_API = "https://script.google.com/macros/s/AKfycbzBzuvYGmZFEU_XKsRqduqpZYpvFT3g1PZOsugczscCxzM8qm5FnuJomTiHDHrnuACY/exec?type=gallery";

let galleryData = [];

function galleryCallback(data) {
  galleryData = data || [];
}

function loadGalleryData() {
  const oldScript = document.getElementById("galleryJsonpScript");
  if (oldScript) oldScript.remove();

  const script = document.createElement("script");
  script.id = "galleryJsonpScript";
  script.src = GALLERY_API + "&callback=galleryCallback";
  document.body.appendChild(script);
}

function showGalleryCategory(category) {
  const items = galleryData.filter(item => item.category === category);

  if (!items.length) {
    galleryContent.innerHTML = `
      <p>No gallery items have been added to this category yet. ✨</p>
    `;
    return;
  }

  galleryContent.innerHTML = items.map(item => `
    <div class="gallery-item">

      ${item.imageUrl ? `
        <img src="${item.imageUrl}" alt="${item.title || "Project work"}">
      ` : ""}

      <h3>${item.title || "Project Work"}</h3>

      <p>
        <strong>${item.school || ""}</strong>
        ${item.country ? " • " + item.country : ""}
      </p>

      <p>${item.description || ""}</p>

    </div>
  `).join("");
}

galleryButtons.forEach(button => {
  button.addEventListener("click", () => {
    const category = button.dataset.gallery;

    window.pendingGalleryCategory = category;
    loadGalleryData();
  });
});

loadGalleryData();
function galleryCallback(data) {
  galleryData = data || [];

  if (window.pendingGalleryCategory) {
    showGalleryCategory(window.pendingGalleryCategory);
    window.pendingGalleryCategory = null;
  }
}
